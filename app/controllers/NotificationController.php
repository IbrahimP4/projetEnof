<?php

class NotificationController
{
    public function index(): void
    {
        Auth::requireLogin();
        $notifications = Notification::getForUser(Auth::userId());
        $unread = Notification::unreadCount(Auth::userId());
        $this->json(200, ['notifications' => $notifications, 'unread' => $unread]);
    }

    public function markAllRead(): void
    {
        Auth::requireLogin();
        Notification::markAllRead(Auth::userId());
        $this->json(200, ['success' => true]);
    }

    public function markRead(string $id): void
    {
        Auth::requireLogin();
        Notification::markRead((int) $id, Auth::userId());
        $this->json(200, ['success' => true]);
    }

    private function json(int $status, array $data): void
    {
        http_response_code($status);
        header('Content-Type: application/json');
        echo json_encode($data);
    }
}
