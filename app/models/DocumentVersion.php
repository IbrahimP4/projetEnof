<?php

/**
 * DocumentVersion model.
 * Manages version history for documents.
 */
class DocumentVersion
{
    public static function create(array $data): int
    {
        Database::query(
            "INSERT INTO document_versions (document_id, version_number, file_path, uploaded_by, comment)
             VALUES (:document_id, :version_number, :file_path, :uploaded_by, :comment)",
            [
                'document_id'    => $data['document_id'],
                'version_number' => $data['version_number'],
                'file_path'      => $data['file_path'],
                'uploaded_by'    => $data['uploaded_by'],
                'comment'        => $data['comment'] ?? null,
            ]
        );
        return Database::lastInsertId();
    }

    public static function findByDocument(int $documentId): array
    {
        $stmt = Database::query(
            "SELECT dv.*, u.name as uploader_name
             FROM document_versions dv
             JOIN users u ON u.id = dv.uploaded_by
             WHERE dv.document_id = :id
             ORDER BY dv.version_number DESC",
            ['id' => $documentId]
        );
        return $stmt->fetchAll();
    }

    public static function getLatestVersion(int $documentId): ?array
    {
        $stmt = Database::query(
            "SELECT * FROM document_versions
             WHERE document_id = :id
             ORDER BY version_number DESC
             LIMIT 1",
            ['id' => $documentId]
        );
        return $stmt->fetch() ?: null;
    }

    public static function getNextVersionNumber(int $documentId): int
    {
        $latest = self::getLatestVersion($documentId);
        return $latest ? $latest['version_number'] + 1 : 1;
    }
}
