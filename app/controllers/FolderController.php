<?php

/**
 * FolderController - REST API
 * Handles folder CRUD and navigation.
 */
class FolderController
{
    public function index(): void
    {
        Auth::requireLogin();

        $parentId = isset($_GET['parent_id']) ? (int) $_GET['parent_id'] : null;
        $folders = Folder::getChildren($parentId);
        $documents = Document::getByFolder($parentId);

        $this->json(200, ['folders' => $folders, 'documents' => $documents]);
    }

    /**
     * GET /api/folders/all - Flat list of all folders (for dropdowns).
     */
    public function all(): void
    {
        Auth::requireLogin();
        $this->json(200, Folder::getAll());
    }

    public function show(string $id): void
    {
        Auth::requireLogin();

        $folder = Folder::findById((int) $id);
        if (!$folder) {
            $this->json(404, ['error' => 'Dossier non trouvé.']);
            return;
        }

        $this->json(200, [
            'folder'     => $folder,
            'folders'    => Folder::getChildren((int) $id),
            'documents'  => Document::getByFolder((int) $id),
            'breadcrumb' => Folder::getPath((int) $id),
        ]);
    }

    public function create(): void
    {
        Auth::requirePermission('manage_folders');

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim($input['name'] ?? '');

        if (empty($name)) {
            $this->json(400, ['error' => 'Le nom du dossier est requis.']);
            return;
        }

        $folderId = Folder::create([
            'name'       => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
            'parent_id'  => $input['parent_id'] ?? null,
            'created_by' => Auth::userId(),
        ]);

        ActivityLog::log(Auth::userId(), 'create', 'folder', $folderId);
        $this->json(201, Folder::findById($folderId));
    }

    public function update(string $id): void
    {
        Auth::requirePermission('manage_folders');

        $folder = Folder::findById((int) $id);
        if (!$folder) {
            $this->json(404, ['error' => 'Dossier non trouvé.']);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = trim($input['name'] ?? '');

        if (empty($name)) {
            $this->json(400, ['error' => 'Le nom du dossier est requis.']);
            return;
        }

        Folder::rename((int) $id, htmlspecialchars($name, ENT_QUOTES, 'UTF-8'));
        ActivityLog::log(Auth::userId(), 'rename', 'folder', (int) $id);
        $this->json(200, Folder::findById((int) $id));
    }

    public function delete(string $id): void
    {
        Auth::requirePermission('manage_folders');

        if (!Folder::findById((int) $id)) {
            $this->json(404, ['error' => 'Dossier non trouvé.']);
            return;
        }

        ActivityLog::log(Auth::userId(), 'delete', 'folder', (int) $id);
        Folder::delete((int) $id);
        $this->json(200, ['success' => true]);
    }

    private function json(int $status, array $data): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
