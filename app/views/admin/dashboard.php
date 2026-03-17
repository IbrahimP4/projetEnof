<div class="page-header">
    <h1>Tableau de bord</h1>
</div>

<div class="stats-grid">
    <div class="stat-card">
        <div class="stat-value"><?= $stats['documents'] ?></div>
        <div class="stat-label">Documents</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= $stats['users'] ?></div>
        <div class="stat-label">Utilisateurs</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= $stats['folders'] ?></div>
        <div class="stat-label">Dossiers</div>
    </div>
    <div class="stat-card">
        <div class="stat-value"><?= formatSize($stats['total_size']) ?></div>
        <div class="stat-label">Espace utilisé</div>
    </div>
</div>

<div class="admin-panels">
    <div class="panel">
        <h2>Documents récents</h2>
        <table class="data-table">
            <thead><tr><th>Titre</th><th>Par</th><th>Date</th></tr></thead>
            <tbody>
                <?php foreach ($recentDocs as $doc): ?>
                    <tr>
                        <td><a href="/documents/show/<?= $doc['id'] ?>"><?= htmlspecialchars($doc['title']) ?></a></td>
                        <td><?= htmlspecialchars($doc['uploader_name']) ?></td>
                        <td><?= date('d/m/Y H:i', strtotime($doc['created_at'])) ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>

    <div class="panel">
        <h2>Activité récente</h2>
        <table class="data-table">
            <thead><tr><th>Utilisateur</th><th>Action</th><th>Date</th></tr></thead>
            <tbody>
                <?php foreach ($recentLogs as $log): ?>
                    <tr>
                        <td><?= htmlspecialchars($log['user_name']) ?></td>
                        <td><?= htmlspecialchars($log['action']) ?> (<?= htmlspecialchars($log['target_type']) ?> #<?= $log['target_id'] ?>)</td>
                        <td><?= date('d/m/Y H:i', strtotime($log['created_at'])) ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
        <a href="/admin/logs" class="btn btn-sm">Voir tout</a>
    </div>
</div>

<div class="admin-nav">
    <a href="/admin/users" class="btn btn-primary">Gérer les utilisateurs</a>
    <a href="/admin/logs" class="btn">Journal d'activité</a>
</div>

<?php
function formatSize(int $bytes): string {
    if ($bytes >= 1073741824) return round($bytes / 1073741824, 1) . ' Go';
    if ($bytes >= 1048576) return round($bytes / 1048576, 1) . ' Mo';
    if ($bytes >= 1024) return round($bytes / 1024, 1) . ' Ko';
    return $bytes . ' o';
}
?>
