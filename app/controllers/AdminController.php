<?php

/**
 * AdminController - REST API
 * Dashboard stats, user management, and activity logs.
 */
class AdminController
{
    private function requireAdmin(): void
    {
        Auth::requireLogin();
        if (!Auth::isAdmin()) {
            http_response_code(403);
            header('Content-Type: application/json');
            echo json_encode(['error' => 'Accès réservé aux administrateurs.']);
            exit;
        }
    }

    public function stats(): void
    {
        $this->requireAdmin();

        // Documents by type
        $typeStmt = Database::query(
            "SELECT
                CASE
                    WHEN file_type LIKE '%pdf%' THEN 'PDF'
                    WHEN file_type LIKE 'image/%' THEN 'Images'
                    WHEN file_type LIKE '%word%' OR file_type LIKE '%document%' THEN 'Word'
                    WHEN file_type LIKE '%sheet%' OR file_type LIKE '%excel%' THEN 'Excel'
                    WHEN file_type LIKE '%presentation%' OR file_type LIKE '%powerpoint%' THEN 'PowerPoint'
                    ELSE 'Autres'
                END as type_label,
                COUNT(*) as count
             FROM documents
             WHERE deleted_at IS NULL OR deleted_at IS NULL
             GROUP BY type_label
             ORDER BY count DESC"
        );
        $docsByType = $typeStmt->fetchAll();

        // Activity by day (last 7 days)
        $activityStmt = Database::query(
            "SELECT DATE(created_at) as day, COUNT(*) as count
             FROM activity_logs
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
             GROUP BY DATE(created_at)
             ORDER BY day ASC"
        );
        $activityByDay = $activityStmt->fetchAll();

        // Uploads by month (last 6 months)
        $uploadsStmt = Database::query(
            "SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count
             FROM documents
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY month ASC"
        );
        $uploadsByMonth = $uploadsStmt->fetchAll();

        $this->json(200, [
            'users'           => User::count(),
            'documents'       => Document::count(),
            'folders'         => Folder::count(),
            'total_size'      => Document::totalSize(),
            'logs'            => ActivityLog::count(),
            'docs_by_type'    => $docsByType,
            'activity_by_day' => $activityByDay,
            'uploads_by_month' => $uploadsByMonth,
        ]);
    }

    public function users(): void
    {
        $this->requireAdmin();

        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = max(1, min(50, (int)($_GET['per_page'] ?? 20)));
        $offset = ($page - 1) * $perPage;
        $total = User::count();

        $users = array_map(function ($u) {
            unset($u['password_hash']);
            return $u;
        }, User::getPaginated($perPage, $offset));

        $this->json(200, [
            'data' => $users,
            'pagination' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => (int) ceil($total / $perPage),
            ],
        ]);
    }

    public function createUser(): void
    {
        $this->requireAdmin();

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = htmlspecialchars(trim($input['name'] ?? ''), ENT_QUOTES, 'UTF-8');
        $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $input['password'] ?? '';
        $roleId = (int)($input['role_id'] ?? 3);

        if (empty($name) || !$email || empty($password)) {
            $this->json(400, ['error' => 'Tous les champs sont requis.']);
            return;
        }

        if (User::findByEmail($email)) {
            $this->json(409, ['error' => 'Email déjà utilisé.']);
            return;
        }

        $userId = User::create(['name' => $name, 'email' => $email, 'password' => $password, 'role_id' => $roleId]);
        ActivityLog::log(Auth::userId(), 'create_user', 'user', $userId);

        $user = User::findById($userId);
        unset($user['password_hash']);
        $this->json(201, $user);
    }

    public function editUser(string $id): void
    {
        $this->requireAdmin();

        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $data = [];

        if (!empty($input['name'])) $data['name'] = htmlspecialchars(trim($input['name']), ENT_QUOTES, 'UTF-8');
        if (!empty($input['email']) && filter_var($input['email'], FILTER_VALIDATE_EMAIL)) $data['email'] = $input['email'];
        if (!empty($input['password'])) $data['password'] = $input['password'];
        if (isset($input['role_id'])) $data['role_id'] = (int) $input['role_id'];

        User::update((int) $id, $data);
        ActivityLog::log(Auth::userId(), 'edit_user', 'user', (int) $id);

        $user = User::findById((int) $id);
        unset($user['password_hash']);
        $this->json(200, $user);
    }

    public function deleteUser(string $id): void
    {
        $this->requireAdmin();

        if ((int) $id === Auth::userId()) {
            $this->json(400, ['error' => 'Impossible de supprimer votre propre compte.']);
            return;
        }

        ActivityLog::log(Auth::userId(), 'delete_user', 'user', (int) $id);
        User::delete((int) $id);
        $this->json(200, ['success' => true]);
    }

    public function logs(): void
    {
        $this->requireAdmin();

        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = max(1, min(50, (int)($_GET['per_page'] ?? 30)));
        $offset = ($page - 1) * $perPage;
        $total = ActivityLog::count();

        $this->json(200, [
            'data' => ActivityLog::getRecent($perPage, $offset),
            'pagination' => [
                'page'        => $page,
                'per_page'    => $perPage,
                'total'       => $total,
                'total_pages' => (int) ceil($total / $perPage),
            ],
        ]);
    }

    // --- Category CRUD ---

    public function categories(): void
    {
        Auth::requireLogin();
        $this->json(200, Category::getAll());
    }

    public function createCategory(): void
    {
        $this->requireAdmin();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = htmlspecialchars(trim($input['name'] ?? ''), ENT_QUOTES, 'UTF-8');

        if (empty($name)) {
            $this->json(400, ['error' => 'Le nom de la catégorie est requis.']);
            return;
        }

        $id = Category::create($name);
        ActivityLog::log(Auth::userId(), 'create_category', 'category', $id);
        $this->json(201, Category::findById($id));
    }

    public function updateCategory(string $id): void
    {
        $this->requireAdmin();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $name = htmlspecialchars(trim($input['name'] ?? ''), ENT_QUOTES, 'UTF-8');

        if (empty($name)) {
            $this->json(400, ['error' => 'Le nom de la catégorie est requis.']);
            return;
        }

        $category = Category::findById((int) $id);
        if (!$category) {
            $this->json(404, ['error' => 'Catégorie non trouvée.']);
            return;
        }

        Category::update((int) $id, $name);
        ActivityLog::log(Auth::userId(), 'edit_category', 'category', (int) $id);
        $this->json(200, Category::findById((int) $id));
    }

    public function deleteCategory(string $id): void
    {
        $this->requireAdmin();

        $category = Category::findById((int) $id);
        if (!$category) {
            $this->json(404, ['error' => 'Catégorie non trouvée.']);
            return;
        }

        ActivityLog::log(Auth::userId(), 'delete_category', 'category', (int) $id);
        Category::delete((int) $id);
        $this->json(200, ['success' => true]);
    }

    // --- Export ---

    public function exportDocuments(): void
    {
        $this->requireAdmin();

        $format = $_GET['format'] ?? 'csv';

        $stmt = Database::query(
            "SELECT d.id, d.title, d.description, d.file_type, d.file_size, d.created_at, d.updated_at,
                    u.name as uploader_name,
                    f.name as folder_name
             FROM documents d
             JOIN users u ON u.id = d.uploaded_by
             LEFT JOIN folders f ON f.id = d.folder_id
             ORDER BY d.created_at DESC"
        );
        $documents = $stmt->fetchAll();

        if ($format === 'csv') {
            header('Content-Type: text/csv; charset=utf-8');
            header('Content-Disposition: attachment; filename="documents_export_' . date('Y-m-d') . '.csv"');

            $output = fopen('php://output', 'w');
            // BOM for UTF-8 in Excel
            fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));
            fputcsv($output, ['ID', 'Titre', 'Description', 'Type', 'Taille (octets)', 'Dossier', 'Uploade par', 'Cree le', 'Modifie le'], ';');

            foreach ($documents as $doc) {
                fputcsv($output, [
                    $doc['id'],
                    $doc['title'],
                    $doc['description'] ?? '',
                    $doc['file_type'],
                    $doc['file_size'],
                    $doc['folder_name'] ?? 'Racine',
                    $doc['uploader_name'],
                    $doc['created_at'],
                    $doc['updated_at'],
                ], ';');
            }
            fclose($output);
            exit;
        }

        // JSON export
        $this->json(200, $documents);
    }

    public function exportLogs(): void
    {
        $this->requireAdmin();

        $stmt = Database::query(
            "SELECT al.id, al.action, al.target_type, al.target_id, al.created_at,
                    u.name as user_name
             FROM activity_logs al
             JOIN users u ON u.id = al.user_id
             ORDER BY al.created_at DESC
             LIMIT 1000"
        );
        $logs = $stmt->fetchAll();

        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="logs_export_' . date('Y-m-d') . '.csv"');

        $output = fopen('php://output', 'w');
        fprintf($output, chr(0xEF) . chr(0xBB) . chr(0xBF));
        fputcsv($output, ['ID', 'Utilisateur', 'Action', 'Type cible', 'ID cible', 'Date'], ';');

        foreach ($logs as $log) {
            fputcsv($output, [
                $log['id'],
                $log['user_name'],
                $log['action'],
                $log['target_type'],
                $log['target_id'],
                $log['created_at'],
            ], ';');
        }
        fclose($output);
        exit;
    }

    private function json(int $status, array $data): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
