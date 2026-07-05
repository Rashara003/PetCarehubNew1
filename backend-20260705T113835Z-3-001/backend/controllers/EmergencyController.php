<?php
// backend/controllers/EmergencyController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';
require_once __DIR__ . '/../helpers/mailer.php';

/**
 * Get all emergency alerts.
 */
function handleGetEmergencies() {
    global $currentUser;
    $db = getDBConnection();
    
    if ($currentUser['role'] === 'Veterinarian') {
        // Veterinarians see assigned emergencies or pending ones
        $sql = "SELECT e.*, p.name as pet_name, p.species, p.breed, 
                u_owner.first_name as owner_first_name, u_owner.last_name as owner_last_name 
                FROM emergency_alerts e 
                LEFT JOIN pets p ON e.pet_id = p.id 
                JOIN users u_owner ON e.pet_owner_id = u_owner.id
                WHERE e.assigned_veterinarian_id = (SELECT id FROM veterinarians WHERE user_id = :vet_user_id) 
                   OR e.status = 'Pending'
                ORDER BY e.created_at DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute([':vet_user_id' => $currentUser['uid']]);
        $alerts = $stmt->fetchAll();
    } else {
        // Admin sees all emergency alerts
        $sql = "SELECT e.*, p.name as pet_name, p.species, p.breed, 
                u_owner.first_name as owner_first_name, u_owner.last_name as owner_last_name,
                u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name
                FROM emergency_alerts e 
                LEFT JOIN pets p ON e.pet_id = p.id 
                JOIN users u_owner ON e.pet_owner_id = u_owner.id
                LEFT JOIN veterinarians v ON e.assigned_veterinarian_id = v.id 
                LEFT JOIN users u_vet ON v.user_id = u_vet.id 
                ORDER BY e.created_at DESC";
        $stmt = $db->query($sql);
        $alerts = $stmt->fetchAll();
    }
    
    echo json_encode(['success' => true, 'alerts' => $alerts]);
}

/**
 * Get single emergency details.
 */
function handleGetEmergency($alertId) {
    global $currentUser;
    $db = getDBConnection();
    //This
    
    $sql = "SELECT e.*, p.name as pet_name, p.species, p.breed,
            u_owner.email as owner_email, u_owner.first_name as owner_first_name, u_owner.last_name as owner_last_name,
            u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name
            FROM emergency_alerts e 
            LEFT JOIN pets p ON e.pet_id = p.id 
            JOIN users u_owner ON e.pet_owner_id = u_owner.id
            LEFT JOIN veterinarians v ON e.assigned_veterinarian_id = v.id
            LEFT JOIN users u_vet ON v.user_id = u_vet.id
            WHERE e.id = :id";
            
    $stmt = $db->prepare($sql);
    $stmt->execute([':id' => $alertId]);
    $alert = $stmt->fetch();
    
    if (!$alert) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Emergency alert not found']);
        return;
    }
    
    // Authorization check
    if ($currentUser['role'] === 'Pet Owner' && $alert['pet_owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this emergency alert']);
        return;
    }
    
    // Fetch photos/videos
    $stmtMedia = $db->prepare("SELECT id, media_path, media_type FROM emergency_media WHERE alert_id = :alert_id");
    $stmtMedia->execute([':alert_id' => $alertId]);
    $alert['media'] = $stmtMedia->fetchAll();
    
    echo json_encode(['success' => true, 'alert' => $alert]);
}

/**
 * Handle submitting emergency alerts.
 */
function handleCreateEmergency() {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = trim($_POST['pet_id'] ?? '') ?: null;
    $severity = trim($_POST['severity'] ?? 'Moderate'); // Moderate, High, Critical
    $description = trim($_POST['description'] ?? '');
    $contactNumber = trim($_POST['contact_number'] ?? '');
    
    if (empty($description) || empty($contactNumber)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Description and contact phone number are required']);
        return;
    }
    
    // Handle files (photos/videos)
    $uploadedMedia = [];
    if (isset($_FILES['media'])) {
        $files = $_FILES['media'];
        $fileCount = count($files['name']);
        
        $uploadDir = __DIR__ . '/../uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        
        for ($i = 0; $i < $fileCount; $i++) {
            if ($files['error'][$i] === UPLOAD_ERR_OK) {
                $ext = strtolower(pathinfo($files['name'][$i], PATHINFO_EXTENSION));
                $imgAllowed = ['jpg', 'jpeg', 'png', 'webp'];
                $videoAllowed = ['mp4', 'mov', 'avi'];
                
                $mediaType = null;
                if (in_array($ext, $imgAllowed)) {
                    $mediaType = 'image';
                } elseif (in_array($ext, $videoAllowed)) {
                    $mediaType = 'video';
                }
                
                if ($mediaType) {
                    $filename = uniqid('emerg_', true) . '.' . $ext;
                    if (move_uploaded_file($files['tmp_name'][$i], $uploadDir . $filename)) {
                        $uploadedMedia[] = [
                            'path' => $filename,
                            'type' => $mediaType
                        ];
                    }
                }
            }
        }
    }
    
    try {
        $db->beginTransaction();
        
        $sql = "INSERT INTO emergency_alerts (pet_owner_id, pet_id, severity, status, description, contact_number) 
                VALUES (:owner_id, :pet_id, :severity, 'Pending', :description, :contact_number)";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':owner_id' => $currentUser['uid'],
            ':pet_id' => $petId,
            ':severity' => $severity,
            ':description' => $description,
            ':contact_number' => $contactNumber
        ]);
        
        $alertId = $db->lastInsertId();
        
        // Insert media paths
        foreach ($uploadedMedia as $med) {
            $stmtMedia = $db->prepare("INSERT INTO emergency_media (alert_id, media_path, media_type) VALUES (:alert_id, :media_path, :media_type)");
            $stmtMedia->execute([
                ':alert_id' => $alertId,
                ':media_path' => $med['path'],
                ':media_type' => $med['type']
            ]);
        }
        
        $db->commit();
        
        // Audit log
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Created Emergency Priority Alert #$alertId (Severity: $severity)");
        
        // Send email notifications immediately to Admins & Veterinarians
        sendEmergencyEmailNotifications($alertId, $severity, $description, $contactNumber);
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Emergency priority alert submitted successfully! The veterinary staff has been notified.',
            'alert_id' => $alertId
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to log emergency: ' . $e->getMessage()]);
    }
}

/**
 * Handle updating emergency alert assignments & statuses.
 */
function handleUpdateEmergency($alertId, $data) {
    global $currentUser;
    $db = getDBConnection();
    
    // Fetch alert details
    $stmtCheck = $db->prepare("SELECT * FROM emergency_alerts WHERE id = :id");
    $stmtCheck->execute([':id' => $alertId]);
    $oldAlert = $stmtCheck->fetch();
    
    if (!$oldAlert) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Emergency alert not found']);
        return;
    }
    
    // Admins and assigned Vets can update
    if ($currentUser['role'] === 'Pet Owner') {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not have permission to modify this ticket']);
        return;
    }
    
    $status = trim($data['status'] ?? $oldAlert['status']);
    $assignedVetId = isset($data['assigned_veterinarian_id']) ? (int)$data['assigned_veterinarian_id'] : $oldAlert['assigned_veterinarian_id'];
    
    // If vet is updating, ensure they only change status or are the assigned vet
    if ($currentUser['role'] === 'Veterinarian') {
        $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
        $stmtVet->execute([':uid' => $currentUser['uid']]);
        $vetRow = $stmtVet->fetch();
        $vetId = $vetRow ? (int)$vetRow['id'] : 0;
        
        if ($oldAlert['assigned_veterinarian_id'] && $oldAlert['assigned_veterinarian_id'] != $vetId) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Forbidden: This emergency is assigned to another veterinarian']);
            return;
        }
        
        // Prevent vets from reassigning tickets
        $assignedVetId = $oldAlert['assigned_veterinarian_id'];
    }
    
    try {
        $db->beginTransaction();
        
        $sql = "UPDATE emergency_alerts SET status = :status, assigned_veterinarian_id = :vet_id WHERE id = :id";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':status' => $status,
            ':vet_id' => $assignedVetId ?: null,
            ':id' => $alertId
        ]);
        
        $db->commit();
        
        // Log auditing changes
        $updatedVal = ['status' => $status, 'assigned_veterinarian_id' => $assignedVetId];
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Updated emergency ticket #$alertId", $oldAlert, $updatedVal);
        
        // Notify owner about status updates
        notifyOwnerEmergencyUpdate($alertId, $status);
        
        echo json_encode(['success' => true, 'message' => 'Emergency ticket updated successfully']);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Update failed: ' . $e->getMessage()]);
    }
}

/**
 * Send email notifications immediately to veterinary staff.
 */
function sendEmergencyEmailNotifications($alertId, $severity, $description, $contactNumber) {
    $db = getDBConnection();
    
    // Find admins and vets who have emergency notifications enabled
    $sql = "SELECT u.email, u.first_name, u.last_name 
            FROM users u
            JOIN notification_settings ns ON u.id = ns.user_id 
            WHERE (u.role_id = 1 OR u.role_id = 2) AND ns.email_emergencies = TRUE";
    $stmt = $db->query($sql);
    $staffList = $stmt->fetchAll();
    
    $subject = "CRITICAL EMERGENCY ALERT - [$severity] Level";
    $htmlBody = "<h1 style='color: red;'>Emergency Alert Received!</h1>
                 <p>An emergency triage ticket has been submitted with the following details:</p>
                 <p><strong>Ticket ID:</strong> #$alertId<br>
                    <strong>Severity:</strong> <span style='font-size: 1.2em; font-weight: bold; color: red;'>$severity</span><br>
                    <strong>Contact Phone:</strong> $contactNumber<br>
                    <strong>Description:</strong><br>" . nl2br(htmlspecialchars($description)) . "</p>
                 <p><a href='http://localhost:5173/dashboard' style='padding: 10px 20px; background-color: #dc2626; color: white; text-decoration: none; border-radius: 5px;'>View Emergency Console</a></p>";
                 
    foreach ($staffList as $staff) {
        sendEmail($staff['email'], $subject, $htmlBody);
    }
}

/**
 * Send update email to owner regarding their emergency ticket status.
 */
function notifyOwnerEmergencyUpdate($alertId, $status) {
    $db = getDBConnection();
    
    $sql = "SELECT u.email, u.first_name, e.severity 
            FROM emergency_alerts e 
            JOIN users u ON e.pet_owner_id = u.id 
            WHERE e.id = :id";
    $stmt = $db->prepare($sql);
    $stmt->execute([':id' => $alertId]);
    $owner = $stmt->fetch();
    
    if ($owner) {
        $subject = "Emergency Alert Update - #$alertId";
        $htmlBody = "<h1>Emergency Ticket Status Updated</h1>
                     <p>Hi " . htmlspecialchars($owner['first_name']) . ",</p>
                     <p>Your emergency alert ticket <strong>#$alertId</strong> status has been updated to: <strong>$status</strong>.</p>
                     <p>If you have any questions or your pet's condition worsens, please contact us immediately.</p>";
        sendEmail($owner['email'], $subject, $htmlBody);
    }
}
