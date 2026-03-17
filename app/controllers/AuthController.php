<?php

/**
 * AuthController - REST API
 * Handles login, registration, logout, and current user retrieval.
 */
class AuthController
{
    public function login(): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $input['password'] ?? '';

        if (!$email || empty($password)) {
            $this->json(400, ['error' => 'Email et mot de passe requis.']);
            return;
        }

        $result = Auth::attempt($email, $password);
        if (!$result) {
            $this->json(401, ['error' => 'Email ou mot de passe incorrect.']);
            return;
        }

        ActivityLog::log($result['user']['id'], 'login', 'user', $result['user']['id']);
        $this->json(200, $result);
    }

    public function register(): void
    {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $name = trim($input['name'] ?? '');
        $email = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
        $password = $input['password'] ?? '';

        if (empty($name) || !$email || empty($password)) {
            $this->json(400, ['error' => 'Tous les champs sont requis.']);
            return;
        }

        if (strlen($password) < 8) {
            $this->json(400, ['error' => 'Le mot de passe doit contenir au moins 8 caractères.']);
            return;
        }

        if (User::findByEmail($email)) {
            $this->json(409, ['error' => 'Cette adresse email est déjà utilisée.']);
            return;
        }

        $userId = User::create([
            'name'     => htmlspecialchars($name, ENT_QUOTES, 'UTF-8'),
            'email'    => $email,
            'password' => $password,
            'role_id'  => 3,
        ]);

        $token = Auth::generateToken($userId);
        $user = User::findById($userId);
        unset($user['password_hash']);

        ActivityLog::log($userId, 'register', 'user', $userId);
        $this->json(201, ['token' => $token, 'user' => $user]);
    }

    public function logout(): void
    {
        if (Auth::check()) {
            ActivityLog::log(Auth::userId(), 'logout', 'user', Auth::userId());
        }
        Auth::revokeToken();
        $this->json(200, ['success' => true]);
    }

    public function me(): void
    {
        Auth::requireLogin();
        $user = Auth::user();
        unset($user['password_hash']);
        $this->json(200, $user);
    }

    // --- Profile ---

    public function profile(): void
    {
        Auth::requireLogin();
        $user = Auth::user();
        unset($user['password_hash']);

        // Get user's documents
        $stmt = Database::query(
            "SELECT id, title, file_type, file_size, created_at FROM documents WHERE uploaded_by = :uid ORDER BY created_at DESC",
            ['uid' => $user['id']]
        );
        $user['documents'] = $stmt->fetchAll();
        $user['document_count'] = count($user['documents']);

        $this->json(200, $user);
    }

    public function updateProfile(): void
    {
        Auth::requireLogin();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
        $data = [];

        if (!empty($input['name'])) {
            $data['name'] = htmlspecialchars(trim($input['name']), ENT_QUOTES, 'UTF-8');
        }
        if (!empty($input['email']) && filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
            // Check if email is already used by another user
            $existing = User::findByEmail($input['email']);
            if ($existing && (int) $existing['id'] !== Auth::userId()) {
                $this->json(409, ['error' => 'Cette adresse email est déjà utilisée.']);
                return;
            }
            $data['email'] = $input['email'];
        }

        if (empty($data)) {
            $this->json(400, ['error' => 'Aucune modification fournie.']);
            return;
        }

        User::update(Auth::userId(), $data);
        $user = User::findById(Auth::userId());
        unset($user['password_hash']);

        $this->json(200, $user);
    }

    public function changePassword(): void
    {
        Auth::requireLogin();
        $input = json_decode(file_get_contents('php://input'), true) ?? [];

        $currentPassword = $input['current_password'] ?? '';
        $newPassword = $input['new_password'] ?? '';

        if (empty($currentPassword) || empty($newPassword)) {
            $this->json(400, ['error' => 'Mot de passe actuel et nouveau mot de passe requis.']);
            return;
        }

        if (strlen($newPassword) < 8) {
            $this->json(400, ['error' => 'Le nouveau mot de passe doit contenir au moins 8 caractères.']);
            return;
        }

        // Verify current password
        $user = User::findById(Auth::userId());
        if (!password_verify($currentPassword, $user['password_hash'])) {
            $this->json(403, ['error' => 'Mot de passe actuel incorrect.']);
            return;
        }

        User::update(Auth::userId(), ['password' => $newPassword]);
        ActivityLog::log(Auth::userId(), 'change_password', 'user', Auth::userId());
        $this->json(200, ['success' => true, 'message' => 'Mot de passe modifié avec succès.']);
    }

    private function json(int $status, array $data): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
