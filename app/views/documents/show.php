<div class="page-header">
    <h1><?= htmlspecialchars($document['title']) ?></h1>
    <div class="page-actions">
        <a href="/documents/download/<?= $document['id'] ?>" class="btn btn-primary">Télécharger</a>
        <?php if (Auth::hasPermission('edit')): ?>
            <a href="/documents/edit/<?= $document['id'] ?>" class="btn">Modifier</a>
        <?php endif; ?>
        <?php if (Auth::hasPermission('delete')): ?>
            <form method="POST" action="/documents/delete/<?= $document['id'] ?>" class="inline-form"
                  onsubmit="return confirm('Supprimer ce document ?')">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                <button type="submit" class="btn btn-danger">Supprimer</button>
            </form>
        <?php endif; ?>
    </div>
</div>

<div class="document-detail">
    <div class="detail-section">
        <h2>Informations</h2>
        <table class="detail-table">
            <tr><th>Type</th><td><?= htmlspecialchars($document['file_type']) ?></td></tr>
            <tr><th>Taille</th><td><?= formatFileSize($document['file_size']) ?></td></tr>
            <tr><th>Uploadé par</th><td><?= htmlspecialchars($document['uploader_name']) ?></td></tr>
            <tr><th>Date de création</th><td><?= date('d/m/Y H:i', strtotime($document['created_at'])) ?></td></tr>
            <tr><th>Dernière modification</th><td><?= date('d/m/Y H:i', strtotime($document['updated_at'])) ?></td></tr>
            <?php if (!empty($document['description'])): ?>
                <tr><th>Description</th><td><?= nl2br(htmlspecialchars($document['description'])) ?></td></tr>
            <?php endif; ?>
        </table>

        <?php if (!empty($categories)): ?>
            <div class="tags">
                <?php foreach ($categories as $cat): ?>
                    <span class="tag"><?= htmlspecialchars($cat['name']) ?></span>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </div>

    <!-- Version history -->
    <div class="detail-section">
        <h2>Historique des versions</h2>

        <?php if (Auth::hasPermission('edit')): ?>
            <form method="POST" action="/documents/version/<?= $document['id'] ?>" enctype="multipart/form-data" class="version-form">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                <div class="form-row">
                    <input type="file" name="file" required>
                    <input type="text" name="comment" placeholder="Commentaire de version">
                    <button type="submit" class="btn">Ajouter une version</button>
                </div>
            </form>
        <?php endif; ?>

        <table class="data-table">
            <thead>
                <tr>
                    <th>Version</th>
                    <th>Par</th>
                    <th>Commentaire</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($versions as $version): ?>
                    <tr>
                        <td>v<?= $version['version_number'] ?></td>
                        <td><?= htmlspecialchars($version['uploader_name']) ?></td>
                        <td><?= htmlspecialchars($version['comment'] ?? '') ?></td>
                        <td><?= date('d/m/Y H:i', strtotime($version['created_at'])) ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

<?php
if (!function_exists('formatFileSize')) {
    function formatFileSize(int $bytes): string {
        if ($bytes >= 1048576) return round($bytes / 1048576, 1) . ' Mo';
        if ($bytes >= 1024) return round($bytes / 1024, 1) . ' Ko';
        return $bytes . ' o';
    }
}
?>
