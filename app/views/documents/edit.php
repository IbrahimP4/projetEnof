<div class="page-header">
    <h1>Modifier : <?= htmlspecialchars($document['title']) ?></h1>
</div>

<form method="POST" action="/documents/edit/<?= $document['id'] ?>" class="form">
    <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">

    <div class="form-group">
        <label for="title">Titre</label>
        <input type="text" id="title" name="title" required
               value="<?= htmlspecialchars($document['title']) ?>">
    </div>

    <div class="form-group">
        <label for="description">Description</label>
        <textarea id="description" name="description" rows="3"><?= htmlspecialchars($document['description'] ?? '') ?></textarea>
    </div>

    <div class="form-row">
        <div class="form-group">
            <label for="folder_id">Dossier</label>
            <select id="folder_id" name="folder_id">
                <option value="">Racine</option>
                <?php foreach ($folders as $folder): ?>
                    <option value="<?= $folder['id'] ?>" <?= $document['folder_id'] == $folder['id'] ? 'selected' : '' ?>>
                        <?= htmlspecialchars($folder['name']) ?>
                    </option>
                <?php endforeach; ?>
            </select>
        </div>

        <div class="form-group">
            <label>Catégories</label>
            <div class="checkbox-group">
                <?php foreach ($categories as $cat): ?>
                    <label class="checkbox-label">
                        <input type="checkbox" name="categories[]" value="<?= $cat['id'] ?>"
                            <?= in_array($cat['id'], $docCatIds) ? 'checked' : '' ?>>
                        <?= htmlspecialchars($cat['name']) ?>
                    </label>
                <?php endforeach; ?>
            </div>
        </div>
    </div>

    <button type="submit" class="btn btn-primary">Enregistrer</button>
    <a href="/documents/show/<?= $document['id'] ?>" class="btn">Annuler</a>
</form>
