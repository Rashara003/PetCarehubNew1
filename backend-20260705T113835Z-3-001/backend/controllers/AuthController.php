<?php
// backend/controllers/AuthController.php

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/logger.php';
require_once __DIR__ . '/../helpers/mailer.php';

/**
 * Handle user registration.
 */
function handleRegister($data) {
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $firstName = trim($data['first_name'] ?? '');
    $lastName = trim($data['last_name'] ?? '');
    $phone = trim($data['phone'] ?? '');
    
    if (empty($email) || empty($password) || empty($firstName) || empty($lastName) || empty($phone)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'All fields are required']);
        return;
    }
    
    // Check password strength
    $strengthCheck = validatePasswordStrength($password);
    if ($strengthCheck !== true) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $strengthCheck]);
        return;
    }
    
    $db = getDBConnection();
    
    // Check if email already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = :email");
    $stmt->execute([':email' => $email]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['success' => false, 'message' => 'Email is already registered']);
        return;
    }
    
    // Create transaction to register user & default settings
    try {
        $db->beginTransaction();
        
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        
        // Pet Owner role is 3
        $roleId = 3;
        
        $sql = "INSERT INTO users (role_id, email, password, first_name, last_name, phone, status) 
                VALUES (:role_id, :email, :password, :first_name, :last_name, :phone, 'active')";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':role_id' => $roleId,
            ':email' => $email,
            ':password' => $hashedPassword,
            ':first_name' => $firstName,
            ':last_name' => $lastName,
            ':phone' => $phone
        ]);
        
        $userId = $db->lastInsertId();
        
        // Insert default notification settings
        $sqlSettings = "INSERT INTO notification_settings (user_id, email_appointments, email_vaccinations, email_emergencies) 
                        VALUES (:user_id, TRUE, TRUE, TRUE)";
        $stmtSettings = $db->prepare($sqlSettings);
        $stmtSettings->execute([':user_id' => $userId]);
        
        $db->commit();
        
        // Audit log
        logAuditEvent($userId, 'Pet Owner', "User registration for email: $email");
        
        // Send welcoming email
        $welcomeSubject = "Welcome to Pet Care Hub!";
        $welcomeBody = "<h1>Welcome $firstName!</h1><p>Thank you for registering at Pet Care Hub. We look forward to helping you manage your pets health details seamlessly.</p>";
        sendEmail($email, $welcomeSubject, $welcomeBody);
        
        http_response_code(201);
        echo json_encode([
            'success' => true,
            'message' => 'Registration successful! You can now log in.'
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Registration failed: ' . $e->getMessage()]);
    }
}

/**
 * Handle user login with lockout logic and IP logging.
 */
function handleLogin($data) {
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email and password are required']);
        return;
    }
    
    $db = getDBConnection();
    
    // Fetch user and join role name
    $sql = "SELECT u.*, r.name as role_name 
            FROM users u 
            JOIN roles r ON u.role_id = r.id 
            WHERE u.email = :email";
    $stmt = $db->prepare($sql);
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();
    
    $ipAddress = getClientIP();
    
    if (!$user) {
        // Log failed attempt for unknown user
        logAuditEvent(null, 'Visitor', "Failed login attempt: Unknown email $email from IP $ipAddress");
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        return;
    }
    
    // Check account lockout status
    if ($user['status'] === 'locked') {
        if ($user['lock_expires_at'] && strtotime($user['lock_expires_at']) > time()) {
            $minutesLeft = ceil((strtotime($user['lock_expires_at']) - time()) / 60);
            http_response_code(403);
            echo json_encode([
                'success' => false, 
                'message' => "Account is temporarily locked due to multiple failed attempts. Try again in $minutesLeft minute(s)."
            ]);
            return;
        } else {
            // Lock expired, reset failed attempts
            $stmt = $db->prepare("UPDATE users SET status = 'active', failed_login_attempts = 0, lock_expires_at = NULL WHERE id = :id");
            $stmt->execute([':id' => $user['id']]);
            $user['status'] = 'active';
            $user['failed_login_attempts'] = 0;
        }
    }
    
    // Verify password
    if (password_verify($password, $user['password'])) {
        // Reset failed login attempts on success
        $stmt = $db->prepare("UPDATE users SET failed_login_attempts = 0, lock_expires_at = NULL, last_failed_login = NULL WHERE id = :id");
        $stmt->execute([':id' => $user['id']]);
        
        // Generate JWT token
        $token = generateJWT($user);
        
        // Log successful login
        logAuditEvent($user['id'], $user['role_name'], "User logged in successfully from IP $ipAddress");
        
        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role_name'],
                'first_name' => $user['first_name'],
                'last_name' => $user['last_name'],
                'phone' => $user['phone']
            ]
        ]);
    } else {
        // Increment failed attempts
        $newAttempts = $user['failed_login_attempts'] + 1;
        $lockExpiredStr = null;
        $status = 'active';
        
        if ($newAttempts >= 5) {
            $status = 'locked';
            // Lock account for 15 minutes
            $lockExpiredStr = date('Y-m-d H:i:s', time() + 900);
            $message = 'Account locked out for 15 minutes due to 5 consecutive failed login attempts.';
        } else {
            $message = 'Invalid email or password. Attempt ' . $newAttempts . ' of 5.';
        }
        
        $sql = "UPDATE users SET failed_login_attempts = :attempts, status = :status, 
                lock_expires_at = :lock_expires, last_failed_login = NOW() WHERE id = :id";
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':attempts' => $newAttempts,
            ':status' => $status,
            ':lock_expires' => $lockExpiredStr,
            ':id' => $user['id']
        ]);
        
        // Log failed attempt
        logAuditEvent($user['id'], $user['role_name'], "Failed login attempt ($newAttempts/5) from IP $ipAddress");
        
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => $message]);
    }
}

/**
 * Handle forgot password request.
 */
function handleForgotPassword($data) {
    $email = trim($data['email'] ?? '');
    
    if (empty($email)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email is required']);
        return;
    }
    
    $db = getDBConnection();
    
    // Check if email exists
    $stmt = $db->prepare("SELECT id, first_name FROM users WHERE email = :email");
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();
    
    if (!$user) {
        // Respond with success to prevent email enumeration attacks, but don't do anything
        echo json_encode([
            'success' => true,
            'message' => 'If this email is registered, a password reset link has been sent.'
        ]);
        return;
    }
    
    // Generate secure token
    $token = bin2hex(random_bytes(32));
    $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour expiry
    
    // Save or update token in password_resets
    $sql = "INSERT INTO password_resets (email, token, expires_at) 
            VALUES (:email, :token, :expires_at) 
            ON DUPLICATE KEY UPDATE token = :token, expires_at = :expires_at, created_at = CURRENT_TIMESTAMP";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        ':email' => $email,
        ':token' => $token,
        ':expires_at' => $expiresAt
    ]);
    
    // Send email
    // Point reset link to frontend url
    $resetLink = "http://localhost:5173/reset-password?token=$token&email=" . urlencode($email);
    $subject = "Password Reset Request - Pet Care Hub";
    $htmlBody = "<h1>Reset Your Password</h1>
                 <p>Hi " . htmlspecialchars($user['first_name']) . ",</p>
                 <p>We received a request to reset your password. Click the link below to set a new password. This link is valid for 1 hour.</p>
                 <p><a href='$resetLink' style='padding: 10px 20px; background-color: #0d9488; color: white; text-decoration: none; border-radius: 5px;'>Reset Password</a></p>
                 <p>If you didn't request this, you can ignore this email.</p>";
                 
    sendEmail($email, $subject, $htmlBody);
    
    logAuditEvent($user['id'], null, "Password reset link requested for email: $email");
    
    echo json_encode([
        'success' => true,
        'message' => 'If this email is registered, a password reset link has been sent.'
    ]);
}

/**
 * Handle password reset using token.
 */
function handleResetPassword($data) {
    $email = trim($data['email'] ?? '');
    $token = trim($data['token'] ?? '');
    $password = $data['password'] ?? '';
    
    if (empty($email) || empty($token) || empty($password)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Email, token, and new password are required']);
        return;
    }
    
    // Validate password strength
    $strengthCheck = validatePasswordStrength($password);
    if ($strengthCheck !== true) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => $strengthCheck]);
        return;
    }
    
    $db = getDBConnection();
    
    // Check reset token
    $sql = "SELECT * FROM password_resets WHERE email = :email AND token = :token";
    $stmt = $db->prepare($sql);
    $stmt->execute([
        ':email' => $email,
        ':token' => $token
    ]);
    $reset = $stmt->fetch();
    
    if (!$reset || strtotime($reset['expires_at']) < time()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid or expired password reset token']);
        return;
    }
    
    try {
        $db->beginTransaction();
        
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT);
        
        // Update user password and unlock account if locked
        $sqlUser = "UPDATE users SET password = :password, status = 'active', 
                    failed_login_attempts = 0, lock_expires_at = NULL WHERE email = :email";
        $stmtUser = $db->prepare($sqlUser);
        $stmtUser->execute([
            ':password' => $hashedPassword,
            ':email' => $email
        ]);
        
        // Get user details for logging
        $stmtGet = $db->prepare("SELECT id, role_id FROM users WHERE email = :email");
        $stmtGet->execute([':email' => $email]);
        $userObj = $stmtGet->fetch();
        
        // Delete token
        $sqlDelete = "DELETE FROM password_resets WHERE email = :email";
        $stmtDelete = $db->prepare($sqlDelete);
        $stmtDelete->execute([':email' => $email]);
        
        $db->commit();
        
        logAuditEvent($userObj['id'] ?? null, null, "Password reset successful for email: $email");
        
        echo json_encode([
            'success' => true,
            'message' => 'Your password has been reset successfully. You can now log in.'
        ]);
        
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Password reset failed: ' . $e->getMessage()]);
    }
}
