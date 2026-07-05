<?php
// backend/index.php

// 1. CORS Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

// Handle OPTIONS preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// 2. Load Helpers and Configs
require_once __DIR__ . '/config/db.php';
require_once __DIR__ . '/helpers/auth.php';
require_once __DIR__ . '/helpers/logger.php';
require_once __DIR__ . '/helpers/mailer.php';

// 3. Parse Request Method and URI
$method = $_SERVER['REQUEST_METHOD'];
$requestUri = $_SERVER['REQUEST_URI'];

// Clean query string out of URI
$uriPath = parse_url($requestUri, PHP_URL_PATH);
// Normalize relative path if running in a subdirectory (e.g. /Pet-Care-Hub/backend/index.php -> /api/...)
// We can check if '/api/' is in the path and trim everything before it
$pos = strpos($uriPath, '/api/');
if ($pos !== false) {
    $uri = substr($uriPath, $pos);
} else {
    $uri = $uriPath;
}

// Remove trailing slash
$uri = rtrim($uri, '/');

// 4. Authenticate Request (Read Bearer Token)
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
$currentUser = null;

if (!empty($authHeader) && preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $decoded = decodeJWT($matches[1]);
    if ($decoded) {
        $currentUser = $decoded;
    }
}

// Helper to get request input body (JSON)
function getJsonInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?: [];
}

// Helper to enforce roles (RBAC)
function enforceRole($allowedRoles) {
    global $currentUser;
    if (!$currentUser) {
        http_response_code(419); // Use 419 or 401 for Auth/Session timeout
        echo json_encode(['success' => false, 'message' => 'Unauthorized: Token missing or expired']);
        exit;
    }
    if (!in_array($currentUser['role'], $allowedRoles)) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Forbidden: You do not have permission to access this resource']);
        exit;
    }
}

// Helper to enforce authentication
function enforceAuth() {
    global $currentUser;
    if (!$currentUser) {
        http_response_code(419);
        echo json_encode(['success' => false, 'message' => 'Session expired or unauthorized']);
        exit;
    }
}

// 5. API Routing Map
try {
    // Auth Endpoints
    if ($uri === '/api/auth/register' && $method === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        handleRegister(getJsonInput());
    } 
    elseif ($uri === '/api/auth/login' && $method === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        handleLogin(getJsonInput());
    } 
    elseif ($uri === '/api/auth/forgot-password' && $method === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        handleForgotPassword(getJsonInput());
    } 
    elseif ($uri === '/api/auth/reset-password' && $method === 'POST') {
        require_once __DIR__ . '/controllers/AuthController.php';
        handleResetPassword(getJsonInput());
    }
    elseif ($uri === '/api/auth/profile' && $method === 'GET') {
        enforceAuth();
        echo json_encode(['success' => true, 'user' => $currentUser]);
    }
    
    // Pets Endpoints
    elseif ($uri === '/api/pets' && $method === 'GET') {
        enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
        require_once __DIR__ . '/controllers/PetController.php';
        handleGetPets();
    }
    elseif ($uri === '/api/pets' && $method === 'POST') {
        enforceRole(['Pet Owner', 'Admin']);
        require_once __DIR__ . '/controllers/PetController.php';
        handleCreatePet();
    }
    elseif (preg_match('/^\/api\/pets\/([a-zA-Z0-9\-]+)$/', $uri, $matches)) {
        $petId = $matches[1];
        require_once __DIR__ . '/controllers/PetController.php';
        if ($method === 'GET') {
            enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
            handleGetPet($petId);
        } elseif ($method === 'PUT') {
            enforceRole(['Pet Owner', 'Admin']);
            handleUpdatePet($petId);
        } elseif ($method === 'DELETE') {
            enforceRole(['Pet Owner', 'Admin']);
            handleDeactivatePet($petId);
        } else {
            throw new Exception("Method not allowed", 405);
        }
    }
    
    // Appointments Endpoints
    elseif ($uri === '/api/appointments' && $method === 'GET') {
        enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
        require_once __DIR__ . '/controllers/AppointmentController.php';
        handleGetAppointments();
    }
    elseif ($uri === '/api/appointments' && $method === 'POST') {
        enforceRole(['Pet Owner', 'Admin']);
        require_once __DIR__ . '/controllers/AppointmentController.php';
        handleCreateAppointment(getJsonInput());
    }
    elseif ($uri === '/api/appointments/availability' && $method === 'GET') {
        require_once __DIR__ . '/controllers/AppointmentController.php';
        handleGetAvailability();
    }
    elseif (preg_match('/^\/api\/appointments\/(\d+)$/', $uri, $matches)) {
        $apptId = (int)$matches[1];
        require_once __DIR__ . '/controllers/AppointmentController.php';
        if ($method === 'PUT') {
            enforceRole(['Pet Owner', 'Admin']);
            handleUpdateAppointment($apptId, getJsonInput());
        } elseif ($method === 'DELETE') {
            enforceRole(['Pet Owner', 'Admin']);
            handleCancelAppointment($apptId);
        } else {
            throw new Exception("Method not allowed", 405);
        }
    }
    
    // Emergency Endpoints
    elseif ($uri === '/api/emergencies' && $method === 'GET') {
        enforceRole(['Admin', 'Veterinarian']);
        require_once __DIR__ . '/controllers/EmergencyController.php';
        handleGetEmergencies();
    }
    elseif ($uri === '/api/emergencies' && $method === 'POST') {
        enforceRole(['Pet Owner', 'Admin']);
        require_once __DIR__ . '/controllers/EmergencyController.php';
        handleCreateEmergency();
    }
    elseif (preg_match('/^\/api\/emergencies\/(\d+)$/', $uri, $matches)) {
        $alertId = (int)$matches[1];
        enforceRole(['Admin', 'Veterinarian', 'Pet Owner']);
        require_once __DIR__ . '/controllers/EmergencyController.php';
        if ($method === 'GET') {
            handleGetEmergency($alertId);
        } elseif ($method === 'PUT') {
            handleUpdateEmergency($alertId, getJsonInput());
        } else {
            throw new Exception("Method not allowed", 405);
        }
    }
    
    // Medical Records & Vaccinations
    elseif ($uri === '/api/records' && $method === 'GET') {
        enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
        require_once __DIR__ . '/controllers/RecordController.php';
        handleGetRecords();
    }
    elseif ($uri === '/api/records' && $method === 'POST') {
        enforceRole(['Veterinarian']);
        require_once __DIR__ . '/controllers/RecordController.php';
        handleCreateRecord(getJsonInput());
    }
    elseif (preg_match('/^\/api\/records\/(\d+)$/', $uri, $matches)) {
        $recordId = (int)$matches[1];
        require_once __DIR__ . '/controllers/RecordController.php';
        if ($method === 'GET') {
            enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
            handleGetRecord($recordId);
        } elseif ($method === 'PUT') {
            enforceRole(['Veterinarian']);
            handleUpdateRecord($recordId, getJsonInput());
        } else {
            throw new Exception("Method not allowed", 405);
        }
    }
    elseif ($uri === '/api/vaccinations' && $method === 'GET') {
        enforceRole(['Pet Owner', 'Veterinarian', 'Admin']);
        require_once __DIR__ . '/controllers/RecordController.php';
        handleGetVaccinations();
    }
    elseif ($uri === '/api/vaccinations' && $method === 'POST') {
        enforceRole(['Veterinarian']);
        require_once __DIR__ . '/controllers/RecordController.php';
        handleCreateVaccination(getJsonInput());
    }
    
    // Doctor Schedules
    elseif ($uri === '/api/schedules' && $method === 'GET') {
        require_once __DIR__ . '/controllers/ScheduleController.php';
        handleGetSchedules();
    }
    elseif ($uri === '/api/schedules' && $method === 'POST') {
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/ScheduleController.php';
        handleConfigureSchedule(getJsonInput());
    }
    elseif ($uri === '/api/schedules/block' && $method === 'POST') {
        enforceRole(['Admin', 'Veterinarian']);
        require_once __DIR__ . '/controllers/ScheduleController.php';
        handleBlockDate(getJsonInput());
    }
    
    // Blog & Review Public Endpoints
    elseif ($uri === '/api/blogs' && $method === 'GET') {
        require_once __DIR__ . '/controllers/AdminController.php';
        handleGetBlogs();
    }
    elseif ($uri === '/api/reviews' && $method === 'GET') {
        require_once __DIR__ . '/controllers/AdminController.php';
        handleGetReviews();
    }
    elseif ($uri === '/api/reviews' && $method === 'POST') {
        enforceRole(['Pet Owner']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleCreateReview(getJsonInput());
    }
    
    // Admin Management & Logging
    elseif ($uri === '/api/admin/users' && $method === 'GET') {
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleGetUsers();
    }
    elseif ($uri === '/api/admin/users' && $method === 'POST') {
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleCreateUser(getJsonInput());
    }
    elseif (preg_match('/^\/api\/admin\/users\/(\d+)$/', $uri, $matches)) {
        $targetUserId = (int)$matches[1];
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/AdminController.php';
        if ($method === 'PUT') {
            handleUpdateUserStatus($targetUserId, getJsonInput());
        } else {
            throw new Exception("Method not allowed", 405);
        }
    }
    elseif ($uri === '/api/admin/logs' && $method === 'GET') {
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleGetAuditLogs();
    }
    
    // Dashboards
    elseif ($uri === '/api/dashboards/admin' && $method === 'GET') {
        enforceRole(['Admin']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleAdminDashboard();
    }
    elseif ($uri === '/api/dashboards/veterinarian' && $method === 'GET') {
        enforceRole(['Veterinarian']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleVetDashboard();
    }
    elseif ($uri === '/api/dashboards/owner' && $method === 'GET') {
        enforceRole(['Pet Owner']);
        require_once __DIR__ . '/controllers/AdminController.php';
        handleOwnerDashboard();
    }
    
    // Symptom Triage Tool
    elseif ($uri === '/api/symptoms/check' && $method === 'POST') {
        require_once __DIR__ . '/controllers/PetController.php';
        handleSymptomCheck(getJsonInput());
    }
    
    // User Settings - Notifications
    elseif ($uri === '/api/settings/notifications' && $method === 'GET') {
        enforceAuth();
        require_once __DIR__ . '/controllers/AdminController.php';
        handleGetNotificationSettings();
    }
    elseif ($uri === '/api/settings/notifications' && $method === 'PUT') {
        enforceAuth();
        require_once __DIR__ . '/controllers/AdminController.php';
        handleUpdateNotificationSettings(getJsonInput());
    }
    
    // 404 Route Not Found
    else {
        throw new Exception("Route $method $uri not found", 404);
    }
    
} catch (Exception $e) {
    $code = $e->getCode();
    if ($code < 100 || $code > 599) {
        $code = 500;
    }
    http_response_code($code);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
