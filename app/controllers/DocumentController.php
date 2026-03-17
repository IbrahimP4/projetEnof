<?php

/**
 * DocumentController - REST API
 * Handles document CRUD, search, versioning, and file download.
 */
class DocumentController
{
    public function index(): void
    {
        Auth::requireLogin();

        if (!empty($_GET['folder_id'])) {
            $documents = Document::getByFolder((int) $_GET['folder_id']);
            $this->json(200, $documents);
            return;
        }

        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = max(1, min(50, (int)($_GET['per_page'] ?? 20)));
        $offset = ($page - 1) * $perPage;
        $total = Document::count();

        $documents = Document::getRecent($perPage, $offset);
        $this->json(200, [
            'data' => $documents,
            'pagination' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => (int) ceil($total / $perPage),
            ],
        ]);
    }

    public function search(): void
    {
        Auth::requireLogin();

        $query = trim($_GET['q'] ?? '');
        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = max(1, min(50, (int)($_GET['per_page'] ?? 20)));

        $filters = [
            'file_type'   => $_GET['type'] ?? '',
            'category_id' => $_GET['category'] ?? '',
            'date_from'   => $_GET['date_from'] ?? '',
            'date_to'     => $_GET['date_to'] ?? '',
            'page'        => $page,
        ];

        $total = Document::searchCount($query, $filters);
        $documents = Document::search($query, $filters);

        $this->json(200, [
            'data' => $documents,
            'pagination' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => (int) ceil($total / $perPage),
            ],
        ]);
    }

    public function show(string $id): void
    {
        Auth::requireLogin();

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouvé.']);
            return;
        }

        $document['versions'] = DocumentVersion::findByDocument((int) $id);
        $document['categories'] = Document::getCategories((int) $id);
        $document['is_favorite'] = Favorite::isFavorite(Auth::userId(), (int) $id);

        ActivityLog::log(Auth::userId(), 'view', 'document', (int) $id);
        $this->json(200, $document);
    }

    public function upload(): void
    {
        Auth::requirePermission('upload');

        $config = require dirname(__DIR__, 2) . '/config/app.php';

        if (empty($_FILES['file']['name'])) {
            $this->json(400, ['error' => 'Veuillez sélectionner un fichier.']);
            return;
        }

        $file = $_FILES['file'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));

        if (!in_array($extension, $config['upload']['allowed_types'])) {
            $this->json(400, ['error' => 'Type de fichier non autorisé.']);
            return;
        }

        if ($file['size'] > $config['upload']['max_size']) {
            $this->json(400, ['error' => 'Fichier trop volumineux (max 10 Mo).']);
            return;
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        $filename = uniqid('doc_', true) . '.' . $extension;
        $uploadPath = $config['upload']['path'] . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $uploadPath)) {
            $this->json(500, ['error' => 'Erreur lors du téléversement.']);
            return;
        }

        $title = trim($_POST['title'] ?? '') ?: $file['name'];
        $title = htmlspecialchars($title, ENT_QUOTES, 'UTF-8');
        $description = htmlspecialchars(trim($_POST['description'] ?? ''), ENT_QUOTES, 'UTF-8');

        $documentId = Document::create([
            'title'       => $title,
            'description' => $description,
            'file_path'   => $filename,
            'file_type'   => $mimeType,
            'file_size'   => $file['size'],
            'folder_id'   => $_POST['folder_id'] ?? null,
            'uploaded_by' => Auth::userId(),
        ]);

        if (!empty($_POST['categories'])) {
            $cats = is_array($_POST['categories']) ? $_POST['categories'] : json_decode($_POST['categories'], true);
            if ($cats) {
                Document::setCategories($documentId, $cats);
            }
        }

        DocumentVersion::create([
            'document_id'    => $documentId,
            'version_number' => 1,
            'file_path'      => $filename,
            'uploaded_by'    => Auth::userId(),
            'comment'        => 'Version initiale',
        ]);

        ActivityLog::log(Auth::userId(), 'upload', 'document', $documentId);

        // Notify admins about new document
        $userName = Auth::user()['name'] ?? 'Un utilisateur';
        Notification::notifyAdmins('upload', "{$userName} a televerse \"{$title}\"", 'document', $documentId, Auth::userId());

        $document = Document::findById($documentId);
        $this->json(201, $document);
    }

    public function update(string $id): void
    {
        Auth::requirePermission('edit');

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouvé.']);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $data = [];

        if (isset($input['title'])) {
            $data['title'] = htmlspecialchars(trim($input['title']), ENT_QUOTES, 'UTF-8');
        }
        if (isset($input['description'])) {
            $data['description'] = htmlspecialchars(trim($input['description']), ENT_QUOTES, 'UTF-8');
        }
        if (isset($input['folder_id'])) {
            $data['folder_id'] = $input['folder_id'];
        }

        if (!empty($data)) {
            Document::update((int) $id, $data);
        }
        if (isset($input['categories'])) {
            Document::setCategories((int) $id, $input['categories']);
        }

        ActivityLog::log(Auth::userId(), 'edit', 'document', (int) $id);
        $this->json(200, Document::findById((int) $id));
    }

    public function delete(string $id): void
    {
        Auth::requirePermission('delete');

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouve.']);
            return;
        }

        // Soft delete - move to trash
        Document::softDelete((int) $id);
        ActivityLog::log(Auth::userId(), 'delete', 'document', (int) $id);

        // Notify admins
        $userName = Auth::user()['name'] ?? 'Un utilisateur';
        Notification::notifyAdmins('delete', "{$userName} a supprime \"{$document['title']}\"", 'document', (int) $id, Auth::userId());

        $this->json(200, ['success' => true]);
    }

    public function trash(): void
    {
        Auth::requirePermission('delete');
        $this->json(200, Document::getTrashed());
    }

    public function restore(string $id): void
    {
        Auth::requirePermission('delete');

        $document = Document::findByIdIncludeDeleted((int) $id);
        if (!$document || !$document['deleted_at']) {
            $this->json(404, ['error' => 'Document non trouve dans la corbeille.']);
            return;
        }

        Document::restore((int) $id);
        ActivityLog::log(Auth::userId(), 'restore', 'document', (int) $id);

        // Notify admins
        $userName = Auth::user()['name'] ?? 'Un utilisateur';
        Notification::notifyAdmins('restore', "{$userName} a restaure \"{$document['title']}\"", 'document', (int) $id, Auth::userId());

        $this->json(200, Document::findById((int) $id));
    }

    public function permanentDelete(string $id): void
    {
        Auth::requirePermission('delete');

        $document = Document::findByIdIncludeDeleted((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouve.']);
            return;
        }

        $config = require dirname(__DIR__, 2) . '/config/app.php';
        $filePath = $config['upload']['path'] . '/' . $document['file_path'];
        if (file_exists($filePath)) {
            unlink($filePath);
        }

        $versions = DocumentVersion::findByDocument((int) $id);
        foreach ($versions as $version) {
            $versionPath = $config['upload']['path'] . '/' . $version['file_path'];
            if (file_exists($versionPath) && $versionPath !== $filePath) {
                unlink($versionPath);
            }
        }

        Document::delete((int) $id);
        $this->json(200, ['success' => true]);
    }

    public function toggleFavorite(string $id): void
    {
        Auth::requireLogin();
        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouve.']);
            return;
        }
        $isFav = Favorite::toggle(Auth::userId(), (int) $id);
        $this->json(200, ['is_favorite' => $isFav]);
    }

    public function favorites(): void
    {
        Auth::requireLogin();
        $this->json(200, Favorite::getUserFavorites(Auth::userId()));
    }

    public function versions(string $id): void
    {
        Auth::requireLogin();

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouvé.']);
            return;
        }

        $this->json(200, DocumentVersion::findByDocument((int) $id));
    }

    public function addVersion(string $id): void
    {
        Auth::requirePermission('edit');

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouvé.']);
            return;
        }

        if (empty($_FILES['file']['name'])) {
            $this->json(400, ['error' => 'Veuillez sélectionner un fichier.']);
            return;
        }

        $config = require dirname(__DIR__, 2) . '/config/app.php';
        $file = $_FILES['file'];
        $extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $filename = uniqid('ver_', true) . '.' . $extension;
        $uploadPath = $config['upload']['path'] . '/' . $filename;

        if (!move_uploaded_file($file['tmp_name'], $uploadPath)) {
            $this->json(500, ['error' => 'Erreur lors du téléversement.']);
            return;
        }

        $versionNumber = DocumentVersion::getNextVersionNumber((int) $id);
        $comment = htmlspecialchars(trim($_POST['comment'] ?? ''), ENT_QUOTES, 'UTF-8');

        DocumentVersion::create([
            'document_id'    => (int) $id,
            'version_number' => $versionNumber,
            'file_path'      => $filename,
            'uploaded_by'    => Auth::userId(),
            'comment'        => $comment ?: "Version {$versionNumber}",
        ]);

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        Database::query(
            "UPDATE documents SET file_path = :fp, file_type = :ft, file_size = :fs WHERE id = :id",
            ['fp' => $filename, 'ft' => $finfo->file($uploadPath), 'fs' => $file['size'], 'id' => (int) $id]
        );

        ActivityLog::log(Auth::userId(), 'new_version', 'document', (int) $id);

        // Notify admins
        $userName = Auth::user()['name'] ?? 'Un utilisateur';
        Notification::notifyAdmins('new_version', "{$userName} a ajoute la version {$versionNumber} de \"{$document['title']}\"", 'document', (int) $id, Auth::userId());

        $this->json(201, ['version_number' => $versionNumber, 'comment' => $comment]);
    }

    public function download(string $id): void
    {
        Auth::requirePermission('download');

        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouvé.']);
            return;
        }

        $config = require dirname(__DIR__, 2) . '/config/app.php';
        $filePath = $config['upload']['path'] . '/' . $document['file_path'];

        if (!file_exists($filePath)) {
            $this->json(404, ['error' => 'Fichier introuvable.']);
            return;
        }

        ActivityLog::log(Auth::userId(), 'download', 'document', (int) $id);

        $ext = pathinfo($document['file_path'], PATHINFO_EXTENSION);
        header('Content-Type: ' . $document['file_type']);
        header('Content-Disposition: attachment; filename="' . $document['title'] . '.' . $ext . '"');
        header('Content-Length: ' . filesize($filePath));
        readfile($filePath);
        exit;
    }

    public function move(string $id): void
    {
        Auth::requirePermission('edit');
        $document = Document::findById((int) $id);
        if (!$document) {
            $this->json(404, ['error' => 'Document non trouve.']);
            return;
        }
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $folderId = $input['folder_id'] ?? null;
        Document::update((int) $id, ['folder_id' => $folderId ?: null]);
        ActivityLog::log(Auth::userId(), 'edit', 'document', (int) $id);
        $this->json(200, Document::findById((int) $id));
    }

    public function categories(): void
    {
        Auth::requireLogin();
        $this->json(200, Category::getAll());
    }

    private function json(int $status, array $data): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
