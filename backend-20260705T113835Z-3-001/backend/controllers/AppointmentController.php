<?php
// backend/controllers/AppointmentController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';
require_once __DIR__ . '/../helpers/mailer.php';

/**
 * Generate a unique appointment number.
 */
function generateAppointmentNumber($db) {
    do {
        $randDigits = str_pad(rand(0, 999999), 6, '0', STR_PAD_LEFT);
        $apptNo = "APPT-" . $randDigits;
        
        $stmt = $db->prepare("SELECT id FROM appointments WHERE appointment_number = :num");
        $stmt->execute([':num' => $apptNo]);
        $exists = $stmt->fetch();
    } while ($exists);
    
    return $apptNo;
}

/**
 * List appointments.
 */
function handleGetAppointments() {
    global $currentUser;
    $db = getDBConnection();
    
    if ($currentUser['role'] === 'Pet Owner') {
        // Owner sees their appointments
        $sql = "SELECT a.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name, 
                s.name as status_name 
                FROM appointments a 
                JOIN pets p ON a.pet_id = p.id 
                JOIN veterinarians v ON a.veterinarian_id = v.id 
                JOIN users u_vet ON v.user_id = u_vet.id 
                JOIN appointment_status s ON a.status_id = s.id 
                WHERE p.owner_id = :owner_id 
                ORDER BY a.appointment_date DESC, a.appointment_time DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute([':owner_id' => $currentUser['uid']]);
        $appointments = $stmt->fetchAll();
    } elseif ($currentUser['role'] === 'Veterinarian') {
        // Vet sees their own appointments
        $sql = "SELECT a.*, p.name as pet_name, u_owner.first_name as owner_first_name, u_owner.last_name as owner_last_name, 
                u_owner.phone as owner_phone, s.name as status_name 
                FROM appointments a 
                JOIN pets p ON a.pet_id = p.id 
                JOIN users u_owner ON p.owner_id = u_owner.id
                JOIN veterinarians v ON a.veterinarian_id = v.id 
                JOIN appointment_status s ON a.status_id = s.id 
                WHERE v.user_id = :vet_user_id 
                ORDER BY a.appointment_date DESC, a.appointment_time DESC";
        $stmt = $db->prepare($sql);
        $stmt->execute([':vet_user_id' => $currentUser['uid']]);
        $appointments = $stmt->fetchAll();
    } else {
        // Admin sees everything
        $sql = "SELECT a.*, p.name as pet_name, u_owner.first_name as owner_first_name, u_owner.last_name as owner_last_name, 
                u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name, s.name as status_name 
                FROM appointments a 
                JOIN pets p ON a.pet_id = p.id 
                JOIN users u_owner ON p.owner_id = u_owner.id
                JOIN veterinarians v ON a.veterinarian_id = v.id 
                JOIN users u_vet ON v.user_id = u_vet.id 
                JOIN appointment_status s ON a.status_id = s.id 
                ORDER BY a.appointment_date DESC, a.appointment_time DESC";
        $stmt = $db->query($sql);
        $appointments = $stmt->fetchAll();
    }
    
    echo json_encode(['success' => true, 'appointments' => $appointments]);
}

/**
 * Handle booking an appointment.
 */
function handleCreateAppointment($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $petId = trim($data['pet_id'] ?? '');
    $vetId = (int)($data['veterinarian_id'] ?? 0);
    $date = trim($data['appointment_date'] ?? '');
    $time = trim($data['appointment_time'] ?? '');
    $type = trim($data['appointment_type'] ?? 'General Checkup');
    $notes = trim($data['notes'] ?? '');
    
    if (empty($petId) || $vetId <= 0 || empty($date) || empty($time)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Pet, Veterinarian, Date, and Time are required fields']);
        return;
    }
    
    // Verify Pet Ownership
    $stmtPet = $db->prepare("SELECT owner_id, name FROM pets WHERE id = :id AND status = 'active'");
    $stmtPet->execute([':id' => $petId]);
    $pet = $stmtPet->fetch();
    
    if (!$pet) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Pet not found or inactive']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $pet['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this pet']);
        return;
    }
    
    // Check for double booking (same vet, same date, same time, not cancelled)
    $sqlDouble = "SELECT id FROM appointments 
                  WHERE veterinarian_id = :vet_id 
                    AND appointment_date = :date 
                    AND appointment_time = :time 
                    AND status_id != 3"; // 3 is Cancelled
    $stmtDouble = $db->prepare($sqlDouble);
    $stmtDouble->execute([
        ':vet_id' => $vetId,
        ':date' => $date,
        ':time' => $time
    ]);
    
    if ($stmtDouble->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'This slot is already booked for this veterinarian. Please choose another time.']);
        return;
    }
    
    // Schedule details
    try {
        $db->beginTransaction();
        
        $apptNumber = generateAppointmentNumber($db);
        
        // Status 1 is 'Scheduled'
        $sqlInsert = "INSERT INTO appointments (appointment_number, pet_id, veterinarian_id, appointment_date, appointment_time, appointment_type, notes, status_id) 
                      VALUES (:num, :pet_id, :vet_id, :date, :time, :type, :notes, 1)";
        $stmtInsert = $db->prepare($sqlInsert);
        $stmtInsert->execute([
            ':num' => $apptNumber,
            ':pet_id' => $petId,
            ':vet_id' => $vetId,
            ':date' => $date,
            ':time' => $time,
            ':type' => $type,
            ':notes' => $notes
        ]);
        
        $db->commit();
        
        // Audit log
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Booked appointment $apptNumber for Pet $petId");
        
        // Fetch details for email notifications
        $stmtInfo = $db->prepare("
            SELECT u_owner.email as owner_email, u_owner.first_name as owner_first_name,
                   u_vet.email as vet_email, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name,
                   ns_owner.email_appointments as owner_notif, ns_vet.email_appointments as vet_notif
            FROM users u_owner
            JOIN pets p ON p.owner_id = u_owner.id
            JOIN veterinarians v ON v.id = :vet_id
            JOIN users u_vet ON v.user_id = u_vet.id
            LEFT JOIN notification_settings ns_owner ON u_owner.id = ns_owner.user_id
            LEFT JOIN notification_settings ns_vet ON u_vet.id = ns_vet.user_id
            WHERE p.id = :pet_id LIMIT 1
        ");
        $stmtInfo->execute([':vet_id' => $vetId, ':pet_id' => $petId]);
        $info = $stmtInfo->fetch();
        
        if ($info) {
            $formattedTime = date('h:i A', strtotime($time));
            $formattedDate = date('F j, Y', strtotime($date));
            $subject = "Appointment Confirmed - $apptNumber";
            
            // Email Owner
            if ($info['owner_notif'] !== false) {
                $ownerBody = "<h1>Appointment Confirmation</h1>
                              <p>Hi " . htmlspecialchars($info['owner_first_name']) . ",</p>
                              <p>Your appointment has been successfully scheduled.</p>
                              <p><strong>Appointment No:</strong> $apptNumber<br>
                                 <strong>Pet:</strong> " . htmlspecialchars($pet['name']) . "<br>
                                 <strong>Doctor:</strong> Dr. " . htmlspecialchars($info['vet_first_name'] . ' ' . $info['vet_last_name']) . "<br>
                                 <strong>Date:</strong> $formattedDate<br>
                                 <strong>Time:</strong> $formattedTime<br>
                                 <strong>Type:</strong> " . htmlspecialchars($type) . "</p>";
                sendEmail($info['owner_email'], $subject, $ownerBody);
            }
            
            // Email Vet
            if ($info['vet_notif'] !== false) {
                $vetBody = "<h1>New Appointment Booked</h1>
                            <p>Hi Dr. " . htmlspecialchars($info['vet_last_name']) . ",</p>
                            <p>A new appointment has been scheduled with you.</p>
                            <p><strong>Appointment No:</strong> $apptNumber<br>
                               <strong>Pet Name:</strong> " . htmlspecialchars($pet['name']) . "<br>
                               <strong>Owner Name:</strong> " . htmlspecialchars($info['owner_first_name']) . "<br>
                               <strong>Date:</strong> $formattedDate<br>
                               <strong>Time:</strong> $formattedTime<br>
                               <strong>Type:</strong> " . htmlspecialchars($type) . "</p>";
                sendEmail($info['vet_email'], "New Appointment - $apptNumber", $vetBody);
            }
        }
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Appointment booked successfully!',
            'appointment_number' => $apptNumber
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Booking failed: ' . $e->getMessage()]);
    }
}

/**
 * Handle rescheduling an appointment.
 */
function handleUpdateAppointment($apptId, $data) {
    global $currentUser;
    $db = getDBConnection();
    
    // Fetch appointment
    $stmtCheck = $db->prepare("
        SELECT a.*, p.name as pet_name, p.owner_id 
        FROM appointments a 
        JOIN pets p ON a.pet_id = p.id 
        WHERE a.id = :id
    ");
    $stmtCheck->execute([':id' => $apptId]);
    $oldAppt = $stmtCheck->fetch();
    
    if (!$oldAppt) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Appointment not found']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $oldAppt['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this appointment']);
        return;
    }
    
    $newDate = trim($data['appointment_date'] ?? $oldAppt['appointment_date']);
    $newTime = trim($data['appointment_time'] ?? $oldAppt['appointment_time']);
    $notes = trim($data['notes'] ?? $oldAppt['notes']);
    $statusId = isset($data['status_id']) ? (int)$data['status_id'] : $oldAppt['status_id'];
    
    // Prevent double booking on reschedule
    if ($newDate !== $oldAppt['appointment_date'] || $newTime !== $oldAppt['appointment_time']) {
        $sqlDouble = "SELECT id FROM appointments 
                      WHERE veterinarian_id = :vet_id 
                        AND appointment_date = :date 
                        AND appointment_time = :time 
                        AND id != :id
                        AND status_id != 3";
        $stmtDouble = $db->prepare($sqlDouble);
        $stmtDouble->execute([
            ':vet_id' => $oldAppt['veterinarian_id'],
            ':date' => $newDate,
            ':time' => $newTime,
            ':id' => $apptId
        ]);
        
        if ($stmtDouble->fetch()) {
            http_response_code(409);
            echo json_encode(['success' => false, 'message' => 'This slot is already booked for this veterinarian. Please choose another time.']);
            return;
        }
    }
    
    try {
        $db->beginTransaction();
        
        $sql = "UPDATE appointments SET appointment_date = :date, appointment_time = :time, notes = :notes, status_id = :status 
                WHERE id = :id";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':date' => $newDate,
            ':time' => $newTime,
            ':notes' => $notes,
            ':status' => $statusId,
            ':id' => $apptId
        ]);
        
        $db->commit();
        
        // Log changes
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Rescheduled appointment " . $oldAppt['appointment_number'], $oldAppt, [
            'appointment_date' => $newDate, 'appointment_time' => $newTime, 'notes' => $notes, 'status_id' => $statusId
        ]);
        
        // Send email alert (simplified update notification)
        $stmtInfo = $db->prepare("
            SELECT u_owner.email as owner_email, u_owner.first_name as owner_first_name,
                   ns_owner.email_appointments as owner_notif
            FROM users u_owner
            WHERE u_owner.id = :owner_id
        ");
        $stmtInfo->execute([':owner_id' => $oldAppt['owner_id']]);
        $info = $stmtInfo->fetch();
        
        if ($info && $info['owner_notif'] !== false) {
            $formattedTime = date('h:i A', strtotime($newTime));
            $formattedDate = date('F j, Y', strtotime($newDate));
            $subject = "Appointment Updated - " . $oldAppt['appointment_number'];
            $body = "<h1>Appointment Update</h1>
                     <p>Hi " . htmlspecialchars($info['owner_first_name']) . ",</p>
                     <p>Your appointment details for " . $oldAppt['appointment_number'] . " have been updated.</p>
                     <p><strong>New Date:</strong> $formattedDate<br>
                        <strong>New Time:</strong> $formattedTime</p>";
            sendEmail($info['owner_email'], $subject, $body);
        }
        
        echo json_encode(['success' => true, 'message' => 'Appointment rescheduled successfully']);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Reschedule failed: ' . $e->getMessage()]);
    }
}

/**
 * Handle cancelling an appointment.
 */
function handleCancelAppointment($apptId) {
    global $currentUser;
    $db = getDBConnection();
    
    // Fetch appointment
    $stmtCheck = $db->prepare("
        SELECT a.*, p.name as pet_name, p.owner_id 
        FROM appointments a 
        JOIN pets p ON a.pet_id = p.id 
        WHERE a.id = :id
    ");
    $stmtCheck->execute([':id' => $apptId]);
    $appt = $stmtCheck->fetch();
    
    if (!$appt) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Appointment not found']);
        return;
    }
    
    if ($currentUser['role'] === 'Pet Owner' && $appt['owner_id'] != $currentUser['uid']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not own this appointment']);
        return;
    }
    
    // Status 3 is Cancelled
    $stmt = $db->prepare("UPDATE appointments SET status_id = 3 WHERE id = :id");
    $stmt->execute([':id' => $apptId]);
    
    logAuditEvent($currentUser['uid'], $currentUser['role'], "Cancelled appointment " . $appt['appointment_number']);
    
    // Email updates
    $stmtInfo = $db->prepare("
        SELECT u_owner.email as owner_email, u_owner.first_name as owner_first_name,
               u_vet.email as vet_email, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name,
               ns_owner.email_appointments as owner_notif, ns_vet.email_appointments as vet_notif
        FROM users u_owner
        JOIN veterinarians v ON v.id = :vet_id
        JOIN users u_vet ON v.user_id = u_vet.id
        LEFT JOIN notification_settings ns_owner ON u_owner.id = ns_owner.user_id
        LEFT JOIN notification_settings ns_vet ON u_vet.id = ns_vet.user_id
        WHERE u_owner.id = :owner_id LIMIT 1
    ");
    $stmtInfo->execute([':vet_id' => $appt['veterinarian_id'], ':owner_id' => $appt['owner_id']]);
    $info = $stmtInfo->fetch();
    
    if ($info) {
        $subject = "Appointment Cancelled - " . $appt['appointment_number'];
        $body = "<h1>Appointment Cancellation</h1>
                 <p>Hi " . htmlspecialchars($info['owner_first_name']) . ",</p>
                 <p>Your appointment " . $appt['appointment_number'] . " has been successfully cancelled.</p>";
        
        if ($info['owner_notif'] !== false) {
            sendEmail($info['owner_email'], $subject, $body);
        }
        
        if ($info['vet_notif'] !== false) {
            $vetBody = "<h1>Appointment Cancelled</h1>
                        <p>Hi Dr. " . htmlspecialchars($info['vet_last_name']) . ",</p>
                        <p>The appointment " . $appt['appointment_number'] . " has been cancelled by the owner.</p>";
            sendEmail($info['vet_email'], $subject, $vetBody);
        }
    }
    
    echo json_encode(['success' => true, 'message' => 'Appointment cancelled successfully.']);
}

/**
 * Handle listing available slots on a specific date for a doctor.
 */
function handleGetAvailability() {
    $vetId = (int)($_GET['veterinarian_id'] ?? 0);
    $date = trim($_GET['date'] ?? '');
    
    if ($vetId <= 0 || empty($date)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Veterinarian ID and Date are required']);
        return;
    }
    
    $db = getDBConnection();
    
    // Check if the date is blocked for this veterinarian
    $stmtBlock = $db->prepare("SELECT id FROM blocked_dates WHERE veterinarian_id = :vet_id AND blocked_date = :date");
    $stmtBlock->execute([':vet_id' => $vetId, ':date' => $date]);
    if ($stmtBlock->fetch()) {
        echo json_encode(['success' => true, 'slots' => []]); // Date is blocked, no slots available
        return;
    }
    
    // Find the day of week (PHP w is 0 (Sunday) to 6 (Saturday), MySQL day_of_week is 1 (Monday) to 7 (Sunday))
    $dayOfWeek = date('N', strtotime($date));
    
    // Get work schedule for this day
    $sqlSchedule = "SELECT * FROM schedules WHERE veterinarian_id = :vet_id AND day_of_week = :day AND is_active = TRUE";
    $stmtSchedule = $db->prepare($sqlSchedule);
    $stmtSchedule->execute([':vet_id' => $vetId, ':day' => $dayOfWeek]);
    $schedule = $stmtSchedule->fetch();
    
    if (!$schedule) {
        echo json_encode(['success' => true, 'slots' => []]); // No work schedule defined for this day
        return;
    }
    
    // Get booked appointments on this date for this vet (excluding cancelled status=3)
    $sqlBooked = "SELECT appointment_time FROM appointments 
                  WHERE veterinarian_id = :vet_id AND appointment_date = :date AND status_id != 3";
    $stmtBooked = $db->prepare($sqlBooked);
    $stmtBooked->execute([':vet_id' => $vetId, ':date' => $date]);
    $bookedTimes = $stmtBooked->fetchAll(PDO::FETCH_COLUMN);
    
    // Generate slots
    $startTime = strtotime($schedule['start_time']);
    $endTime = strtotime($schedule['end_time']);
    $duration = (int)$schedule['slot_duration'] * 60; // Convert to seconds
    
    $breakStart = $schedule['break_start'] ? strtotime($schedule['break_start']) : null;
    $breakEnd = $schedule['break_end'] ? strtotime($schedule['break_end']) : null;
    
    $availableSlots = [];
    
    for ($time = $startTime; $time < $endTime; $time += $duration) {
        // Skip slot if it is in the break time
        if ($breakStart && $breakEnd) {
            if ($time >= $breakStart && $time < $breakEnd) {
                continue;
            }
        }
        
        $slotTimeStr = date('H:i:s', $time);
        
        // Skip slot if it's already booked
        if (in_array($slotTimeStr, $bookedTimes)) {
            continue;
        }
        
        // Skip slot if it's in the past (if date is today)
        if ($date === date('Y-m-d') && $time < time()) {
            continue;
        }
        
        $availableSlots[] = [
            'time' => $slotTimeStr,
            'formatted' => date('h:i A', $time)
        ];
    }
    
    echo json_encode(['success' => true, 'slots' => $availableSlots]);
}
