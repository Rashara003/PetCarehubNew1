<?php
// backend/controllers/AdminController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/logger.php';

/**
 * List all users (Admin only).
 */
function handleGetUsers() {
    $db = getDBConnection();
    
    $roleId = $_GET['role_id'] ?? '';
    $search = trim($_GET['search'] ?? '');
    
    $query = "SELECT u.id, u.email, u.first_name, u.last_name, u.phone, u.status, u.failed_login_attempts, 
                     u.created_at, r.name as role_name, u.role_id 
              FROM users u 
              JOIN roles r ON u.role_id = r.id";
              
    $conditions = [];
    $params = [];
    
    if (!empty($roleId)) {
        $conditions[] = "u.role_id = :role_id";
        $params[':role_id'] = $roleId;
    }
    
    if (!empty($search)) {
        $conditions[] = "(u.email LIKE :search OR u.first_name LIKE :search OR u.last_name LIKE :search OR u.phone LIKE :search)";
        $params[':search'] = "%$search%";
    }
    
    if (!empty($conditions)) {
        $query .= " WHERE " . implode(" AND ", $conditions);
    }
    
    $query .= " ORDER BY u.created_at DESC";
    
    $stmt = $db->prepare($query);
    $stmt->execute($params);
    $users = $stmt->fetchAll();
    
    echo json_encode(['success' => true, 'users' => $users]);
}

/**
 * Admin creates a new user, specifically allowing Veterinarian account creations.
 */
function handleCreateUser($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $firstName = trim($data['first_name'] ?? '');
    $lastName = trim($data['last_name'] ?? '');
    $phone = trim($data['phone'] ?? '');
    $roleId = (int)($data['role_id'] ?? 3); // Default to Pet Owner
    
    // Vet specific properties
    $qualification = trim($data['qualification'] ?? '');
    $experience = (int)($data['experience_years'] ?? 0);
    $specialization = trim($data['specialization'] ?? '');
    $bio = trim($data['bio'] ?? '');
    
    if (empty($email) || empty($password) || empty($firstName) || empty($lastName) || empty($phone)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All basic user fields are required']);
        return;
    }
    
    // Check password strength
    $strengthCheck = validatePasswordStrength($password);
    if ($strengthCheck !== true) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $strengthCheck]);
        return;
    }
    
    // Check duplicate email
    $stmtCheck = $db->prepare("SELECT id FROM users WHERE email = :email");
    $stmtCheck->execute([':email' => $email]);
    if ($stmtCheck->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'Email is already registered']);
        return;
    }
    
    try {
        $db->beginTransaction();
        
        $hashed = password_hash($password, PASSWORD_BCRYPT);
        
        $sql = "INSERT INTO users (role_id, email, password, first_name, last_name, phone, status) 
                VALUES (:role_id, :email, :password, :first_name, :last_name, :phone, 'active')";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':role_id' => $roleId,
            ':email' => $email,
            ':password' => $hashed,
            ':first_name' => $firstName,
            ':last_name' => $lastName,
            ':phone' => $phone
        ]);
        
        $newUserId = $db->lastInsertId();
        
        // If Role is Veterinarian (roleId = 2)
        if ($roleId === 2) {
            $sqlVet = "INSERT INTO veterinarians (user_id, qualification, experience_years, specialization, bio, photo_path) 
                       VALUES (:user_id, :qual, :exp, :spec, :bio, NULL)";
            $stmtVet = $db->prepare($sqlVet);
            $stmtVet->execute([
                ':user_id' => $newUserId,
                ':qual' => $qualification ?: 'DVM',
                ':exp' => $experience,
                ':spec' => $specialization ?: 'General Medicine',
                ':bio' => $bio
            ]);
        }
        
        // Initialize notification settings
        $stmtNotif = $db->prepare("INSERT INTO notification_settings (user_id) VALUES (:user_id)");
        $stmtNotif->execute([':user_id' => $newUserId]);
        
        $db->commit();
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Admin created user account: $email (Role ID: $roleId)");
        
        echo json_encode(['success' => true, 'message' => 'User account created successfully!', 'user_id' => $newUserId]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to create user: ' . $e->getMessage()]);
    }
}

/**
 * Handle locking/unlocking or activating/deactivating a user status.
 */
function handleUpdateUserStatus($targetUserId, $data) {
    global $currentUser;
    $db = getDBConnection();
    
    $status = trim($data['status'] ?? ''); // active, inactive, locked
    
    if (!in_array($status, ['active', 'inactive', 'locked'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid status option']);
        return;
    }
    
    $stmtCheck = $db->prepare("SELECT email, status FROM users WHERE id = :id");
    $stmtCheck->execute([':id' => $targetUserId]);
    $user = $stmtCheck->fetch();
    
    if (!$user) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'User not found']);
        return;
    }
    
    // Prevent locking yourself out
    if ($currentUser['uid'] == $targetUserId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'You cannot lock or deactivate your own admin account']);
        return;
    }
    
    $expiresStr = null;
    if ($status === 'locked') {
        $expiresStr = date('Y-m-d H:i:s', time() + 3600 * 24 * 365); // Lock for 1 year or until admin unlocks
    }
    
    $stmt = $db->prepare("UPDATE users SET status = :status, lock_expires_at = :expires, failed_login_attempts = 0 WHERE id = :id");
    $stmt->execute([
        ':status' => $status,
        ':expires' => $expiresStr,
        ':id' => $targetUserId
    ]);
    
    logAuditEvent($currentUser['uid'], $currentUser['role'], "Updated user ID $targetUserId status to: $status", ['status' => $user['status']], ['status' => $status]);
    
    echo json_encode(['success' => true, 'message' => "User status updated to '$status' successfully"]);
}

/**
 * Get Audit logs with search parameters (Admin only).
 */
function handleGetAuditLogs() {
    $db = getDBConnection();
    
    $search = trim($_GET['search'] ?? '');
    
    $query = "SELECT l.*, u.email as user_email 
              FROM audit_logs l 
              LEFT JOIN users u ON l.user_id = u.id";
              
    if (!empty($search)) {
        $query .= " WHERE l.action LIKE :search OR l.role LIKE :search OR u.email LIKE :search OR l.ip_address LIKE :search";
        $stmt = $db->prepare($query . " ORDER BY l.created_at DESC LIMIT 100");
        $stmt->execute([':search' => "%$search%"]);
    } else {
        $stmt = $db->query($query . " ORDER BY l.created_at DESC LIMIT 100");
    }
    
    $logs = $stmt->fetchAll();
    echo json_encode(['success' => true, 'logs' => $logs]);
}

/**
 * Admin Dashboard Stats.
 */
function handleAdminDashboard() {
    $db = getDBConnection();
    
    // Stats queries
    $totalAppts = $db->query("SELECT COUNT(*) FROM appointments")->fetchColumn();
    $newUsers = $db->query("SELECT COUNT(*) FROM users WHERE role_id = 3 AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)")->fetchColumn();
    $pendingEmergencies = $db->query("SELECT COUNT(*) FROM emergency_alerts WHERE status = 'Pending'")->fetchColumn();
    $activeEmergencies = $db->query("SELECT COUNT(*) FROM emergency_alerts WHERE status != 'Resolved'")->fetchColumn();
    
    // Revenue mock calculation: Completed appointments ($75 average billing)
    $completedCount = $db->query("SELECT COUNT(*) FROM appointments WHERE status_id = 2")->fetchColumn();
    $revenue = $completedCount * 75.00;
    
    // Chart 1: Appointments by status
    $statusBreakdown = $db->query("
        SELECT s.name as label, COUNT(a.id) as value 
        FROM appointment_status s 
        LEFT JOIN appointments a ON s.id = a.status_id 
        GROUP BY s.id
    ")->fetchAll();
    
    // Chart 2: Bookings per Veterinarian
    $vetBreakdown = $db->query("
        SELECT CONCAT(u.first_name, ' ', u.last_name) as label, COUNT(a.id) as value 
        FROM veterinarians v 
        JOIN users u ON v.user_id = u.id 
        LEFT JOIN appointments a ON v.id = a.veterinarian_id 
        GROUP BY v.id
    ")->fetchAll();
    
    // Recent Audit Logs
    $recentLogs = $db->query("
        SELECT l.*, u.email as user_email 
        FROM audit_logs l 
        LEFT JOIN users u ON l.user_id = u.id 
        ORDER BY l.created_at DESC LIMIT 5
    ")->fetchAll();
    
    echo json_encode([
        'success' => true,
        'stats' => [
            'total_appointments' => (int)$totalAppts,
            'new_registrations_30_days' => (int)$newUsers,
            'pending_emergencies' => (int)$pendingEmergencies,
            'active_emergencies' => (int)$activeEmergencies,
            'revenue_summary' => (float)$revenue
        ],
        'charts' => [
            'status_breakdown' => $statusBreakdown,
            'vet_breakdown' => $vetBreakdown
        ],
        'recent_logs' => $recentLogs
    ]);
}

/**
 * Veterinarian Dashboard Stats.
 */
function handleVetDashboard() {
    global $currentUser;
    $db = getDBConnection();
    
    // Get veterinarian id
    $stmtVet = $db->prepare("SELECT id FROM veterinarians WHERE user_id = :uid");
    $stmtVet->execute([':uid' => $currentUser['uid']]);
    $vet = $stmtVet->fetch();
    $vetId = $vet ? $vet['id'] : 0;
    
    // Today's appointments (Scheduled status)
    $stmtToday = $db->prepare("
        SELECT a.*, p.name as pet_name, p.species, p.breed, u.first_name as owner_first_name, u.last_name as owner_last_name 
        FROM appointments a 
        JOIN pets p ON a.pet_id = p.id 
        JOIN users u ON p.owner_id = u.id
        WHERE a.veterinarian_id = :vet_id 
          AND a.appointment_date = CURDATE() 
          AND a.status_id = 1
        ORDER BY a.appointment_time ASC
    ");
    $stmtToday->execute([':vet_id' => $vetId]);
    $todayAppts = $stmtToday->fetchAll();
    
    // Assigned pending or in-progress emergencies
    $stmtEmerg = $db->prepare("
        SELECT e.*, p.name as pet_name, u.first_name as owner_first_name, u.last_name as owner_last_name 
        FROM emergency_alerts e 
        LEFT JOIN pets p ON e.pet_id = p.id 
        JOIN users u ON e.pet_owner_id = u.id
        WHERE e.assigned_veterinarian_id = :vet_id 
          AND e.status IN ('Pending', 'Acknowledged', 'In Progress')
        ORDER BY e.created_at DESC
    ");
    $stmtEmerg->execute([':vet_id' => $vetId]);
    $emergencies = $stmtEmerg->fetchAll();
    
    // Count pending records (completed appointments without a medical record)
    $stmtPendingRec = $db->prepare("
        SELECT COUNT(a.id) 
        FROM appointments a 
        LEFT JOIN medical_records m ON a.id = m.appointment_id 
        WHERE a.veterinarian_id = :vet_id 
          AND a.status_id = 2 
          AND m.id IS NULL
    ");
    $stmtPendingRec->execute([':vet_id' => $vetId]);
    $pendingRecordsCount = (int)$stmtPendingRec->fetchColumn();
    
    echo json_encode([
        'success' => true,
        'today_appointments' => $todayAppts,
        'assigned_emergencies' => $emergencies,
        'pending_records_count' => $pendingRecordsCount
    ]);
}

/**
 * Pet Owner Dashboard Stats.
 */
function handleOwnerDashboard() {
    global $currentUser;
    $db = getDBConnection();
    
    // Upcoming appointments
    $stmtAppt = $db->prepare("
        SELECT a.*, p.name as pet_name, u_vet.first_name as vet_first_name, u_vet.last_name as vet_last_name 
        FROM appointments a 
        JOIN pets p ON a.pet_id = p.id 
        JOIN veterinarians v ON a.veterinarian_id = v.id 
        JOIN users u_vet ON v.user_id = u_vet.id 
        WHERE p.owner_id = :owner_id 
          AND a.appointment_date >= CURDATE()
          AND a.status_id = 1
        ORDER BY a.appointment_date ASC, a.appointment_time ASC LIMIT 3
    ");
    $stmtAppt->execute([':owner_id' => $currentUser['uid']]);
    $upcomingAppts = $stmtAppt->fetchAll();
    
    // Upcoming/recent vaccinations due
    $stmtVac = $db->prepare("
        SELECT vac.*, p.name as pet_name 
        FROM vaccinations vac 
        JOIN pets p ON vac.pet_id = p.id 
        WHERE p.owner_id = :owner_id 
          AND vac.next_due_date >= CURDATE() 
        ORDER BY vac.next_due_date ASC LIMIT 3
    ");
    $stmtVac->execute([':owner_id' => $currentUser['uid']]);
    $vaccinations = $stmtVac->fetchAll();
    
    // Recent emergency alerts
    $stmtEmerg = $db->prepare("
        SELECT * FROM emergency_alerts 
        WHERE pet_owner_id = :owner_id 
        ORDER BY created_at DESC LIMIT 3
    ");
    $stmtEmerg->execute([':owner_id' => $currentUser['uid']]);
    $emergencies = $stmtEmerg->fetchAll();
    
    echo json_encode([
        'success' => true,
        'upcoming_appointments' => $upcomingAppts,
        'vaccination_reminders' => $vaccinations,
        'recent_emergencies' => $emergencies
    ]);
}

/**
 * Get all blogs (published only, except if request is from Admin).
 */
function handleGetBlogs() {
    $db = getDBConnection();
    
    // Load author details too
    $sql = "SELECT b.id, b.title, b.slug, b.summary, b.content, b.image_path, b.created_at, 
                   CONCAT(u.first_name, ' ', u.last_name) as author_name 
            FROM blogs b 
            JOIN users u ON b.author_id = u.id 
            WHERE b.status = 'published' 
            ORDER BY b.created_at DESC";
            
    $stmt = $db->query($sql);
    $blogs = $stmt->fetchAll();
    
    echo json_encode(['success' => true, 'blogs' => $blogs]);
}

/**
 * Get all reviews (approved reviews for public, all for Admin).
 */
function handleGetReviews() {
    global $currentUser;
    $db = getDBConnection();
    
    $isAdmin = $currentUser && $currentUser['role'] === 'Admin';
    
    if ($isAdmin) {
        $sql = "SELECT r.*, CONCAT(u.first_name, ' ', u.last_name) as reviewer_name 
                FROM reviews r 
                JOIN users u ON r.user_id = u.id 
                ORDER BY r.created_at DESC";
    } else {
        $sql = "SELECT r.*, CONCAT(u.first_name, ' ', u.last_name) as reviewer_name 
                FROM reviews r 
                JOIN users u ON r.user_id = u.id 
                WHERE r.status = 'approved' 
                ORDER BY r.created_at DESC";
    }
    
    $stmt = $db->query($sql);
    $reviews = $stmt->fetchAll();
    
    echo json_encode(['success' => true, 'reviews' => $reviews]);
}

/**
 * Pet owner submits a testimonial/review (starts as pending).
 */
function handleCreateReview($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $rating = (int)($data['rating'] ?? 5);
    $comment = trim($data['comment'] ?? '');
    
    if ($rating < 1 || $rating > 5 || empty($comment)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Rating (1-5) and comment are required']);
        return;
    }
    
    try {
        $stmt = $db->prepare("INSERT INTO reviews (user_id, rating, comment, status) VALUES (:user_id, :rating, :comment, 'pending')");
        $stmt->execute([
            ':user_id' => $currentUser['uid'],
            ':rating' => $rating,
            ':comment' => $comment
        ]);
        
        logAuditEvent($currentUser['uid'], $currentUser['role'], "Submitted testimonial review");
        
        echo json_encode(['success' => true, 'message' => 'Thank you for your feedback! Your review is submitted for approval.']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to submit review: ' . $e->getMessage()]);
    }
}

/**
 * Get user notification settings.
 */
function handleGetNotificationSettings() {
    global $currentUser;
    $db = getDBConnection();
    
    $stmt = $db->prepare("SELECT email_appointments, email_vaccinations, email_emergencies FROM notification_settings WHERE user_id = :uid");
    $stmt->execute([':uid' => $currentUser['uid']]);
    $settings = $stmt->fetch();
    
    if (!$settings) {
        // Create settings if not present
        $db->prepare("INSERT IGNORE INTO notification_settings (user_id) VALUES (:uid)")->execute([':uid' => $currentUser['uid']]);
        $settings = ['email_appointments' => 1, 'email_vaccinations' => 1, 'email_emergencies' => 1];
    }
    
    echo json_encode(['success' => true, 'settings' => [
        'email_appointments' => (bool)$settings['email_appointments'],
        'email_vaccinations' => (bool)$settings['email_vaccinations'],
        'email_emergencies' => (bool)$settings['email_emergencies']
    ]]);
}

/**
 * Update user notification preferences.
 */
function handleUpdateNotificationSettings($data) {
    global $currentUser;
    $db = getDBConnection();
    
    $appt = isset($data['email_appointments']) ? (bool)$data['email_appointments'] : true;
    $vacc = isset($data['email_vaccinations']) ? (bool)$data['email_vaccinations'] : true;
    $emerg = isset($data['email_emergencies']) ? (bool)$data['email_emergencies'] : true;
    
    $stmt = $db->prepare("
        INSERT INTO notification_settings (user_id, email_appointments, email_vaccinations, email_emergencies) 
        VALUES (:uid, :appt, :vacc, :emerg)
        ON DUPLICATE KEY UPDATE 
            email_appointments = :appt, 
            email_vaccinations = :vacc, 
            email_emergencies = :emerg
    ");
    
    $stmt->execute([
        ':uid' => $currentUser['uid'],
        ':appt' => $appt ? 1 : 0,
        ':vacc' => $vacc ? 1 : 0,
        ':emerg' => $emerg ? 1 : 0
    ]);
    
    logAuditEvent($currentUser['uid'], $currentUser['role'], "Updated notification settings preferences");
    
    echo json_encode(['success' => true, 'message' => 'Notification preferences updated successfully']);
}
