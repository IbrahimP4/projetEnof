<?php

/**
 * Document model.
 * Handles CRUD, search, and metadata operations for documents.
 */
class Document
{
    public static function findById(int $id): ?array
    {
        $stmt = Database::query(
            "SELECT d.*, u.name as uploader_name
             FROM documents d
             JOIN users u ON u.id = d.uploaded_by
             WHERE d.id = :id AND d.deleted_at IS NULL",
            ['id' => $id]
        );
        return $stmt->fetch() ?: null;
    }

    public static function findByIdIncludeDeleted(int $id): ?array
    {
        $stmt = Database::query(
            "SELECT d.*, u.name as uploader_name
             FROM documents d
             JOIN users u ON u.id = d.uploaded_by
             WHERE d.id = :id",
            ['id' => $id]
        );
        return $stmt->fetch() ?: null;
    }

    public static function search(string $query = '', array $filters = []): array
    {
        $sql = "SELECT d.*, u.name as uploader_name
                FROM documents d
                JOIN users u ON u.id = d.uploaded_by
                WHERE d.deleted_at IS NULL";
        $params = [];

        if (!empty($query)) {
            $sql .= " AND (d.title LIKE :query OR d.description LIKE :query2)";
            $params['query'] = "%{$query}%";
            $params['query2'] = "%{$query}%";
        }

        if (!empty($filters['file_type'])) {
            $typeMap = [
                'pdf'        => '%pdf%',
                'image'      => 'image/%',
                'word'       => '%word%',
                'excel'      => '%sheet%',
                'powerpoint' => '%presentation%',
                'text'       => '%text/plain%',
            ];
            $pattern = $typeMap[$filters['file_type']] ?? '%' . $filters['file_type'] . '%';
            $sql .= " AND d.file_type LIKE :file_type";
            $params['file_type'] = $pattern;
        }

        if (!empty($filters['folder_id'])) {
            $sql .= " AND d.folder_id = :folder_id";
            $params['folder_id'] = $filters['folder_id'];
        }

        if (!empty($filters['category_id'])) {
            $sql .= " AND d.id IN (SELECT document_id FROM document_categories WHERE category_id = :category_id)";
            $params['category_id'] = $filters['category_id'];
        }

        if (!empty($filters['date_from'])) {
            $sql .= " AND d.created_at >= :date_from";
            $params['date_from'] = $filters['date_from'];
        }

        if (!empty($filters['date_to'])) {
            $sql .= " AND d.created_at <= :date_to";
            $params['date_to'] = $filters['date_to'] . ' 23:59:59';
        }

        $sql .= " ORDER BY d.updated_at DESC";

        // Pagination
        $page = max(1, (int)($filters['page'] ?? 1));
        $perPage = 20;
        $offset = ($page - 1) * $perPage;
        $sql .= " LIMIT {$perPage} OFFSET {$offset}";

        return Database::query($sql, $params)->fetchAll();
    }

    public static function create(array $data): int
    {
        Database::query(
            "INSERT INTO documents (title, description, file_path, file_type, file_size, folder_id, uploaded_by)
             VALUES (:title, :description, :file_path, :file_type, :file_size, :folder_id, :uploaded_by)",
            [
                'title'       => $data['title'],
                'description' => $data['description'] ?? null,
                'file_path'   => $data['file_path'],
                'file_type'   => $data['file_type'],
                'file_size'   => $data['file_size'],
                'folder_id'   => $data['folder_id'] ?: null,
                'uploaded_by' => $data['uploaded_by'],
            ]
        );
        return Database::lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $fields = [];
        $params = ['id' => $id];

        foreach (['title', 'description', 'folder_id'] as $field) {
            if (isset($data[$field])) {
                $fields[] = "{$field} = :{$field}";
                $params[$field] = $data[$field];
            }
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE documents SET " . implode(', ', $fields) . " WHERE id = :id";
        Database::query($sql, $params);
        return true;
    }

    public static function delete(int $id): bool
    {
        Database::query("DELETE FROM documents WHERE id = :id", ['id' => $id]);
        return true;
    }

    public static function softDelete(int $id): bool
    {
        Database::query("UPDATE documents SET deleted_at = NOW() WHERE id = :id", ['id' => $id]);
        return true;
    }

    public static function restore(int $id): bool
    {
        Database::query("UPDATE documents SET deleted_at = NULL WHERE id = :id", ['id' => $id]);
        return true;
    }

    public static function getTrashed(): array
    {
        $stmt = Database::query(
            "SELECT d.*, u.name as uploader_name
             FROM documents d
             JOIN users u ON u.id = d.uploaded_by
             WHERE d.deleted_at IS NOT NULL
             ORDER BY d.deleted_at DESC"
        );
        return $stmt->fetchAll();
    }

    public static function getByFolder(?int $folderId): array
    {
        if ($folderId === null) {
            $stmt = Database::query(
                "SELECT d.*, u.name as uploader_name
                 FROM documents d
                 JOIN users u ON u.id = d.uploaded_by
                 WHERE d.folder_id IS NULL AND d.deleted_at IS NULL
                 ORDER BY d.updated_at DESC"
            );
        } else {
            $stmt = Database::query(
                "SELECT d.*, u.name as uploader_name
                 FROM documents d
                 JOIN users u ON u.id = d.uploaded_by
                 WHERE d.folder_id = :folder_id AND d.deleted_at IS NULL
                 ORDER BY d.updated_at DESC",
                ['folder_id' => $folderId]
            );
        }
        return $stmt->fetchAll();
    }

    public static function getCategories(int $documentId): array
    {
        $stmt = Database::query(
            "SELECT c.* FROM categories c
             JOIN document_categories dc ON dc.category_id = c.id
             WHERE dc.document_id = :id",
            ['id' => $documentId]
        );
        return $stmt->fetchAll();
    }

    public static function setCategories(int $documentId, array $categoryIds): void
    {
        Database::query("DELETE FROM document_categories WHERE document_id = :id", ['id' => $documentId]);

        foreach ($categoryIds as $catId) {
            Database::query(
                "INSERT INTO document_categories (document_id, category_id) VALUES (:doc_id, :cat_id)",
                ['doc_id' => $documentId, 'cat_id' => (int)$catId]
            );
        }
    }

    public static function count(): int
    {
        $stmt = Database::query("SELECT COUNT(*) as cnt FROM documents WHERE deleted_at IS NULL");
        return (int) $stmt->fetch()['cnt'];
    }

    public static function totalSize(): int
    {
        $stmt = Database::query("SELECT COALESCE(SUM(file_size), 0) as total FROM documents WHERE deleted_at IS NULL");
        return (int) $stmt->fetch()['total'];
    }

    public static function getRecent(int $limit = 20, int $offset = 0): array
    {
        $stmt = Database::query(
            "SELECT d.*, u.name as uploader_name
             FROM documents d
             JOIN users u ON u.id = d.uploaded_by
             WHERE d.deleted_at IS NULL
             ORDER BY d.created_at DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        return $stmt->fetchAll();
    }

    public static function searchCount(string $query = '', array $filters = []): int
    {
        $sql = "SELECT COUNT(*) as cnt FROM documents d WHERE d.deleted_at IS NULL";
        $params = [];

        if (!empty($query)) {
            $sql .= " AND (d.title LIKE :query OR d.description LIKE :query2)";
            $params['query'] = "%{$query}%";
            $params['query2'] = "%{$query}%";
        }

        if (!empty($filters['file_type'])) {
            $typeMap = [
                'pdf'        => '%pdf%',
                'image'      => 'image/%',
                'word'       => '%word%',
                'excel'      => '%sheet%',
                'powerpoint' => '%presentation%',
                'text'       => '%text/plain%',
            ];
            $pattern = $typeMap[$filters['file_type']] ?? '%' . $filters['file_type'] . '%';
            $sql .= " AND d.file_type LIKE :file_type";
            $params['file_type'] = $pattern;
        }

        if (!empty($filters['folder_id'])) {
            $sql .= " AND d.folder_id = :folder_id";
            $params['folder_id'] = $filters['folder_id'];
        }

        if (!empty($filters['category_id'])) {
            $sql .= " AND d.id IN (SELECT document_id FROM document_categories WHERE category_id = :category_id)";
            $params['category_id'] = $filters['category_id'];
        }

        if (!empty($filters['date_from'])) {
            $sql .= " AND d.created_at >= :date_from";
            $params['date_from'] = $filters['date_from'];
        }

        if (!empty($filters['date_to'])) {
            $sql .= " AND d.created_at <= :date_to";
            $params['date_to'] = $filters['date_to'] . ' 23:59:59';
        }

        $stmt = Database::query($sql, $params);
        return (int) $stmt->fetch()['cnt'];
    }
}
