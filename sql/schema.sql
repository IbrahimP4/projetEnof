-- ============================================================
-- GED ENOF - Database Schema
-- 11 tables covering all application features
-- Compatible with MySQL 8+ / MariaDB 10.4+
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- -----------------------------------------------------------
-- Roles: admin, editor, viewer
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
    `id`   INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `roles` (`name`) VALUES ('admin'), ('editor'), ('viewer');

-- -----------------------------------------------------------
-- Permissions: granular access rights
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `permissions` (
    `id`   INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `permissions` (`name`) VALUES
    ('upload'), ('download'), ('delete'), ('edit'),
    ('manage_users'), ('manage_folders'), ('view_logs');

-- -----------------------------------------------------------
-- Role-Permission mapping (many-to-many)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `role_permissions` (
    `role_id`       INT NOT NULL,
    `permission_id` INT NOT NULL,
    PRIMARY KEY (`role_id`, `permission_id`),
    FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`permission_id`) REFERENCES `permissions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Admin gets all permissions
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id FROM `roles` r, `permissions` p WHERE r.name = 'admin';

-- Editor gets upload, download, edit
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id FROM `roles` r, `permissions` p
WHERE r.name = 'editor' AND p.name IN ('upload', 'download', 'edit');

-- Viewer gets download only
INSERT INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.id, p.id FROM `roles` r, `permissions` p
WHERE r.name = 'viewer' AND p.name = 'download';

-- -----------------------------------------------------------
-- Users
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
    `id`            INT AUTO_INCREMENT PRIMARY KEY,
    `name`          VARCHAR(100) NOT NULL,
    `email`         VARCHAR(150) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role_id`       INT NOT NULL DEFAULT 3,
    `created_at`    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default admin account (password: admin123 — change immediately)
INSERT INTO `users` (`name`, `email`, `password_hash`, `role_id`) VALUES
    ('Administrateur', 'admin@enof.dz', '$2y$12$1pMVZeWO4l3eNN6gllips.NqQjB1BUwEYTeDQjFVhoQXDSDlViySq', 1);

-- -----------------------------------------------------------
-- Folders (recursive hierarchy via parent_id)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `folders` (
    `id`         INT AUTO_INCREMENT PRIMARY KEY,
    `name`       VARCHAR(150) NOT NULL,
    `parent_id`  INT DEFAULT NULL,
    `created_by` INT NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`parent_id`) REFERENCES `folders`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Categories
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
    `id`   INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `categories` (`name`) VALUES
    ('Rapports'), ('Contrats'), ('Factures'), ('Correspondance'), ('Techniques'), ('RH');

-- -----------------------------------------------------------
-- Documents
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `documents` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY,
    `title`       VARCHAR(200) NOT NULL,
    `description` TEXT,
    `file_path`   VARCHAR(500) NOT NULL,
    `file_type`   VARCHAR(50) NOT NULL,
    `file_size`   INT NOT NULL,
    `folder_id`   INT DEFAULT NULL,
    `uploaded_by` INT NOT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`folder_id`) REFERENCES `folders`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`uploaded_by`) REFERENCES `users`(`id`),
    INDEX `idx_documents_title` (`title`),
    INDEX `idx_documents_type` (`file_type`),
    INDEX `idx_documents_folder` (`folder_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Document versions (full version history)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `document_versions` (
    `id`             INT AUTO_INCREMENT PRIMARY KEY,
    `document_id`    INT NOT NULL,
    `version_number` INT NOT NULL,
    `file_path`      VARCHAR(500) NOT NULL,
    `uploaded_by`    INT NOT NULL,
    `comment`        TEXT,
    `created_at`     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`uploaded_by`) REFERENCES `users`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Document-Category mapping (many-to-many)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `document_categories` (
    `document_id` INT NOT NULL,
    `category_id` INT NOT NULL,
    PRIMARY KEY (`document_id`, `category_id`),
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Document access control (per-user permissions)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `document_access` (
    `id`               INT AUTO_INCREMENT PRIMARY KEY,
    `document_id`      INT NOT NULL,
    `user_id`          INT NOT NULL,
    `permission_level` ENUM('read', 'write', 'admin') NOT NULL DEFAULT 'read',
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_doc_user` (`document_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Activity logs (full audit trail)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `activity_logs` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY,
    `user_id`     INT NOT NULL,
    `action`      VARCHAR(50) NOT NULL,
    `target_type` VARCHAR(50) NOT NULL,
    `target_id`   INT NOT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`),
    INDEX `idx_logs_user` (`user_id`),
    INDEX `idx_logs_date` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -----------------------------------------------------------
-- Auth tokens (Bearer token authentication for API)
-- -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS `auth_tokens` (
    `id`         INT AUTO_INCREMENT PRIMARY KEY,
    `user_id`    INT NOT NULL,
    `token`      VARCHAR(64) NOT NULL UNIQUE,
    `expires_at` DATETIME NOT NULL,
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_token` (`token`),
    INDEX `idx_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
