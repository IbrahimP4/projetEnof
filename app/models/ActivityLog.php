<?php

/**
 * ActivityLog model.
 * Records all user actions for complete audit trail.
 */
class ActivityLog
{
    /**
     * Record an action in the activity log.
     */
    public static function log(int $userId, string $action, string $targetType, int $targetId): void
    {
        Database::query(
            "INSERT INTO activity_logs (user_id, action, target_type, target_id)
             VALUES (:user_id, :action, :target_type, :target_id)",
            [
                'user_id'     => $userId,
                'action'      => $action,
                'target_type' => $targetType,
                'target_id'   => $targetId,
            ]
        );
    }

    /**
     * Get recent log entries with user names.
     */
    public static function getRecent(int $limit = 50, int $offset = 0): array
    {
        $stmt = Database::query(
            "SELECT al.*, u.name as user_name
             FROM activity_logs al
             JOIN users u ON u.id = al.user_id
             ORDER BY al.created_at DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        return $stmt->fetchAll();
    }

    /**
     * Get log entries for a specific user.
     */
    public static function getByUser(int $userId, int $limit = 50): array
    {
        $stmt = Database::query(
            "SELECT al.*, u.name as user_name
             FROM activity_logs al
             JOIN users u ON u.id = al.user_id
             WHERE al.user_id = :user_id
             ORDER BY al.created_at DESC
             LIMIT {$limit}",
            ['user_id' => $userId]
        );
        return $stmt->fetchAll();
    }

    public static function count(): int
    {
        $stmt = Database::query("SELECT COUNT(*) as cnt FROM activity_logs");
        return (int) $stmt->fetch()['cnt'];
    }
}
