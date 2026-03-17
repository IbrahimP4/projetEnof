<div class="page-header">
    <h1>Journal d'activité</h1>
    <a href="/admin" class="btn">Retour au tableau de bord</a>
</div>

<table class="data-table">
    <thead>
        <tr>
            <th>Date</th>
            <th>Utilisateur</th>
            <th>Action</th>
            <th>Type</th>
            <th>ID Cible</th>
        </tr>
    </thead>
    <tbody>
        <?php foreach ($logs as $log): ?>
            <tr>
                <td><?= date('d/m/Y H:i:s', strtotime($log['created_at'])) ?></td>
                <td><?= htmlspecialchars($log['user_name']) ?></td>
                <td><?= htmlspecialchars($log['action']) ?></td>
                <td><?= htmlspecialchars($log['target_type']) ?></td>
                <td><?= $log['target_id'] ?></td>
            </tr>
        <?php endforeach; ?>
    </tbody>
</table>
