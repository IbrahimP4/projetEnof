<div class="page-header">
    <h1>Téléverser un document</h1>
</div>

<form method="POST" action="/documents/upload" enctype="multipart/form-data" class="form">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">

    <div class="form-group">
        <label for="title">Titre du document</label>
        <input type="text" id="title" name="title" placeholder="Laissez vide pour utiliser le nom du fichier">
    </div>

    <div class="form-group">
        <label for="description">Description</label>
        <textarea id="description" name="description" rows="3" placeholder="Description optionnelle..."></textarea>
    </div>

    <div class="form-group">
        <label for="file">Fichier</label>
        <input type="file" id="file" name="file" required>
        <small>Types autorisés : PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, JPG, PNG, GIF, ZIP — Max 10 Mo</small>
    </div>

    <div class="form-row">
        <div class="form-group">
            <label for="folder_id">Dossier</label>
            <select id="folder_id" name="folder_id">
                <option value="">Racine</option>
                <?php foreach ($folders as $folder): ?>
                    <option value="<?= $folder['id'] ?>"><?= htmlspecialchars($folder['name']) ?></option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-group">
            <label>Catégories</label>
            <div class="checkbox-group">
                <?php foreach ($categories as $cat): ?>
                    <label class="checkbox-label">
                        <input type="checkbox" name="categories[]" value="<?= $cat['id'] ?>">
                        <?= htmlspecialchars($cat['name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        </div>
    </div>

    <button type="submit" class="btn btn-primary">Téléverser</button>
    <a href="/documents" class="btn">Annuler</a>
</form>
