<?php
// backend/helpers/mailer.php

require_once __DIR__ . '/../config/mail.php';

/**
 * Send an email using SMTP or a local log fallback.
 */
function sendEmail($to, $subject, $htmlBody) {
    // Ensure logs folder exists if local logging is enabled
    if (MAIL_LOCAL_LOG || empty(SMTP_USER) || empty(SMTP_PASS)) {
        return logEmailLocally($to, $subject, $htmlBody);
    }
    
    return sendSMTPEmail($to, $subject, $htmlBody);
}

/**
 * Log email locally to a text file for development/testing.
 */
function logEmailLocally($to, $subject, $htmlBody) {
    $logDir = __DIR__ . '/../logs';
    if (!is_dir($logDir)) {
        mkdir($logDir, 0777, true);
    }
    
    $logFile = $logDir . '/mail.log';
    $timestamp = date('Y-m-d H:i:s');
    $logContent = "==================================================\n";
    $logContent .= "TIMESTAMP: $timestamp\n";
    $logContent .= "TO: $to\n";
    $logContent .= "FROM: " . SMTP_FROM_NAME . " <" . SMTP_FROM_EMAIL . ">\n";
    $logContent .= "SUBJECT: $subject\n";
    $logContent .= "--------------------------------------------------\n";
    $logContent .= $htmlBody . "\n";
    $logContent .= "==================================================\n\n";
    
    return file_put_contents($logFile, $logContent, FILE_APPEND) !== false;
}

/**
 * Send email using Gmail/standard SMTP server.
 */
function sendSMTPEmail($to, $subject, $htmlBody) {
    $host = SMTP_HOST;
    $port = SMTP_PORT;
    $user = SMTP_USER;
    $pass = SMTP_PASS;
    $fromEmail = SMTP_FROM_EMAIL;
    $fromName = SMTP_FROM_NAME;
    
    // Connect to server
    $socketContext = stream_context_create();
    $remoteSocket = ($port == 465) ? "ssl://$host:$port" : "tcp://$host:$port";
    
    $socket = stream_socket_client($remoteSocket, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $socketContext);
    if (!$socket) {
        error_log("SMTP Connection failed: $errstr ($errno)");
        return logEmailLocally($to, "$subject (SMTP FAILED: $errstr)", $htmlBody);
    }
    
    // Read welcome message
    getResponse($socket);
    
    // Send EHLO
    sendCmd($socket, "EHLO localhost");
    
    // If using TLS, start TLS
    if ($port == 587 && SMTP_SECURE === 'tls') {
        sendCmd($socket, "STARTTLS");
        if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
            error_log("SMTP STARTTLS Handshake failed");
            fclose($socket);
            return logEmailLocally($to, "$subject (SMTP TLS HANDSHAKE FAILED)", $htmlBody);
        }
        // Resend EHLO after securing connection
        sendCmd($socket, "EHLO localhost");
    }
    
    // Authenticate
    sendCmd($socket, "AUTH LOGIN");
    sendCmd($socket, base64_encode($user));
    sendCmd($socket, base64_encode($pass));
    
    // Mail transactions
    sendCmd($socket, "MAIL FROM: <$fromEmail>");
    sendCmd($socket, "RCPT TO: <$to>");
    sendCmd($socket, "DATA");
    
    // Construct MIME headers and body
    $headers = [
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=UTF-8",
        "From: =?UTF-8?B?" . base64_encode($fromName) . "?= <$fromEmail>",
        "To: <$to>",
        "Subject: =?UTF-8?B?" . base64_encode($subject) . "?=",
        "Date: " . date('r'),
        "Message-ID: <" . uniqid('', true) . "@" . ($host) . ">"
    ];
    
    $message = implode("\r\n", $headers) . "\r\n\r\n" . $htmlBody . "\r\n.\r\n";
    
    // Send message body
    fwrite($socket, $message);
    $response = getResponse($socket);
    
    // Quit connection
    sendCmd($socket, "QUIT");
    fclose($socket);
    
    return strpos($response, '250') === 0 || strpos($response, '221') === 0 || strpos($response, '235') === 0;
}

function sendCmd($socket, $cmd) {
    fwrite($socket, $cmd . "\r\n");
    return getResponse($socket);
}

function getResponse($socket) {
    $response = "";
    while (($line = fgets($socket, 512)) !== false) {
        $response .= $line;
        if (substr($line, 3, 1) === " ") {
            break;
        }
    }
    return $response;
}
