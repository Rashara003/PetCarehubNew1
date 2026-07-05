<?php
// backend/controllers/RecordController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';

/**
 * List medical records.
 */
function handleGetRecords() {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = $_GET['pet_id'] ?? '';
    
    if ($currentUser['role'] === 'Pet Owner') {
        // Owners see records for their pets only
        if (empty($petId)) {
            $sql = "SELECT m.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM medical_records m 
                    JOIN pets p ON m.pet_id = p.id 
                    JOIN veterinarians v ON m.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE p.owner_id = :owner_id AND p.status = 'active'
                    ORDER BY m.created_at DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':owner_id' => $currentUser['uid']]);
        } else {
            // Verify ownership first
            $stmtPet = $db->prepare("SELECT owner_id FROM pets WHERE id = :pet_id");
            $stmtPet->execute([':pet_id' => $petId]);
            $pet = $stmtPet->fetch();
            if (!$pet || $pet['owner_id'] != $currentUser['uid']) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
                return;
            }
            
            $sql = "SELECT m.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM medical_records m 
                    JOIN pets p ON m.pet_id = p.id 
                    JOIN veterinarians v ON m.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE m.pet_id = :pet_id
                    ORDER BY m.created_at DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':pet_id' => $petId]);
        }
        $records = $stmt->fetchAll();
    } else {
        // Vets/Admins see all records or filtered by pet
        if (empty($petId)) {
            $sql = "SELECT m.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM medical_records m 
                    JOIN pets p ON m.pet_id = p.id 
                    JOIN veterinarians v ON m.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    ORDER BY m.created_at DESC";
            $stmt = $db->query($sql);
            $records = $stmt->fetchAll();
        } else {
            $sql = "SELECT m.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM medical_records m 
                    JOIN pets p ON m.pet_id = p.id 
                    JOIN veterinarians v ON m.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE m.pet_id = :pet_id
                    ORDER BY m.created_at DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':pet_id' => $petId]);
            $records = $stmt->fetchAll();
        }
    }
    
    // Group records by parent_record_id to only show the latest version in lists, but embed history
    $latestRecords = [];
    foreach ($records as $rec) {
        $key = $rec['parent_record_id'] ?? $rec['id'];
        
        // Fetch prescriptions for each record
        $stmtPres = $db->prepare("SELECT * FROM prescriptions WHERE medical_record_id = :record_id");
        $stmtPres->execute([':record_id' => $rec['id']]);
        $rec['prescriptions'] = $stmtPres->fetchAll();
        
        if (!isset($latestRecords[$key])) {
            $latestRecords[$key] = $rec;
            $latestRecords[$key]['history'] = [];
        } else {
            // If this record is newer (larger version), replace the latest reference
            if ($rec['version'] > $latestRecords[$key]['version']) {
                $oldLatest = $latestRecords[$key];
                unset($oldLatest['history']);
                $latestRecords[$key] = $rec;
                $latestRecords[$key]['history'] = [$oldLatest];
            } else {
                $latestRecords[$key]['history'][] = $rec;
            }
        }
    }
    
    echo json_encode(['success' => true, 'records' => array_values($latestRecords)]);
}

/**
 * Get details of a single record.
 */
function handleGetRecord($recordId) {
    global $currentUser;
    $db = getDBConnection();
    
    $sql = "SELECT m.*, p.name as pet_name, p.owner_id, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
            FROM medical_records m 
            JOIN pets p ON m.pet_id = p.id 
            JOIN veterinarians v ON m.veterinarian_id = v.id 
            JOIN users u_vet ON v.user_id = u_vet.id 
            WHERE m.id = :id";
    $stmt = $db->prepare($sql);
    $stmt->execute([':id' => $recordId]);
    $record = $stmt->fetch();
    
    if (!$record) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Medical record not found']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $record['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
        return;
    }
    
    // Fetch prescriptions
    $stmtPres = $db->prepare("SELECT * FROM prescriptions WHERE medical_record_id = :record_id");
    $stmtPres->execute([':record_id' => $recordId]);
    $record['prescriptions'] = $stmtPres->fetchAll();
    
    // Check if user requested HTML print version
    if (isset($_GET['print'])) {
        renderPrintHtml($record);
        exit;
    }
    
    echo json_encode(['success' => true, 'record' => $record]);
}

/**
 * Handle creating a medical record.
 */
function handleCreateRecord($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = trim($data['pet_id'] ?? '');
    $apptId = isset($data['appointment_id']) ? (int)$data['appointment_id'] : null;
    $findings = trim($data['examination_findings'] ?? '');
    $diagnosis = trim($data['diagnosis'] ?? '');
    $treatment = trim($data['treatment_plan'] ?? '');
    $notes = trim($data['notes'] ?? '');
    $prescriptions = $data['prescriptions'] ?? []; // Array of medications
    
    if (empty($petId) || empty($findings) || empty($diagnosis) || empty($treatment)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Pet, Findings, Diagnosis, and Treatment Plan are required fields']);
        return;
    }
    
    // Get veterinarian id for current user
    $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
    $stmtVet->execute([':uid' => $currentUser['uid']]);
    $vet = $stmtVet->fetch();
    if (!$vet) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: Current user is not a registered veterinarian']);
        return;
    }
    $vetId = $vet['id'];
    
    try {
        $db->beginTransaction();
        
        $sql = "INSERT INTO medical_records (pet_id, veterinarian_id, appointment_id, examination_findings, diagnosis, treatment_plan, notes, version, parent_record_id, created_by) 
                VALUES (:pet_id, :vet_id, :appt_id, :findings, :diagnosis, :treatment, :notes, 1, NULL, :created_by)";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':pet_id' => $petId,
            ':vet_id' => $vetId,
            ':appt_id' => $apptId,
            ':findings' => $findings,
            ':diagnosis' => $diagnosis,
            ':treatment' => $treatment,
            ':notes' => $notes,
            ':created_by' => $currentUser['uid']
        ]);
        
        $recordId = $db->lastInsertId();
        
        // Add prescriptions
        if (is_array($prescriptions)) {
            foreach ($prescriptions as $pres) {
                $medName = trim($pres['medication_name'] ?? '');
                $dosage = trim($pres['dosage'] ?? '');
                $freq = trim($pres['frequency'] ?? '');
                $dur = trim($pres['duration'] ?? '');
                $inst = trim($pres['instructions'] ?? '');
                
                if (!empty($medName)) {
                    $stmtPres = $db->prepare("INSERT INTO prescriptions (medical_record_id, medication_name, dosage, frequency, duration, instructions) 
                                              VALUES (:record_id, :name, :dosage, :freq, :dur, :inst)");
                    $stmtPres->execute([
                        ':record_id' => $recordId,
                        ':name' => $medName,
                        ':dosage' => $dosage,
                        ':freq' => $freq,
                        ':dur' => $dur,
                        ':inst' => $inst
                    ]);
                }
            }
        }
        
        // Update appointment status to 'Completed' (status_id = 2) if appointment_id was provided
        if ($apptId) {
            $stmtAppt = $db->prepare("UPDATE appointments SET status_id = 2 WHERE id = :id");
            $stmtAppt->execute([':id' => $apptId]);
        }
        
        $db->commit();
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Created medical record #$recordId for Pet $petId");
        
        echo json_encode(['success' => true, 'message' => 'Medical record created successfully!', 'record_id' => $recordId]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to create record: ' . $e->getMessage()]);
    }
}

/**
 * Handle updating a medical record (creates a new version).
 */
function handleUpdateRecord($recordId, $data) {
    global $currentUser;
    $db = getDBConnection();
    
    // Fetch old record
    $stmtOld = $db->prepare("SELECT * FROM medical_records WHERE id = :id");
    $stmtOld->execute([':id' => $recordId]);
    $oldRecord = $stmtOld->fetch();
    
    if (!$oldRecord) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Medical record not found']);
        return;
    }
    
    // Get veterinarian id for current user
    $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
    $stmtVet->execute([':uid' => $currentUser['uid']]);
    $vet = $stmtVet->fetch();
    if (!$vet) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: Current user is not a registered veterinarian']);
        return;
    }
    $vetId = $vet['id'];
    
    $findings = trim($data['examination_findings'] ?? $oldRecord['examination_findings']);
    $diagnosis = trim($data['diagnosis'] ?? $oldRecord['diagnosis']);
    $treatment = trim($data['treatment_plan'] ?? $oldRecord['treatment_plan']);
    $notes = trim($data['notes'] ?? $oldRecord['notes']);
    $prescriptions = $data['prescriptions'] ?? [];
    
    try {
        $db->beginTransaction();
        
        $newVersion = $oldRecord['version'] + 1;
        $parentRecordId = $oldRecord['parent_record_id'] ?: $oldRecord['id'];
        
        $sql = "INSERT INTO medical_records (pet_id, veterinarian_id, appointment_id, examination_findings, diagnosis, treatment_plan, notes, version, parent_record_id, created_by) 
                VALUES (:pet_id, :vet_id, :appt_id, :findings, :diagnosis, :treatment, :notes, :version, :parent_id, :created_by)";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':pet_id' => $oldRecord['pet_id'],
            ':vet_id' => $vetId,
            ':appt_id' => $oldRecord['appointment_id'],
            ':findings' => $findings,
            ':diagnosis' => $diagnosis,
            ':treatment' => $treatment,
            ':notes' => $notes,
            ':version' => $newVersion,
            ':parent_id' => $parentRecordId,
            ':created_by' => $currentUser['uid']
        ]);
        
        $newRecordId = $db->lastInsertId();
        
        // Add prescriptions
        if (is_array($prescriptions)) {
            foreach ($prescriptions as $pres) {
                $medName = trim($pres['medication_name'] ?? '');
                $dosage = trim($pres['dosage'] ?? '');
                $freq = trim($pres['frequency'] ?? '');
                $dur = trim($pres['duration'] ?? '');
                $inst = trim($pres['instructions'] ?? '');
                
                if (!empty($medName)) {
                    $stmtPres = $db->prepare("INSERT INTO prescriptions (medical_record_id, medication_name, dosage, frequency, duration, instructions) 
                                              VALUES (:record_id, :name, :dosage, :freq, :dur, :inst)");
                    $stmtPres->execute([
                        ':record_id' => $newRecordId,
                        ':name' => $medName,
                        ':dosage' => $dosage,
                        ':freq' => $freq,
                        ':dur' => $dur,
                        ':inst' => $inst
                    ]);
                }
            }
        }
        
        $db->commit();
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Updated medical record #$parentRecordId (Created version $newVersion as ID #$newRecordId)");
        
        echo json_encode(['success' => true, 'message' => 'Medical record updated successfully!', 'record_id' => $newRecordId]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update record: ' . $e->getMessage()]);
    }
}

/**
 * Handle listing vaccination history.
 */
function handleGetVaccinations() {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = $_GET['pet_id'] ?? '';
    
    if ($currentUser['role'] === 'Pet Owner') {
        if (empty($petId)) {
            $sql = "SELECT vac.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM vaccinations vac 
                    JOIN pets p ON vac.pet_id = p.id 
                    JOIN veterinarians v ON vac.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE p.owner_id = :owner_id AND p.status = 'active'
                    ORDER BY vac.administered_date DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':owner_id' => $currentUser['uid']]);
        } else {
            // Verify pet owner
            $stmtPet = $db->prepare("SELECT owner_id FROM pets WHERE id = :pet_id");
            $stmtPet->execute([':pet_id' => $petId]);
            $pet = $stmtPet->fetch();
            if (!$pet || $pet['owner_id'] != $currentUser['uid']) {
                http_response_code(403);
                echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
                return;
            }
            
            $sql = "SELECT vac.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM vaccinations vac 
                    JOIN pets p ON vac.pet_id = p.id 
                    JOIN veterinarians v ON vac.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE vac.pet_id = :pet_id
                    ORDER BY vac.administered_date DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':pet_id' => $petId]);
        }
    } else {
        // Vets/Admins
        if (empty($petId)) {
            $sql = "SELECT vac.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM vaccinations vac 
                    JOIN pets p ON vac.pet_id = p.id 
                    JOIN veterinarians v ON vac.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    ORDER BY vac.administered_date DESC";
            $stmt = $db->query($sql);
        } else {
            $sql = "SELECT vac.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
                    FROM vaccinations vac 
                    JOIN pets p ON vac.pet_id = p.id 
                    JOIN veterinarians v ON vac.veterinarian_id = v.id 
                    JOIN users u_vet ON v.user_id = u_vet.id 
                    WHERE vac.pet_id = :pet_id
                    ORDER BY vac.administered_date DESC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':pet_id' => $petId]);
        }
    }
    
    $vaccinations = $stmt ? $stmt->fetchAll() : [];
    echo json_encode(['success' => true, 'vaccinations' => $vaccinations]);
}

/**
 * Handle recording a new vaccination.
 */
function handleCreateVaccination($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = trim($data['pet_id'] ?? '');
    $vaccineName = trim($data['vaccine_name'] ?? '');
    $manufacturer = trim($data['manufacturer'] ?? '');
    $batchNumber = trim($data['batch_number'] ?? '');
    $injectionSite = trim($data['injection_site'] ?? '');
    $adminDate = trim($data['administered_date'] ?? date('Y-m-d'));
    
    if (empty($petId) || empty($vaccineName) || empty($manufacturer) || empty($batchNumber) || empty($injectionSite)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All vaccine parameters are required']);
        return;
    }
    
    // Get veterinarian id for current user
    $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
    $stmtVet->execute([':uid' => $currentUser['uid']]);
    $vet = $stmtVet->fetch();
    if (!$vet) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: Current user is not a registered veterinarian']);
        return;
    }
    $vetId = $vet['id'];
    
    // Calculate Next Due Date (Rabies -> +3 years or +1 year; others -> +1 year)
    $nextDue = trim($data['next_due_date'] ?? '');
    if (empty($nextDue)) {
        $yearsToAdd = 1;
        if (stripos($vaccineName, 'Rabies') !== false) {
            $yearsToAdd = 3;
        }
        $nextDue = date('Y-m-d', strtotime("+$yearsToAdd years", strtotime($adminDate)));
    }
    
    try {
        $sql = "INSERT INTO vaccinations (pet_id, veterinarian_id, vaccine_name, manufacturer, batch_number, administered_date, next_due_date, injection_site) 
                VALUES (:pet_id, :vet_id, :name, :man, :batch, :admin_date, :due_date, :site)";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':pet_id' => $petId,
            ':vet_id' => $vetId,
            ':name' => $vaccineName,
            ':man' => $manufacturer,
            ':batch' => $batchNumber,
            ':admin_date' => $adminDate,
            ':due_date' => $nextDue,
            ':site' => $injectionSite
        ]);
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Administered vaccine '$vaccineName' to Pet $petId. Next due date: $nextDue");
        
        echo json_encode(['success' => true, 'message' => 'Vaccination recorded successfully! Next due date is ' . date('F j, Y', strtotime($nextDue))]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to record vaccination: ' . $e->getMessage()]);
    }
}

/**
 * Render a beautiful, print-friendly page that auto-triggers window.print() to print/save as PDF.
 */
function renderPrintHtml($record) {
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>Medical Record #<?= $record['id'] ?> - Pet Care Hub</title>
        <style>
            body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333; margin: 40px; line-height: 1.6; }
            .header { text-align: center; border-bottom: 3px solid #0d9488; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { margin: 0; color: #0d9488; font-size: 28px; }
            .header p { margin: 5px 0 0; font-size: 14px; color: #666; }
            .grid { display: flex; justify-content: space-between; margin-bottom: 30px; background: #f9f9f9; padding: 15px; border-radius: 5px; }
            .grid-col { width: 48%; }
            .grid-col h3 { margin-top: 0; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #1e293b; }
            .section { margin-bottom: 25px; }
            .section h2 { color: #0d9488; border-bottom: 2px solid #e2e8f0; padding-bottom: 5px; font-size: 18px; margin-bottom: 10px; }
            .section p { margin: 0; white-space: pre-wrap; font-size: 15px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            table th, table td { border: 1px solid #e2e8f0; padding: 10px; text-align: left; font-size: 14px; }
            table th { background: #f1f5f9; color: #334155; }
            .footer { text-align: center; margin-top: 50px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 10px; }
            @media print {
                body { margin: 20px; font-size: 12px; }
                .footer { position: fixed; bottom: 0; width: 100%; }
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>PET CARE HUB</h1>
            <p>Veterinary Hospital Management System &bull; Medical Record Statement</p>
        </div>
        
        <div class="grid">
            <div class="grid-col">
                <h3>Patient Details</h3>
                <strong>Pet ID:</strong> <?= htmlspecialchars($record['pet_id']) ?><br>
                <strong>Pet Name:</strong> <?= htmlspecialchars($record['pet_name']) ?><br>
            </div>
            <div class="grid-col">
                <h3>Record Details</h3>
                <strong>Record Reference:</strong> MR-<?= str_pad($record['id'], 6, '0', STR_PAD_LEFT) ?> (v<?= $record['version'] ?>)<br>
                <strong>Date Recorded:</strong> <?= date('F j, Y - g:i A', strtotime($record['created_at'])) ?><br>
                <strong>Attending Vet:</strong> Dr. <?= htmlspecialchars($record['vet_first_name'] . ' ' . $record['vet_last_name']) ?><br>
            </div>
        </div>
        
        <div class="section">
            <h2>Examination Findings</h2>
            <p><?= htmlspecialchars($record['examination_findings']) ?></p>
        </div>
        
        <div class="section">
            <h2>Diagnosis</h2>
            <p><?= htmlspecialchars($record['diagnosis']) ?></p>
        </div>
        
        <div class="section">
            <h2>Treatment Plan</h2>
            <p><?= htmlspecialchars($record['treatment_plan']) ?></p>
        </div>
        
        <?php if (!empty($record['notes'])): ?>
        <div class="section">
            <h2>Notes / Reminders</h2>
            <p><?= htmlspecialchars($record['notes']) ?></p>
        </div>
        <?php endif; ?>
        
        <?php if (!empty($record['prescriptions'])): ?>
        <div class="section">
            <h2>Prescriptions</h2>
            <table>
                <thead>
                    <tr>
                        <th>Medication</th>
                        <th>Dosage</th>
                        <th>Frequency</th>
                        <th>Duration</th>
                        <th>Instructions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($record['prescriptions'] as $pres): ?>
                    <tr>
                        <td><strong><?= htmlspecialchars($pres['medication_name']) ?></strong></td>
                        <td><?= htmlspecialchars($pres['dosage']) ?></td>
                        <td><?= htmlspecialchars($pres['frequency']) ?></td>
                        <td><?= htmlspecialchars($pres['duration']) ?></td>
                        <td><?= htmlspecialchars($pres['instructions']) ?></td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
        <?php endif; ?>
        
        <div class="footer">
            Generated automatically via Pet Care Hub Core Registry. Valid without physical signature.
        </div>
        
        <script>
            window.onload = function() {
                window.print();
            }
        </script>
    </body>
    </html>
    <?php
}
