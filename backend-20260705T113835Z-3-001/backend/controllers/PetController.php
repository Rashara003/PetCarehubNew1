<?php
// backend/controllers/PetController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';

/**
 * Generate a unique pet ID in the format PET-XXXXXX (where X is a digit).
 */
function generatePetId($db) {
    do {
        $randDigits = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
        $petId = "PET-" . $randDigits;
        
        $stmt = $db->prepare("SELECT id FROM pets WHERE id = :id");
        $stmt->execute([':id' => $petId]);
        $exists = $stmt->fetch();
    } while ($exists);
    
    return $petId;
}

/**
 * Handle listing pets.
 */
function handleGetPets() {
    global $currentUser;
    $db = getDBConnection();
    
    if ($currentUser['role'] === 'Pet Owner') {
        // Owner sees only their active pets
        $sql = "SELECT p.*, (SELECT photo_path FROM pet_photos WHERE pet_id = p.id LIMIT 1) as main_photo 
                FROM pets p 
                WHERE p.owner_id = :owner_id AND p.status = 'active'";
        $stmt = $db->prepare($sql);
        $stmt->execute([':owner_id' => $currentUser['uid']]);
        $pets = $stmt->fetchAll();
    } else {
        // Vets/Admins see all pets (active by default, but can view all)
        $sql = "SELECT p.*, u.email as owner_email, CONCAT(u.first_name, ' ', u.last_name) as owner_name,
                (SELECT photo_path FROM pet_photos WHERE pet_id = p.id LIMIT 1) as main_photo
                FROM pets p 
                JOIN users u ON p.owner_id = u.id 
                WHERE p.status = 'active'
                ORDER BY p.created_at DESC";
        $stmt = $db->query($sql);
        $pets = $stmt->fetchAll();
    }
    
    echo json_encode(['success' => true, 'pets' => $pets]);
}

/**
 * Get details of a single pet including all photos.
 */
function handleGetPet($petId) {
    global $currentUser;
    $db = getDBConnection();
    
    $sql = "SELECT p.*, u.email as owner_email, CONCAT(u.first_name, ' ', u.last_name) as owner_name 
            FROM pets p 
            JOIN users u ON p.owner_id = u.id 
            WHERE p.id = :id";
    $stmt = $db->prepare($sql);
    $stmt->execute([':id' => $petId]);
    $pet = $stmt->fetch();
    
    if (!$pet) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Pet not found']);
        return;
    }
    
    // Check permission: Owner can only view their own pet
    if ($currentUser['role'] === 'Pet Owner' && $pet['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
        return;
    }
    
    // Fetch photos
    $stmtPhotos = $db->prepare("SELECT id, photo_path FROM pet_photos WHERE pet_id = :pet_id");
    $stmtPhotos->execute([':pet_id' => $petId]);
    $pet['photos'] = $stmtPhotos->fetchAll();
    
    echo json_encode(['success' => true, 'pet' => $pet]);
}

/**
 * Handle registering a new pet with photos.
 */
function handleCreatePet() {
    global $currentUser;
    $db = getDBConnection();
    
    // Parse form-data instead of JSON because of file uploads
    $name = trim($_POST['name'] ?? '');
    $species = trim($_POST['species'] ?? '');
    $breed = trim($_POST['breed'] ?? '');
    $ageYears = (int)($_POST['age_years'] ?? 0);
    $ageMonths = (int)($_POST['age_months'] ?? 0);
    $gender = trim($_POST['gender'] ?? '');
    $weight = (float)($_POST['weight'] ?? 0.0);
    $medicalConditions = trim($_POST['medical_conditions'] ?? '');
    
    // Support admins registering walk-in pets for owners
    $ownerId = $currentUser['uid'];
    if ($currentUser['role'] === 'Admin' && isset($_POST['owner_id'])) {
        $ownerId = (int)$_POST['owner_id'];
    }
    
    if (empty($name) || empty($species) || empty($gender) || $weight <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Name, species, gender, and weight are required']);
        return;
    }
    
    // Handle File Uploads (up to 5 photos)
    $uploadedPhotos = [];
    if (isset($_FILES['photos'])) {
        $files = $_FILES['photos'];
        $fileCount = count($files['name']);
        
        if ($fileCount > 5) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'You can upload a maximum of 5 photos']);
            return;
        }
        
        // Ensure upload directory exists
        $uploadDir = __DIR__ . '/../uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        
        for ($i = 0; $i < $fileCount; $i++) {
            if ($files['error'][$i] === UPLOAD_ERR_OK) {
                $ext = pathinfo($files['name'][$i], PATHINFO_EXTENSION);
                $allowed = ['jpg', 'jpeg', 'png', 'webp'];
                
                if (!in_array(strtolower($ext), $allowed)) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'message' => 'Invalid image format. Allowed: JPG, PNG, WEBP']);
                    return;
                }
                
                $filename = uniqid('pet_', true) . '.' . $ext;
                $targetFile = $uploadDir . $filename;
                
                if (move_uploaded_file($files['tmp_name'][$i], $targetFile)) {
                    $uploadedPhotos[] = $filename;
                }
            }
        }
    }
    
    try {
        $db->beginTransaction();
        
        $petId = generatePetId($db);
        
        $sql = "INSERT INTO pets (id, owner_id, name, species, breed, age_years, age_months, gender, weight, medical_conditions, status) 
                VALUES (:id, :owner_id, :name, :species, :breed, :age_years, :age_months, :gender, :weight, :medical_conditions, 'active')";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':id' => $petId,
            ':owner_id' => $ownerId,
            ':name' => $name,
            ':species' => $species,
            ':breed' => $breed,
            ':age_years' => $ageYears,
            ':age_months' => $ageMonths,
            ':gender' => $gender,
            ':weight' => $weight,
            ':medical_conditions' => $medicalConditions
        ]);
        
        // Insert photo paths
        foreach ($uploadedPhotos as $photo) {
            $stmtPhoto = $db->prepare("INSERT INTO pet_photos (pet_id, photo_path) VALUES (:pet_id, :photo_path)");
            $stmtPhoto->execute([
                ':pet_id' => $petId,
                ':photo_path' => $photo
            ]);
        }
        
        $db->commit();
        
        // Audit logging
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Registered new pet: $name ($petId) for Owner ID: $ownerId");
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Pet registered successfully!',
            'pet_id' => $petId
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to register pet: ' . $e->getMessage()]);
    }
}

/**
 * Handle updating pet details.
 */
function handleUpdatePet($petId) {
    global $currentUser;
    $db = getDBConnection();
    
    // Verify pet exists and check owner
    $stmtCheck = $db->prepare("SELECT owner_id, name, species, breed, age_years, age_months, gender, weight, medical_conditions FROM pets WHERE id = :id AND status = 'active'");
    $stmtCheck->execute([':id' => $petId]);
    $oldPet = $stmtCheck->fetch();
    
    if (!$oldPet) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Pet not found or inactive']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $oldPet['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
        return;
    }
    
    // Parse form-data updates
    $name = trim($_POST['name'] ?? $oldPet['name']);
    $species = trim($_POST['species'] ?? $oldPet['species']);
    $breed = trim($_POST['breed'] ?? $oldPet['breed']);
    $ageYears = isset($_POST['age_years']) ? (int)$_POST['age_years'] : $oldPet['age_years'];
    $ageMonths = isset($_POST['age_months']) ? (int)$_POST['age_months'] : $oldPet['age_months'];
    $gender = trim($_POST['gender'] ?? $oldPet['gender']);
    $weight = isset($_POST['weight']) ? (float)$_POST['weight'] : $oldPet['weight'];
    $medicalConditions = isset($_POST['medical_conditions']) ? trim($_POST['medical_conditions']) : $oldPet['medical_conditions'];
    
    // Get existing photo count
    $stmtCount = $db->prepare("SELECT COUNT(*) as count FROM pet_photos WHERE pet_id = :pet_id");
    $stmtCount->execute([':pet_id' => $petId]);
    $currentPhotoCount = (int)$stmtCount->fetch()['count'];
    
    // Handle File Uploads (check combined limit of 5 photos)
    $uploadedPhotos = [];
    if (isset($_FILES['photos'])) {
        $files = $_FILES['photos'];
        $fileCount = count($files['name']);
        
        if (($currentPhotoCount + $fileCount) > 5) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => "Uploading these would exceed the maximum limit of 5 photos (current: $currentPhotoCount)"]);
            return;
        }
        
        $uploadDir = __DIR__ . '/../uploads/';
        for ($i = 0; $i < $fileCount; $i++) {
            if ($files['error'][$i] === UPLOAD_ERR_OK) {
                $ext = pathinfo($files['name'][$i], PATHINFO_EXTENSION);
                $allowed = ['jpg', 'jpeg', 'png', 'webp'];
                if (in_array(strtolower($ext), $allowed)) {
                    $filename = uniqid('pet_', true) . '.' . $ext;
                    if (move_uploaded_file($files['tmp_name'][$i], $uploadDir . $filename)) {
                        $uploadedPhotos[] = $filename;
                    }
                }
            }
        }
    }
    
    try {
        $db->beginTransaction();
        
        $sql = "UPDATE pets SET name = :name, species = :species, breed = :breed, 
                age_years = :age_years, age_months = :age_months, gender = :gender, 
                weight = :weight, medical_conditions = :medical_conditions 
                WHERE id = :id";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':name' => $name,
            ':species' => $species,
            ':breed' => $breed,
            ':age_years' => $ageYears,
            ':age_months' => $ageMonths,
            ':gender' => $gender,
            ':weight' => $weight,
            ':medical_conditions' => $medicalConditions,
            ':id' => $petId
        ]);
        
        // Insert new photos
        foreach ($uploadedPhotos as $photo) {
            $stmtPhoto = $db->prepare("INSERT INTO pet_photos (pet_id, photo_path) VALUES (:pet_id, :photo_path)");
            $stmtPhoto->execute([
                ':pet_id' => $petId,
                ':photo_path' => $photo
            ]);
        }
        
        $db->commit();
        
        // Audit log with previous and updated details
        $updatedPet = [
            'name' => $name, 'species' => $species, 'breed' => $breed,
            'age_years' => $ageYears, 'age_months' => $ageMonths, 'gender' => $gender,
            'weight' => $weight, 'medical_conditions' => $medicalConditions
        ];
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Updated pet details for: $petId", $oldPet, $updatedPet);
        
        echo json_encode(['success' => true, 'message' => 'Pet updated successfully!']);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update pet: ' . $e->getMessage()]);
    }
}

/**
 * Handle deactivating a pet.
 */
function handleDeactivatePet($petId) {
    global $currentUser;
    $db = getDBConnection();
    
    // Check owner
    $stmtCheck = $db->prepare("SELECT owner_id, name FROM pets WHERE id = :id AND status = 'active'");
    $stmtCheck->execute([':id' => $petId]);
    $pet = $stmtCheck->fetch();
    
    if (!$pet) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Pet not found or already deactivated']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $pet['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
        return;
    }
    
    $stmt = $db->prepare("UPDATE pets SET status = 'inactive' WHERE id = :id");
    $stmt->execute([':id' => $petId]);
    
    logAuditEvent($currentUser['uid'], $currentUser['role'], "Deactivated pet: " . $pet['name'] . " ($petId)");
    
    echo json_encode(['success' => true, 'message' => 'Pet deactivated successfully.']);
}

/**
 * Handle symptom checker request.
 */
function handleSymptomCheck($data) {
    $symptoms = $data['symptoms'] ?? [];
    $duration = (int)($data['duration'] ?? 1); // Days
    $frequency = $data['frequency'] ?? 'Occasional'; // Occasional, Frequent, Constant
    $notes = $data['notes'] ?? '';
    
    if (empty($symptoms) || !is_array($symptoms)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Please select at least one symptom']);
        return;
    }
    
    // High Severity triggers
    $highTriggers = ['Seizures', 'Unconsciousness', 'Difficulty Breathing', 'Severe Bleeding', 'Poison Ingestion', 'Extreme Lethargy', 'Bloated Stomach'];
    // Medium Severity triggers
    $mediumTriggers = ['Vomiting (Repeated)', 'Diarrhea (Repeated)', 'Limping', 'Loss of Appetite', 'Skin Rash/Sores', 'Eye Discharge', 'Ear Infection'];
    // Low Severity triggers
    $lowTriggers = ['Mild Coughing', 'Sneezing', 'Scratching', 'Mild Lethargy', 'Minor Scratch/Cut'];
    
    $maxSeverity = 'Low';
    
    // Evaluate symptoms
    foreach ($symptoms as $sym) {
        if (in_array($sym, $highTriggers)) {
            $maxSeverity = 'High';
            break; // Already at maximum severity
        } elseif (in_array($sym, $mediumTriggers)) {
            $maxSeverity = 'Medium';
        }
    }
    
    // Adjust severity based on duration and frequency
    if ($maxSeverity === 'Low') {
        if ($duration >= 3 || $frequency === 'Constant') {
            $maxSeverity = 'Medium';
        }
    } elseif ($maxSeverity === 'Medium') {
        if ($duration >= 5 || $frequency === 'Constant' || $frequency === 'Frequent') {
            $maxSeverity = 'High';
        }
    }
    
    // Set recommendations
    $recommendations = [
        'Low' => 'Monitor at home for 24–48 hours. Ensure pet is eating, drinking and comfortable. If symptoms persist or worsen, book a veterinary evaluation.',
        'Medium' => 'Book a veterinary appointment within 2–3 days. The symptoms are not immediately life-threatening, but professional evaluation is recommended to prevent progression.',
        'High' => 'Seek emergency care immediately! These symptoms indicate a critical condition. Please call us or bring your pet to the nearest emergency veterinary facility right away.'
    ];
    
    echo json_encode([
        'success' => true,
        'severity' => $maxSeverity,
        'recommendation' => $recommendations[$maxSeverity],
        'disclaimer' => 'Medical Disclaimer: This symptom checker tool is for informational purposes only. It is not a diagnostic tool and does not replace professional veterinary consultation, examination, or treatment. If your pet is in severe distress, always contact a vet immediately.'
    ]);
}
