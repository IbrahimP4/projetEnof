<div class="page-header">
    <h1><?= $currentFolder ? htmlspecialchars($currentFolder['name']) : 'Dossiers' ?></h1>
    <?php if (Auth::hasPermission('manage_folders')): ?>
        <button class="btn btn-primary" onclick="document.getElementById('create-folder-form').style.display='block'">
            Nouveau dossier
        </button>
    <?php endif; ?>
</div>

<!-- Breadcrumb -->
<?php if (!empty($breadcrumb)): ?>
    <nav class="breadcrumb">
        <a href="/folders">Racine</a>
        <?php foreach ($breadcrumb as $crumb): ?>
            <span>/</span>
            <a href="/folders/show/<?= $crumb['id'] ?>"><?= htmlspecialchars($crumb['name']) ?></a>
        <?php endforeach; ?>
    </nav>
<?php endif; ?>

<!-- Create folder form (hidden by default) -->
<div id="create-folder-form" class="form-inline" style="display: none;">
    <form method="POST" action="/folders/create">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
        <input type="hidden" name="parent_id" value="<?= $currentFolder['id'] ?? '' ?>">
        <input type="text" name="name" placeholder="Nom du dossier" required>
        <button type="submit" class="btn btn-primary">Créer</button>
        <button type="button" class="btn" onclick="this.closest('.form-inline').style.display='none'">Annuler</button>
    </form>
</div>

<!-- Folder grid -->
<?php if (!empty($folders)): ?>
    <div class="folder-grid">
        <?php foreach ($folders as $folder): ?>
            <div class="folder-card">
                <a href="/folders/show/<?= $folder['id'] ?>">
                    <div class="folder-icon">&#128193;</div>
                    <span><?= htmlspecialchars($folder['name']) ?></span>
                </a>
                <?php if (Auth::hasPermission('manage_folders')): ?>
                    <div class="folder-actions">
                        <form method="POST" action="/folders/delete/<?= $folder['id'] ?>"
                              onsubmit="return confirm('Supprimer ce dossier et son contenu ?')">
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                            <button type="submit" class="btn btn-sm btn-danger">Supprimer</button>
                        </form>
                    </div>
                <?php endif; ?>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>

<!-- Documents in this folder -->
<?php if (!empty($documents)): ?>
    <h2>Documents</h2>
    <div class="document-grid">
        <?php foreach ($documents as $doc): ?>
            <div class="document-card">
                <div class="document-icon"><?= strtoupper(pathinfo($doc['file_path'], PATHINFO_EXTENSION)) ?></div>
                <div class="document-info">
                    <h3><a href="/documents/show/<?= $doc['id'] ?>"><?= htmlspecialchars($doc['title']) ?></a></h3>
                    <p class="document-meta">
                        <?= htmlspecialchars($doc['uploader_name']) ?> — <?= date('d/m/Y', strtotime($doc['created_at'])) ?>
                    </p>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php elseif (empty($folders)): ?>
    <div class="empty-state">
        <p>Ce dossier est vide.</p>
    </div>
<?php endif; ?>
