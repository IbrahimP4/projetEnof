<?php

class Favorite
{
    public static function toggle(int $userId, int $documentId): bool
    {
        $stmt = Database::query(
            "SELECT id FROM favorites WHERE user_id = :uid AND document_id = :did",
            ['uid' => $userId, 'did' => $documentId]
        );
        if ($stmt->fetch()) {
            Database::query(
                "DELETE FROM favorites WHERE user_id = :uid AND document_id = :did",
                ['uid' => $userId, 'did' => $documentId]
            );
            return false; // removed
        }
        Database::query(
            "INSERT INTO favorites (user_id, document_id) VALUES (:uid, :did)",
            ['uid' => $userId, 'did' => $documentId]
        );
        return true; // added
    }

    public static function isFavorite(int $userId, int $documentId): bool
    {
        $stmt = Database::query(
            "SELECT id FROM favorites WHERE user_id = :uid AND document_id = :did",
            ['uid' => $userId, 'did' => $documentId]
        );
        return (bool) $stmt->fetch();
    }

    public static function getUserFavorites(int $userId): array
    {
        $stmt = Database::query(
            "SELECT d.*, u.name as uploader_name, f.created_at as favorited_at
             FROM favorites f
             JOIN documents d ON d.id = f.document_id
             JOIN users u ON u.id = d.uploaded_by
             WHERE f.user_id = :uid AND d.deleted_at IS NULL
             ORDER BY f.created_at DESC",
            ['uid' => $userId]
        );
        return $stmt->fetchAll();
    }
}
