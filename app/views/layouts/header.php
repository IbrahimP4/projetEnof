<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($pageTitle ?? 'GED ENOF') ?> — GED ENOF</title>
    <link rel="stylesheet" href="/css/style.css">
</head>
<body>
    <nav class="navbar">
        <div class="navbar-brand">
            <a href="/documents">GED ENOF</a>
        </div>
        <?php if (Auth::check()): ?>
        <ul class="navbar-menu">
            <li><a href="/documents">Documents</a></li>
            <li><a href="/folders">Dossiers</a></li>
            <li><a href="/documents/search">Recherche</a></li>
            <?php if (Auth::hasPermission('upload')): ?>
            <li><a href="/documents/upload">Téléverser</a></li>
            <?php endif; ?>
            <?php if (Auth::isAdmin()): ?>
            <li><a href="/admin">Admin</a></li>
            <?php endif; ?>
        </ul>
        <div class="navbar-user">
            <span><?= htmlspecialchars($_SESSION['user_name'] ?? '') ?></span>
            <a href="/logout" class="btn btn-sm">Déconnexion</a>
        </div>
        <?php endif; ?>
    </nav>

    <main class="container">
        <?php if (!empty($_SESSION['error'])): ?>
            <div class="alert alert-error"><?= htmlspecialchars($_SESSION['error']) ?></div>
            <?php unset($_SESSION['error']); ?>
        <?php endif; ?>
        <?php if (!empty($_SESSION['success'])): ?>
            <div class="alert alert-success"><?= htmlspecialchars($_SESSION['success']) ?></div>
            <?php unset($_SESSION['success']); ?>
        <?php endif; ?>
