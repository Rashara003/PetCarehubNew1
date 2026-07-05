<?php
// backend/tests/verify.php

require_once __DIR__ . '/../helpers/auth.php';
require_once __DIR__ . '/../helpers/mailer.php';

function runTest($name, $fn) {
    echo "Running test: $name... ";
    try {
        $result = $fn();
        if ($result === true) {
            echo "\033[32mPASSED\033[0m\n";
        } else {
            echo "\033[31mFAILED\033[0m ($result)\n";
        }
    } catch (Exception $e) {
        echo "\033[31mERROR\033[0m (" . $e->getMessage() . ")\n";
    }
}

// 1. Test JWT Generation & Decoding
runTest("JWT Encode and Decode", function() {
    $mockUser = [
        'id' => 42,
        'email' => 'test@verify.com',
        'role_name' => 'Pet Owner',
        'role_id' => 3,
        'first_name' => 'Verification',
        'last_name' => 'Agent'
    ];
    
    $token = generateJWT($mockUser);
    if (empty($token) || count(explode('.', $token)) !== 3) {
        return "JWT format invalid";
    }
    
    $decoded = decodeJWT($token);
    if (!$decoded) {
        return "JWT failed to decode";
    }
    
    if ($decoded['uid'] !== 42 || $decoded['email'] !== 'test@verify.com' || $decoded['role'] !== 'Pet Owner') {
        return "JWT decoded claims do not match";
    }
    
    return true;
});

// 2. Test Password Complexity Validation
runTest("Password Strength Validation (Weak)", function() {
    $weak1 = validatePasswordStrength("simple");
    if ($weak1 === true) return "Allowed simple password";
    
    $weak2 = validatePasswordStrength("Nocaps123!");
    // Wait, Nocaps123! has uppercase, lowercase, number, special, and is 9 chars. This is strong!
    // Let's test a real weak password: "NoSpecial123"
    $weak2 = validatePasswordStrength("NoSpecial123");
    if ($weak2 === true) return "Allowed password without special character";
    
    return true;
});

runTest("Password Strength Validation (Strong)", function() {
    $strong = validatePasswordStrength("Strong@1234");
    if ($strong !== true) {
        return "Failed strong password: " . $strong;
    }
    return true;
});

// 3. Test Inactivity Expiry calculations
runTest("JWT Expiry Token validation", function() {
    // Modify expiry to past
    $header = base64UrlEncode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64UrlEncode(json_encode(['iat' => time() - 3600, 'exp' => time() - 10, 'uid' => 1]));
    $sig = base64UrlEncode(hash_hmac('sha256', "$header.$payload", JWT_SECRET, true));
    $expiredToken = "$header.$payload.$sig";
    
    $decoded = decodeJWT($expiredToken);
    if ($decoded !== false) {
        return "Expired token decoded as valid";
    }
    return true;
});

// 4. Test Local Mailer Fallback Logging
runTest("Local Mailer Logging Fallback", function() {
    $to = "test@verify.com";
    $subject = "Automated Verification Test";
    $body = "<h2>Verification Successful</h2><p>This is a local logging fallback test.</p>";
    
    $result = sendEmail($to, $subject, $body);
    if (!$result) {
        return "Failed to log email locally";
    }
    
    // Check if file exists
    $logFile = __DIR__ . '/../logs/mail.log';
    if (!file_exists($logFile)) {
        return "Mail log file does not exist";
    }
    
    $content = file_get_contents($logFile);
    if (strpos($content, "SUBJECT: $subject") === false) {
        return "Logged email content mismatch";
    }
    
    return true;
});

echo "Verification tests complete.\n";
