<div class="page-header">
    <h1>Gestion des utilisateurs</h1>
    <button class="btn btn-primary" onclick="document.getElementById('create-user-form').style.display='block'">
        Nouvel utilisateur
    </button>
</div>

<!-- Create user form -->
<div id="create-user-form" class="panel" style="display: none;">
    <h2>Créer un utilisateur</h2>
    <form method="POST" action="/admin/users/create" class="form">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">

        <div class="form-row">
            <div class="form-group">
                <label>Nom</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" required>
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Mot de passe</label>
                <input type="password" name="password" required minlength="8">
            </div>
            <div class="form-group">
                <label>Rôle</label>
                <select name="role_id">
                    <option value="3">Viewer</option>
                    <option value="2">Editor</option>
                    <option value="1">Admin</option>
                </select>
            </div>
        </div>
        <button type="submit" class="btn btn-primary">Créer</button>
        <button type="button" class="btn" onclick="this.closest('.panel').style.display='none'">Annuler</button>
    </form>
</div>

<!-- Users table -->
<table class="data-table">
    <thead>
        <tr>
            <th>ID</th>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Inscrit le</th>
            <th>Actions</th>
        </tr>
    </thead>
    <tbody>
        <?php foreach ($users as $user): ?>
            <tr>
                <td><?= $user['id'] ?></td>
                <td><?= htmlspecialchars($user['name']) ?></td>
                <td><?= htmlspecialchars($user['email']) ?></td>
                <td><span class="badge badge-<?= $user['role_name'] ?>"><?= htmlspecialchars($user['role_name']) ?></span></td>
                <td><?= date('d/m/Y', strtotime($user['created_at'])) ?></td>
                <td class="actions">
                    <form method="POST" action="/admin/users/edit/<?= $user['id'] ?>" class="inline-form">
                        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                        <select name="role_id" onchange="this.form.submit()">
                            <option value="1" <?= $user['role_id'] == 1 ? 'selected' : '' ?>>Admin</option>
                            <option value="2" <?= $user['role_id'] == 2 ? 'selected' : '' ?>>Editor</option>
                            <option value="3" <?= $user['role_id'] == 3 ? 'selected' : '' ?>>Viewer</option>
                        </select>
                    </form>
                    <?php if ($user['id'] !== Auth::userId()): ?>
                        <form method="POST" action="/admin/users/delete/<?= $user['id'] ?>" class="inline-form"
                              onsubmit="return confirm('Supprimer cet utilisateur ?')">
                            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">
                            <button type="submit" class="btn btn-sm btn-danger">Supprimer</button>
                        </form>
                    <?php endif; ?>
                </td>
            </tr>
        <?php endforeach; ?>
    </tbody>
</table>
