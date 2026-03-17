<?php

class Notification
{
    public static function create(int $userId, string $type, string $message, ?string $targetType = null, ?int $targetId = null): int
    {
        Database::query(
            "INSERT INTO notifications (user_id, type, message, target_type, target_id) VALUES (:uid, :type, :msg, :tt, :tid)",
            ['uid' => $userId, 'type' => $type, 'msg' => $message, 'tt' => $targetType, 'tid' => $targetId]
        );
        return Database::lastInsertId();
    }

    public static function notifyAll(string $type, string $message, ?string $targetType = null, ?int $targetId = null, ?int $excludeUserId = null): void
    {
        $sql = "SELECT id FROM users";
        $params = [];
        if ($excludeUserId) {
            $sql .= " WHERE id != :exclude";
            $params['exclude'] = $excludeUserId;
        }
        $users = Database::query($sql, $params)->fetchAll();
        foreach ($users as $user) {
            self::create($user['id'], $type, $message, $targetType, $targetId);
        }
    }

    /**
     * Notify only admin users.
     */
    public static function notifyAdmins(string $type, string $message, ?string $targetType = null, ?int $targetId = null, ?int $excludeUserId = null): void
    {
        $sql = "SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'admin'";
        $params = [];
        if ($excludeUserId) {
            $sql .= " AND u.id != :exclude";
            $params['exclude'] = $excludeUserId;
        }
        $admins = Database::query($sql, $params)->fetchAll();
        foreach ($admins as $admin) {
            self::create($admin['id'], $type, $message, $targetType, $targetId);
        }
    }

    public static function getForUser(int $userId, int $limit = 20): array
    {
        $stmt = Database::query(
            "SELECT * FROM notifications WHERE user_id = :uid ORDER BY created_at DESC LIMIT {$limit}",
            ['uid' => $userId]
        );
        return $stmt->fetchAll();
    }

    public static function unreadCount(int $userId): int
    {
        $stmt = Database::query(
            "SELECT COUNT(*) as cnt FROM notifications WHERE user_id = :uid AND is_read = 0",
            ['uid' => $userId]
        );
        return (int) $stmt->fetch()['cnt'];
    }

    public static function markAllRead(int $userId): void
    {
        Database::query(
            "UPDATE notifications SET is_read = 1 WHERE user_id = :uid AND is_read = 0",
            ['uid' => $userId]
        );
    }

    public static function markRead(int $id, int $userId): void
    {
        Database::query(
            "UPDATE notifications SET is_read = 1 WHERE id = :id AND user_id = :uid",
            ['id' => $id, 'uid' => $userId]
        );
    }
}
