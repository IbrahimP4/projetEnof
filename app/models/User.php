<?php

/**
 * User model.
 * Handles all database operations related to user accounts.
 */
class User
{
    public static function findById(int $id): ?array
    {
        $stmt = Database::query(
            "SELECT u.*, r.name as role_name
             FROM users u
             JOIN roles r ON r.id = u.role_id
             WHERE u.id = :id",
            ['id' => $id]
        );
        return $stmt->fetch() ?: null;
    }

    public static function findByEmail(string $email): ?array
    {
        $stmt = Database::query(
            "SELECT u.*, r.name as role_name
             FROM users u
             JOIN roles r ON r.id = u.role_id
             WHERE u.email = :email",
            ['email' => $email]
        );
        return $stmt->fetch() ?: null;
    }

    public static function create(array $data): int
    {
        Database::query(
            "INSERT INTO users (name, email, password_hash, role_id)
             VALUES (:name, :email, :password_hash, :role_id)",
            [
                'name'          => $data['name'],
                'email'         => $data['email'],
                'password_hash' => password_hash($data['password'], PASSWORD_BCRYPT, ['cost' => 12]),
                'role_id'       => $data['role_id'] ?? 3,
            ]
        );
        return Database::lastInsertId();
    }

    public static function update(int $id, array $data): bool
    {
        $fields = [];
        $params = ['id' => $id];

        if (isset($data['name'])) {
            $fields[] = 'name = :name';
            $params['name'] = $data['name'];
        }
        if (isset($data['email'])) {
            $fields[] = 'email = :email';
            $params['email'] = $data['email'];
        }
        if (isset($data['password'])) {
            $fields[] = 'password_hash = :password_hash';
            $params['password_hash'] = password_hash($data['password'], PASSWORD_BCRYPT, ['cost' => 12]);
        }
        if (isset($data['role_id'])) {
            $fields[] = 'role_id = :role_id';
            $params['role_id'] = $data['role_id'];
        }

        if (empty($fields)) {
            return false;
        }

        $sql = "UPDATE users SET " . implode(', ', $fields) . " WHERE id = :id";
        Database::query($sql, $params);
        return true;
    }

    public static function delete(int $id): bool
    {
        // Reassign documents, versions and folders to admin (id=1) to avoid FK errors
        $adminId = 1;
        Database::query("UPDATE documents SET uploaded_by = :admin WHERE uploaded_by = :id", ['admin' => $adminId, 'id' => $id]);
        Database::query("UPDATE document_versions SET uploaded_by = :admin WHERE uploaded_by = :id", ['admin' => $adminId, 'id' => $id]);
        Database::query("UPDATE folders SET created_by = :admin WHERE created_by = :id", ['admin' => $adminId, 'id' => $id]);

        // Clean up user-specific records
        Database::query("DELETE FROM auth_tokens WHERE user_id = :id", ['id' => $id]);
        Database::query("DELETE FROM activity_logs WHERE user_id = :id", ['id' => $id]);
        Database::query("DELETE FROM document_access WHERE user_id = :id", ['id' => $id]);

        // Now safe to delete user
        Database::query("DELETE FROM users WHERE id = :id", ['id' => $id]);
        return true;
    }

    public static function getAll(): array
    {
        $stmt = Database::query(
            "SELECT u.*, r.name as role_name
             FROM users u
             JOIN roles r ON r.id = u.role_id
             ORDER BY u.created_at DESC"
        );
        return $stmt->fetchAll();
    }

    public static function getRole(int $userId): ?array
    {
        $stmt = Database::query(
            "SELECT r.* FROM roles r
             JOIN users u ON u.role_id = r.id
             WHERE u.id = :id",
            ['id' => $userId]
        );
        return $stmt->fetch() ?: null;
    }

    public static function count(): int
    {
        $stmt = Database::query("SELECT COUNT(*) as cnt FROM users");
        return (int) $stmt->fetch()['cnt'];
    }

    public static function getPaginated(int $limit = 20, int $offset = 0): array
    {
        $stmt = Database::query(
            "SELECT u.*, r.name as role_name
             FROM users u
             JOIN roles r ON r.id = u.role_id
             ORDER BY u.created_at DESC
             LIMIT {$limit} OFFSET {$offset}"
        );
        return $stmt->fetchAll();
    }
}
