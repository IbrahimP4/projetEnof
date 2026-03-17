<div class="page-header">
    <h1><?= htmlspecialchars($pageTitle) ?></h1>
    <?php if (Auth::hasPermission('upload')): ?>
        <a href="/documents/upload" class="btn btn-primary">Téléverser</a>
    <?php endif; ?>
</div>

<!-- Search bar -->
<form method="GET" action="/documents/search" class="search-form">
    <div class="search-bar">
        <input type="text" name="q" placeholder="Rechercher un document..."
               value="<?= htmlspecialchars($_GET['q'] ?? '') ?>">
        <button type="submit" class="btn">Rechercher</button>
    </div>

    <div class="search-filters">
        <select name="type">
            <option value="">Tous les types</option>
            <option value="application/pdf" <?= ($_GET['type'] ?? '') === 'application/pdf' ? 'selected' : '' ?>>PDF</option>
            <option value="application/vnd.openxmlformats-officedocument.wordprocessingml.document" <?= ($_GET['type'] ?? '') === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ? 'selected' : '' ?>>Word</option>
            <option value="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" <?= ($_GET['type'] ?? '') === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ? 'selected' : '' ?>>Excel</option>
            <option value="image/jpeg" <?= ($_GET['type'] ?? '') === 'image/jpeg' ? 'selected' : '' ?>>Image</option>
        </select>

        <select name="category">
            <option value="">Toutes les catégories</option>
            <?php foreach ($categories as $cat): ?>
                <option value="<?= $cat['id'] ?>" <?= ($_GET['category'] ?? '') == $cat['id'] ? 'selected' : '' ?>>
                    <?= htmlspecialchars($cat['name']) ?>
                </option>
            <?php endforeach; ?>
        </select>

        <input type="date" name="date_from" value="<?= htmlspecialchars($_GET['date_from'] ?? '') ?>" placeholder="Du">
        <input type="date" name="date_to" value="<?= htmlspecialchars($_GET['date_to'] ?? '') ?>" placeholder="Au">
    </div>
</form>

<!-- Document list -->
<?php if (empty($documents)): ?>
    <div class="empty-state">
        <p>Aucun document trouvé.</p>
    </div>
<?php else: ?>
    <div class="document-grid">
        <?php foreach ($documents as $doc): ?>
            <div class="document-card">
                <div class="document-icon"><?= strtoupper(pathinfo($doc['file_path'], PATHINFO_EXTENSION)) ?></div>
                <div class="document-info">
                    <h3><a href="/documents/show/<?= $doc['id'] ?>"><?= htmlspecialchars($doc['title']) ?></a></h3>
                    <p class="document-meta">
                        <?= htmlspecialchars($doc['uploader_name']) ?> —
                        <?= date('d/m/Y H:i', strtotime($doc['created_at'])) ?> —
                        <?= formatFileSize($doc['file_size']) ?>
                    </p>
                    <?php if (!empty($doc['description'])): ?>
                        <p class="document-desc"><?= htmlspecialchars(mb_substr($doc['description'], 0, 100)) ?>...</p>
                    <?php endif; ?>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<?php
function formatFileSize(int $bytes): string {
    if ($bytes >= 1048576) return round($bytes / 1048576, 1) . ' Mo';
    if ($bytes >= 1024) return round($bytes / 1024, 1) . ' Ko';
    return $bytes . ' o';
}
?>
