<?php

/**
 * Category model.
 * Manages document categories (tags).
 */
class Category
{
    public static function getAll(): array
    {
        $stmt = Database::query("SELECT * FROM categories ORDER BY name");
        return $stmt->fetchAll();
    }

    public static function findById(int $id): ?array
    {
        $stmt = Database::query("SELECT * FROM categories WHERE id = :id", ['id' => $id]);
        return $stmt->fetch() ?: null;
    }

    public static function create(string $name): int
    {
        Database::query("INSERT INTO categories (name) VALUES (:name)", ['name' => $name]);
        return Database::lastInsertId();
    }

    public static function update(int $id, string $name): void
    {
        Database::query("UPDATE categories SET name = :name WHERE id = :id", ['name' => $name, 'id' => $id]);
    }

    public static function delete(int $id): void
    {
        Database::query("DELETE FROM document_categories WHERE category_id = :id", ['id' => $id]);
        Database::query("DELETE FROM categories WHERE id = :id", ['id' => $id]);
    }
}
