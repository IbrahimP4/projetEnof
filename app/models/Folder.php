<?php

/**
 * Folder model.
 * Handles recursive folder hierarchy and CRUD operations.
 */
class Folder
{
    public static function findById(int $id): ?array
    {
        $stmt = Database::query(
            "SELECT f.*, u.name as creator_name
             FROM folders f
             JOIN users u ON u.id = f.created_by
             WHERE f.id = :id",
            ['id' => $id]
        );
        return $stmt->fetch() ?: null;
    }

    public static function getChildren(?int $parentId): array
    {
        if ($parentId === null) {
            $stmt = Database::query(
                "SELECT f.*, u.name as creator_name
                 FROM folders f
                 JOIN users u ON u.id = f.created_by
                 WHERE f.parent_id IS NULL
                 ORDER BY f.name"
            );
        } else {
            $stmt = Database::query(
                "SELECT f.*, u.name as creator_name
                 FROM folders f
                 JOIN users u ON u.id = f.created_by
                 WHERE f.parent_id = :parent_id
                 ORDER BY f.name",
                ['parent_id' => $parentId]
            );
        }
        return $stmt->fetchAll();
    }

    public static function create(array $data): int
    {
        Database::query(
            "INSERT INTO folders (name, parent_id, created_by)
             VALUES (:name, :parent_id, :created_by)",
            [
                'name'       => $data['name'],
                'parent_id'  => $data['parent_id'] ?: null,
                'created_by' => $data['created_by'],
            ]
        );
        return Database::lastInsertId();
    }

    public static function rename(int $id, string $name): bool
    {
        Database::query(
            "UPDATE folders SET name = :name WHERE id = :id",
            ['name' => $name, 'id' => $id]
        );
        return true;
    }

    public static function delete(int $id): bool
    {
        Database::query("DELETE FROM folders WHERE id = :id", ['id' => $id]);
        return true;
    }

    /**
     * Build the breadcrumb path from root to the given folder.
     */
    public static function getPath(int $folderId): array
    {
        $path = [];
        $current = self::findById($folderId);

        while ($current) {
            array_unshift($path, $current);
            $current = $current['parent_id'] ? self::findById((int)$current['parent_id']) : null;
        }

        return $path;
    }

    /**
     * Get ALL folders (flat list), useful for dropdowns.
     */
    public static function getAll(): array
    {
        $stmt = Database::query(
            "SELECT f.*, u.name as creator_name
             FROM folders f
             JOIN users u ON u.id = f.created_by
             ORDER BY f.name"
        );
        return $stmt->fetchAll();
    }

    public static function count(): int
    {
        $stmt = Database::query("SELECT COUNT(*) as cnt FROM folders");
        return (int) $stmt->fetch()['cnt'];
    }
}
