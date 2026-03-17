<?php

/**
 * GED ENOF - API Front Controller
 *
 * All HTTP requests are routed through this entry point.
 * Serves a REST JSON API for the React frontend.
 */

declare(strict_types=1);

// Load environment variables from .env
$envFile = dirname(__DIR__) . '/.env';
if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (!str_starts_with(trim($line), '#') && str_contains($line, '=')) {
            putenv(trim($line));
        }
    }
}

// CORS headers — allow React dev server (port 3000)
header('Access-Control-Allow-Origin: http://localhost:3000');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Autoload
require_once dirname(__DIR__) . '/app/helpers/Database.php';
require_once dirname(__DIR__) . '/app/helpers/Router.php';
require_once dirname(__DIR__) . '/app/helpers/Auth.php';
require_once dirname(__DIR__) . '/app/models/User.php';
require_once dirname(__DIR__) . '/app/models/Document.php';
require_once dirname(__DIR__) . '/app/models/DocumentVersion.php';
require_once dirname(__DIR__) . '/app/models/Folder.php';
require_once dirname(__DIR__) . '/app/models/Category.php';
require_once dirname(__DIR__) . '/app/models/ActivityLog.php';
require_once dirname(__DIR__) . '/app/models/Favorite.php';
require_once dirname(__DIR__) . '/app/models/Notification.php';
require_once dirname(__DIR__) . '/app/controllers/AuthController.php';
require_once dirname(__DIR__) . '/app/controllers/DocumentController.php';
require_once dirname(__DIR__) . '/app/controllers/FolderController.php';
require_once dirname(__DIR__) . '/app/controllers/AdminController.php';
require_once dirname(__DIR__) . '/app/controllers/NotificationController.php';

// Authenticate from Bearer token
Auth::initFromToken();

// Initialize router
$router = new Router();

// --- Auth API ---
$router->addRoute('POST', 'api/auth/login', [AuthController::class, 'login']);
$router->addRoute('POST', 'api/auth/register', [AuthController::class, 'register']);
$router->addRoute('POST', 'api/auth/logout', [AuthController::class, 'logout']);
$router->addRoute('GET', 'api/auth/me', [AuthController::class, 'me']);

// --- Documents API ---
$router->addRoute('GET', 'api/documents', [DocumentController::class, 'index']);
$router->addRoute('GET', 'api/documents/search', [DocumentController::class, 'search']);
$router->addRoute('GET', 'api/documents/categories', [DocumentController::class, 'categories']);
$router->addRoute('GET', 'api/documents/favorites', [DocumentController::class, 'favorites']);
$router->addRoute('GET', 'api/documents/trash', [DocumentController::class, 'trash']);
$router->addRoute('POST', 'api/documents', [DocumentController::class, 'upload']);
$router->addRoute('GET', 'api/documents/{id}', [DocumentController::class, 'show']);
$router->addRoute('PUT', 'api/documents/{id}', [DocumentController::class, 'update']);
$router->addRoute('DELETE', 'api/documents/{id}', [DocumentController::class, 'delete']);
$router->addRoute('POST', 'api/documents/{id}/favorite', [DocumentController::class, 'toggleFavorite']);
$router->addRoute('POST', 'api/documents/{id}/restore', [DocumentController::class, 'restore']);
$router->addRoute('DELETE', 'api/documents/{id}/permanent', [DocumentController::class, 'permanentDelete']);
$router->addRoute('GET', 'api/documents/{id}/versions', [DocumentController::class, 'versions']);
$router->addRoute('POST', 'api/documents/{id}/versions', [DocumentController::class, 'addVersion']);
$router->addRoute('GET', 'api/documents/{id}/download', [DocumentController::class, 'download']);
$router->addRoute('PUT', 'api/documents/{id}/move', [DocumentController::class, 'move']);

// --- Folders API ---
$router->addRoute('GET', 'api/folders', [FolderController::class, 'index']);
$router->addRoute('GET', 'api/folders/all', [FolderController::class, 'all']);
$router->addRoute('POST', 'api/folders', [FolderController::class, 'create']);
$router->addRoute('GET', 'api/folders/{id}', [FolderController::class, 'show']);
$router->addRoute('PUT', 'api/folders/{id}', [FolderController::class, 'update']);
$router->addRoute('DELETE', 'api/folders/{id}', [FolderController::class, 'delete']);

// --- Categories API (admin CRUD) ---
$router->addRoute('GET', 'api/categories', [AdminController::class, 'categories']);
$router->addRoute('POST', 'api/categories', [AdminController::class, 'createCategory']);
$router->addRoute('PUT', 'api/categories/{id}', [AdminController::class, 'updateCategory']);
$router->addRoute('DELETE', 'api/categories/{id}', [AdminController::class, 'deleteCategory']);

// --- Notifications API ---
$router->addRoute('GET', 'api/notifications', [NotificationController::class, 'index']);
$router->addRoute('POST', 'api/notifications/read-all', [NotificationController::class, 'markAllRead']);
$router->addRoute('POST', 'api/notifications/{id}/read', [NotificationController::class, 'markRead']);

// --- Profile API ---
$router->addRoute('GET', 'api/profile', [AuthController::class, 'profile']);
$router->addRoute('PUT', 'api/profile', [AuthController::class, 'updateProfile']);
$router->addRoute('PUT', 'api/profile/password', [AuthController::class, 'changePassword']);

// --- Admin API ---
$router->addRoute('GET', 'api/admin/stats', [AdminController::class, 'stats']);
$router->addRoute('GET', 'api/admin/users', [AdminController::class, 'users']);
$router->addRoute('POST', 'api/admin/users', [AdminController::class, 'createUser']);
$router->addRoute('PUT', 'api/admin/users/{id}', [AdminController::class, 'editUser']);
$router->addRoute('DELETE', 'api/admin/users/{id}', [AdminController::class, 'deleteUser']);
$router->addRoute('GET', 'api/admin/logs', [AdminController::class, 'logs']);
$router->addRoute('GET', 'api/admin/export/documents', [AdminController::class, 'exportDocuments']);
$router->addRoute('GET', 'api/admin/export/logs', [AdminController::class, 'exportLogs']);

// Dispatch
$uri = $_GET['url'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];
$router->dispatch($uri, $method);
