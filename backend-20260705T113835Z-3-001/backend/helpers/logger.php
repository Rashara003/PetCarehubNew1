<?php
// backend/helpers/logger.php

require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

/**
 * Log an event to the audit log.
 */
function logAuditEvent($userId, $role, $action, $previousValues = null, $updatedValues = null) {
    try {
        $db = getDBConnection();
        $ip = getClientIP();
        
        $prevJson = $previousValues ? json_encode($previousValues) : null;
        $updatedJson = $updatedValues ? json_encode($updatedValues) : null;
        
        $sql = "INSERT INTO audit_logs (user_id, role, action, ip_address, previous_values, updated_values) 
                VALUES (:user_id, :role, :action, :ip_address, :previous_values, :updated_values)";
                
        $stmt = $db->prepare($sql);
        $stmt->execute([
            ':user_id' => $userId,
            ':role' => $role,
            ':action' => $action,
            ':ip_address' => $ip,
            ':previous_values' => $prevJson,
            ':updated_values' => $updatedJson
        ]);
        return true;
    } catch (PDOException $e) {
        // Log locally if DB insert fails to prevent breaking API execution
        error_log("Audit logging failed: " . $e->getMessage());
        return false;
    }
}
