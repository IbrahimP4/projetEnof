<?php $pageTitle = 'Connexion'; ?>
<?php require dirname(__DIR__) . '/layouts/header.php'; ?>

<div class="auth-container">
    <h1>Connexion</h1>

    <?php if (!empty($error)): ?>
        <div class="alert alert-error"><?= htmlspecialchars($error) ?></div>
    <?php endif; ?>

    <form method="POST" action="/login" class="form">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($_SESSION['csrf_token']) ?>">

        <div class="form-group">
            <label for="email">Adresse email</label>
            <input type="email" id="email" name="email" required autofocus
                   value="<?= htmlspecialchars($_POST['email'] ?? '') ?>">
        </div>

        <div class="form-group">
            <label for="password">Mot de passe</label>
            <input type="password" id="password" name="password" required>
        </div>

        <button type="submit" class="btn btn-primary">Se connecter</button>
    </form>

    <p class="auth-link">Pas de compte ? <a href="/register">S'inscrire</a></p>
</div>

<?php require dirname(__DIR__) . '/layouts/footer.php'; ?>
