<?php

/**
 * Authentication helper with Bearer token support for REST API.
 * Tokens are stored in auth_tokens table with expiration.
 */
class Auth
{
    private static ?array $currentUser = null;

    /**
     * Authenticate from Bearer token in Authorization header.
     * Called once per request in the front controller.
     */
    public static function initFromToken(): void
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';

        if (!str_starts_with($header, 'Bearer ')) {
            return;
        }

        $token = substr($header, 7);
        $stmt = Database::query(
            "SELECT at.user_id, at.expires_at FROM auth_tokens at WHERE at.token = :token",
            ['token' => $token]
        );
        $row = $stmt->fetch();

        if (!$row || strtotime($row['expires_at']) < time()) {
            return;
        }

        self::$currentUser = User::findById((int) $row['user_id']);
    }

    /**
     * Generate a new auth token for a user.
     */
    public static function generateToken(int $userId): string
    {
        $token = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', time() + 86400 * 7); // 7 days

        Database::query(
            "INSERT INTO auth_tokens (user_id, token, expires_at) VALUES (:user_id, :token, :expires_at)",
            ['user_id' => $userId, 'token' => $token, 'expires_at' => $expiresAt]
        );

        return $token;
    }

    /**
     * Revoke a token (logout).
     */
    public static function revokeToken(): void
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        if (str_starts_with($header, 'Bearer ')) {
            $token = substr($header, 7);
            Database::query("DELETE FROM auth_tokens WHERE token = :token", ['token' => $token]);
        }
        self::$currentUser = null;
    }

    /**
     * Attempt login and return token + user data, or null on failure.
     */
    public static function attempt(string $email, string $password): ?array
    {
        $user = User::findByEmail($email);

        if (!$user || !password_verify($password, $user['password_hash'])) {
            return null;
        }

        $token = self::generateToken($user['id']);
        unset($user['password_hash']);

        return ['token' => $token, 'user' => $user];
    }

    public static function check(): bool
    {
        return self::$currentUser !== null;
    }

    public static function user(): ?array
    {
        return self::$currentUser;
    }

    public static function userId(): ?int
    {
        return self::$currentUser ? (int) self::$currentUser['id'] : null;
    }

    public static function isAdmin(): bool
    {
        return self::check() && (int) self::$currentUser['role_id'] === 1;
    }

    public static function hasPermission(string $permissionName): bool
    {
        if (!self::check()) {
            return false;
        }

        $stmt = Database::query(
            "SELECT COUNT(*) as cnt FROM role_permissions rp
             JOIN permissions p ON p.id = rp.permission_id
             WHERE rp.role_id = :role_id AND p.name = :perm",
            ['role_id' => self::$currentUser['role_id'], 'perm' => $permissionName]
        );

        return $stmt->fetch()['cnt'] > 0;
    }

    /**
     * Require authentication. Sends 401 JSON and exits if not authenticated.
     */
    public static function requireLogin(): void
    {
        if (!self::check()) {
            http_response_code(401);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Authentification requise']);
            exit;
        }
    }

    /**
     * Require a specific permission. Sends 403 JSON and exits if denied.
     */
    public static function requirePermission(string $permission): void
    {
        self::requireLogin();
        if (!self::hasPermission($permission)) {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Permission insuffisante']);
            exit;
        }
    }
}
