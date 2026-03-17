<?php

/**
 * Router script for PHP built-in development server.
 * Usage: php -S localhost:8080 router.php
 *
 * This replaces .htaccess rewrite rules which only work with Apache.
 */

$uri = $_SERVER['REQUEST_URI'];
$path = parse_url($uri, PHP_URL_PATH);

// Serve static files (CSS, JS, images) directly
if ($path !== '/' && file_exists(__DIR__ . '/public' . $path)) {
    return false;
}

// Route everything else through the front controller
$_GET['url'] = ltrim($path, '/');
require __DIR__ . '/public/index.php';
