<?php
// backend/controllers/ScheduleController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';

/**
 * Handle listing schedule templates.
 */
function handleGetSchedules() {
    global $currentUser;
    $db = getDBConnection();
    
    $vetId = $_GET['veterinarian_id'] ?? '';
    
    if ($currentUser['role'] === 'Veterinarian' && empty($vetId)) {
        // Find vet's schedule template
        $sql = "SELECT s.*, u.first_name, u.last_name 
                FROM schedules s 
                JOIN veterinarians v ON s.veterinarian_id = v.id 
                JOIN users u ON v.user_id = u.id 
                WHERE v.user_id = :uid 
                ORDER BY s.day_of_week ASC";
        $stmt = $db->prepare($sql);
        $stmt->execute([':uid' => $currentUser['uid']]);
        $schedules = $stmt->fetchAll();
    } else {
        // Admin or Owner looking at specific vet
        if (!empty($vetId)) {
            $sql = "SELECT s.*, u.first_name, u.last_name 
                    FROM schedules s 
                    JOIN veterinarians v ON s.veterinarian_id = v.id 
                    JOIN users u ON v.user_id = u.id 
                    WHERE s.veterinarian_id = :vet_id 
                    ORDER BY s.day_of_week ASC";
            $stmt = $db->prepare($sql);
            $stmt->execute([':vet_id' => $vetId]);
            $schedules = $stmt->fetchAll();
        } else {
            // General admin view for all schedules
            $sql = "SELECT s.*, u.first_name, u.last_name 
                    FROM schedules s 
                    JOIN veterinarians v ON s.veterinarian_id = v.id 
                    JOIN users u ON v.user_id = u.id 
                    ORDER BY v.id ASC, s.day_of_week ASC";
            $stmt = $db->query($sql);
            $schedules = $stmt->fetchAll();
        }
    }
    
    // Fetch blocked dates as well
    if (!empty($vetId)) {
        $stmtBlocked = $db->prepare("SELECT * FROM blocked_dates WHERE veterinarian_id = :vet_id AND blocked_date >= CURDATE() ORDER BY blocked_date ASC");
        $stmtBlocked->execute([':vet_id' => $vetId]);
        $blocked = $stmtBlocked->fetchAll();
    } else {
        $stmtBlocked = $db->query("SELECT b.*, u.first_name, u.last_name 
                                   FROM blocked_dates b 
                                   JOIN veterinarians v ON b.veterinarian_id = v.id
                                   JOIN users u ON v.user_id = u.id
                                   WHERE b.blocked_date >= CURDATE() 
                                   ORDER BY b.blocked_date ASC");
        $blocked = $stmtBlocked->fetchAll();
    }
    
    echo json_encode([
        'success' => true,
        'schedules' => $schedules,
        'blocked_dates' => $blocked
    ]);
}

/**
 * Handle configuration of a working day schedule template (Admin only).
 */
function handleConfigureSchedule($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $vetId = (int)($data['veterinarian_id'] ?? 0);
    $dayOfWeek = (int)($data['day_of_week'] ?? 0); // 1 = Mon, 7 = Sun
    $startTime = trim($data['start_time'] ?? '');
    $endTime = trim($data['end_time'] ?? '');
    $breakStart = trim($data['break_start'] ?? '') ?: null;
    $breakEnd = trim($data['break_end'] ?? '') ?: null;
    $slotDuration = (int)($data['slot_duration'] ?? 30);
    $maxAppts = (int)($data['max_appointments'] ?? 10);
    $isActive = isset($data['is_active']) ? (bool)$data['is_active'] : true;
    
    if ($vetId <= 0 || $dayOfWeek < 1 || $dayOfWeek > 7 || empty($startTime) || empty($endTime)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Veterinarian ID, Day of week (1-7), Start and End Times are required']);
        return;
    }
    
    try {
        $sql = "INSERT INTO schedules (veterinarian_id, day_of_week, start_time, end_time, break_start, break_end, slot_duration, max_appointments, is_active) 
                VALUES (:vet_id, :day, :start, :end, :break_start, :break_end, :duration, :max_appts, :is_active) 
                ON DUPLICATE KEY UPDATE 
                    start_time = :start, 
                    end_time = :end, 
                    break_start = :break_start, 
                    break_end = :break_end, 
                    slot_duration = :duration, 
                    max_appointments = :max_appts, 
                    is_active = :is_active";
                    
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':vet_id' => $vetId,
            ':day' => $dayOfWeek,
            ':start' => $startTime,
            ':end' => $endTime,
            ':break_start' => $breakStart,
            ':break_end' => $breakEnd,
            ':duration' => $slotDuration,
            ':max_appts' => $maxAppts,
            ':is_active' => $isActive ? 1 : 0
        ]);
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Configured weekly schedule template for Vet ID $vetId (Day: $dayOfWeek)");
        
        echo json_encode(['success' => true, 'message' => 'Schedule configured successfully!']);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to configure schedule: ' . $e->getMessage()]);
    }
}

/**
 * Handle blocking a specific date (Admin or veterinarian for their own schedule).
 */
function handleBlockDate($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $vetId = (int)($data['veterinarian_id'] ?? 0);
    $blockedDate = trim($data['blocked_date'] ?? '');
    $reason = trim($data['reason'] ?? 'Unavailable');
    
    if (empty($blockedDate)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Blocked date is required']);
        return;
    }
    
    // If Vet is blocking, override/ensure they can only block their own schedule
    if ($currentUser['role'] === 'Veterinarian') {
        $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
        $stmtVet->execute([':uid' => $currentUser['uid']]);
        $vetRow = $stmtVet->fetch();
        $vetId = $vetRow ? (int)$vetRow['id'] : 0;
    }
    
    if ($vetId <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid Veterinarian ID']);
        return;
    }
    
    try {
        $sql = "INSERT INTO blocked_dates (veterinarian_id, blocked_date, reason) 
                VALUES (:vet_id, :blocked_date, :reason)
                ON DUPLICATE KEY UPDATE reason = :reason";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':vet_id' => $vetId,
            ':blocked_date' => $blockedDate,
            ':reason' => $reason
        ]);
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Blocked date $blockedDate for Vet ID $vetId. Reason: $reason");
        
        echo json_encode(['success' => true, 'message' => "Successfully blocked $blockedDate on doctor's schedule"]);
        
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to block date: ' . $e->getMessage()]);
    }
}
