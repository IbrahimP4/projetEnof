-- ============================================================
-- GED ENOF - Additional migrations
-- Favorites, Soft Delete, Notifications
-- ============================================================

-- Add soft delete column to documents
ALTER TABLE `documents` ADD COLUMN `deleted_at` DATETIME DEFAULT NULL;
ALTER TABLE `documents` ADD INDEX `idx_deleted` (`deleted_at`);

-- Favorites table
CREATE TABLE IF NOT EXISTS `favorites` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY,
    `user_id`     INT NOT NULL,
    `document_id` INT NOT NULL,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`document_id`) REFERENCES `documents`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_fav` (`user_id`, `document_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Notifications table
CREATE TABLE IF NOT EXISTS `notifications` (
    `id`          INT AUTO_INCREMENT PRIMARY KEY,
    `user_id`     INT NOT NULL,
    `type`        VARCHAR(50) NOT NULL,
    `message`     VARCHAR(500) NOT NULL,
    `target_type` VARCHAR(50) DEFAULT NULL,
    `target_id`   INT DEFAULT NULL,
    `is_read`     TINYINT(1) NOT NULL DEFAULT 0,
    `created_at`  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_notif_user` (`user_id`, `is_read`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
