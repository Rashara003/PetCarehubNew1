-- database.sql
-- Create Database
CREATE DATABASE IF NOT EXISTS `pet_care_hub` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `pet_care_hub`;

-- 1. roles Table
CREATE TABLE IF NOT EXISTS `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- 2. users Table
CREATE TABLE IF NOT EXISTS `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `role_id` INT NOT NULL,
    `email` VARCHAR(255) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `status` ENUM('active', 'inactive', 'locked') DEFAULT 'active',
    `failed_login_attempts` INT DEFAULT 0,
    `last_failed_login` DATETIME NULL,
    `lock_expires_at` DATETIME NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. veterinarians Table
CREATE TABLE IF NOT EXISTS `veterinarians` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL UNIQUE,
    `qualification` VARCHAR(255) NOT NULL,
    `experience_years` INT NOT NULL,
    `specialization` VARCHAR(255) NOT NULL,
    `photo_path` VARCHAR(255) NULL,
    `bio` TEXT NULL,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. pets Table
CREATE TABLE IF NOT EXISTS `pets` (
    `id` VARCHAR(50) PRIMARY KEY, -- Auto-generated code like PET-123456
    `owner_id` INT NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `species` VARCHAR(100) NOT NULL,
    `breed` VARCHAR(100) NOT NULL,
    `age_years` INT NOT NULL,
    `age_months` INT NOT NULL,
    `gender` ENUM('Male', 'Female', 'Neutered Male', 'Spayed Female') NOT NULL,
    `weight` DECIMAL(5,2) NOT NULL,
    `medical_conditions` TEXT NULL,
    `status` ENUM('active', 'inactive') DEFAULT 'active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. pet_photos Table
CREATE TABLE IF NOT EXISTS `pet_photos` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` VARCHAR(50) NOT NULL,
    `photo_path` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. schedules Table (Work day schedule templates for doctors)
CREATE TABLE IF NOT EXISTS `schedules` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `veterinarian_id` INT NOT NULL,
    `day_of_week` TINYINT NOT NULL COMMENT '1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday, 6=Saturday, 7=Sunday',
    `start_time` TIME NOT NULL,
    `end_time` TIME NOT NULL,
    `break_start` TIME NULL,
    `break_end` TIME NULL,
    `slot_duration` INT DEFAULT 30 COMMENT 'In minutes',
    `max_appointments` INT DEFAULT 10,
    `is_active` BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (`veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `vet_day_schedule` (`veterinarian_id`, `day_of_week`)
) ENGINE=InnoDB;

-- 7. blocked_dates Table (Dates veterinarians are unavailable)
CREATE TABLE IF NOT EXISTS `blocked_dates` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `veterinarian_id` INT NOT NULL,
    `blocked_date` DATE NOT NULL,
    `reason` VARCHAR(255) NULL,
    FOREIGN KEY (`veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `vet_blocked_date` (`veterinarian_id`, `blocked_date`)
) ENGINE=InnoDB;

-- 8. appointment_status Table
CREATE TABLE IF NOT EXISTS `appointment_status` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- 9. appointments Table
CREATE TABLE IF NOT EXISTS `appointments` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `appointment_number` VARCHAR(50) NOT NULL UNIQUE, -- E.g. APPT-123456
    `pet_id` VARCHAR(50) NOT NULL,
    `veterinarian_id` INT NOT NULL,
    `appointment_date` DATE NOT NULL,
    `appointment_time` TIME NOT NULL,
    `appointment_type` VARCHAR(100) NOT NULL, -- E.g. General Checkup, Vaccination, Surgery
    `notes` TEXT NULL,
    `status_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`status_id`) REFERENCES `appointment_status` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 10. medical_records Table
CREATE TABLE IF NOT EXISTS `medical_records` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` VARCHAR(50) NOT NULL,
    `veterinarian_id` INT NOT NULL,
    `appointment_id` INT NULL,
    `examination_findings` TEXT NOT NULL,
    `diagnosis` TEXT NOT NULL,
    `treatment_plan` TEXT NOT NULL,
    `notes` TEXT NULL,
    `version` INT DEFAULT 1,
    `parent_record_id` INT NULL, -- Versioning tracking
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `created_by` INT NOT NULL,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE RESTRICT,
    FOREIGN KEY (`appointment_id`) REFERENCES `appointments` (`id`) ON DELETE SET NULL,
    FOREIGN KEY (`parent_record_id`) REFERENCES `medical_records` (`id`) ON DELETE SET NULL,
    FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 11. prescriptions Table (Multiple prescription items per medical record)
CREATE TABLE IF NOT EXISTS `prescriptions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `medical_record_id` INT NOT NULL,
    `medication_name` VARCHAR(255) NOT NULL,
    `dosage` VARCHAR(100) NOT NULL,
    `frequency` VARCHAR(100) NOT NULL,
    `duration` VARCHAR(100) NOT NULL,
    `instructions` TEXT NULL,
    FOREIGN KEY (`medical_record_id`) REFERENCES `medical_records` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. vaccinations Table
CREATE TABLE IF NOT EXISTS `vaccinations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_id` VARCHAR(50) NOT NULL,
    `veterinarian_id` INT NOT NULL,
    `vaccine_name` VARCHAR(255) NOT NULL,
    `manufacturer` VARCHAR(255) NOT NULL,
    `batch_number` VARCHAR(100) NOT NULL,
    `administered_date` DATE NOT NULL,
    `next_due_date` DATE NOT NULL,
    `injection_site` VARCHAR(100) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 13. emergency_alerts Table
CREATE TABLE IF NOT EXISTS `emergency_alerts` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `pet_owner_id` INT NOT NULL,
    `pet_id` VARCHAR(50) NULL,
    `severity` ENUM('Critical', 'High', 'Moderate') NOT NULL,
    `status` ENUM('Pending', 'Acknowledged', 'In Progress', 'Resolved') DEFAULT 'Pending',
    `description` TEXT NOT NULL,
    `contact_number` VARCHAR(20) NOT NULL,
    `assigned_veterinarian_id` INT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`pet_owner_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE SET NULL,
    FOREIGN KEY (`assigned_veterinarian_id`) REFERENCES `veterinarians` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 14. emergency_media Table
CREATE TABLE IF NOT EXISTS `emergency_media` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `alert_id` INT NOT NULL,
    `media_path` VARCHAR(255) NOT NULL,
    `media_type` ENUM('image', 'video') NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`alert_id`) REFERENCES `emergency_alerts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 15. notifications Table
CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `type` VARCHAR(50) NOT NULL, -- e.g. appointment_confirmation, vaccine_reminder, emergency_update
    `is_read` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 16. notification_settings Table
CREATE TABLE IF NOT EXISTS `notification_settings` (
    `user_id` INT PRIMARY KEY,
    `email_appointments` BOOLEAN DEFAULT TRUE,
    `email_vaccinations` BOOLEAN DEFAULT TRUE,
    `email_emergencies` BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 17. blogs Table
CREATE TABLE IF NOT EXISTS `blogs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL UNIQUE,
    `content` LONGTEXT NOT NULL,
    `summary` TEXT NOT NULL,
    `author_id` INT NOT NULL,
    `image_path` VARCHAR(255) NULL,
    `status` ENUM('draft', 'published') DEFAULT 'draft',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`author_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 18. reviews Table
CREATE TABLE IF NOT EXISTS `reviews` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `rating` TINYINT NOT NULL CHECK (`rating` >= 1 AND `rating` <= 5),
    `comment` TEXT NOT NULL,
    `status` ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 19. audit_logs Table
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL, -- Can be null for system actions or anonymous actions
    `role` VARCHAR(50) NULL,
    `action` VARCHAR(255) NOT NULL,
    `ip_address` VARCHAR(45) NOT NULL,
    `previous_values` JSON NULL,
    `updated_values` JSON NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 20. password_resets Table
CREATE TABLE IF NOT EXISTS `password_resets` (
    `email` VARCHAR(255) NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `expires_at` DATETIME NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`email`)
) ENGINE=InnoDB;


-- ==========================================
-- SEED DATA
-- ==========================================

-- Insert Roles
INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'Admin'),
(2, 'Veterinarian'),
(3, 'Pet Owner'),
(4, 'Visitor');

-- Insert Appointment Statuses
INSERT INTO `appointment_status` (`id`, `name`) VALUES
(1, 'Scheduled'),
(2, 'Completed'),
(3, 'Cancelled'),
(4, 'No Show');

-- Insert Initial Users (Default password is 'Admin@123' -> bcrypt hash)
-- Hashed using PASSWORD_BCRYPT inside PHP: $2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu
INSERT INTO `users` (`id`, `role_id`, `email`, `password`, `first_name`, `last_name`, `phone`, `status`) VALUES
(1, 1, 'admin@petcarehub.com', '$2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu', 'System', 'Admin', '+1234567890', 'active'),
(2, 2, 'dr.smith@petcarehub.com', '$2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu', 'Sarah', 'Smith', '+1234567891', 'active'),
(3, 2, 'dr.davis@petcarehub.com', '$2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu', 'Robert', 'Davis', '+1234567892', 'active'),
(4, 2, 'dr.patel@petcarehub.com', '$2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu', 'Amit', 'Patel', '+1234567893', 'active'),
(5, 3, 'owner@gmail.com', '$2y$10$w09ZJ6uQxIuR2M/sZk3SgO6vKz/oY370Yx52lH/48p6l0nL6cZfGu', 'John', 'Doe', '+1987654321', 'active');

-- Insert Notification Settings for seed users
INSERT INTO `notification_settings` (`user_id`, `email_appointments`, `email_vaccinations`, `email_emergencies`) VALUES
(1, TRUE, TRUE, TRUE),
(2, TRUE, TRUE, TRUE),
(3, TRUE, TRUE, TRUE),
(4, TRUE, TRUE, TRUE),
(5, TRUE, TRUE, TRUE);

-- Insert Veterinarians Specific Details
INSERT INTO `veterinarians` (`id`, `user_id`, `qualification`, `experience_years`, `specialization`, `photo_path`, `bio`) VALUES
(1, 2, 'DVM, Cornell University', 8, 'Small Animal Surgery & Care', 'dr_sarah_smith.jpg', 'Dr. Sarah Smith has over 8 years of experience caring for domestic pets, specializing in complex surgical operations and soft tissue repair.'),
(2, 3, 'DVM, PhD, UC Davis', 12, 'Veterinary Internal Medicine', 'dr_robert_davis.jpg', 'Dr. Robert Davis is a double-certified medicine expert focused on complex disease diagnoses, cardiac pathology, and senior dog/cat health.'),
(3, 4, 'DVM, Royal Veterinary College', 6, 'Exotic Pets & Emergency Care', 'dr_amit_patel.jpg', 'Dr. Amit Patel specializes in avian, reptile, and small mammal medicine. He heads our 24/7 critical emergency response wing.');

-- Insert Default Schedules for Vets (Monday to Friday, 9:00 AM - 5:00 PM, Break 12:00 PM - 1:00 PM)
INSERT INTO `schedules` (`veterinarian_id`, `day_of_week`, `start_time`, `end_time`, `break_start`, `break_end`, `slot_duration`, `max_appointments`) VALUES
(1, 1, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(1, 2, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(1, 3, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(1, 4, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(1, 5, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),

(2, 1, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(2, 2, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(2, 3, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(2, 4, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(2, 5, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),

(3, 1, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(3, 2, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(3, 3, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(3, 4, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14),
(3, 5, '09:00:00', '17:00:00', '12:00:00', '13:00:00', 30, 14);

-- Insert Sample Blogs
INSERT INTO `blogs` (`id`, `title`, `slug`, `summary`, `content`, `author_id`, `image_path`, `status`) VALUES
(1, 'Essential Vaccines Every Puppy Needs', 'essential-vaccines-puppy', 'Understanding the timing and necessity of early stage immunization.', '<p>Bringing home a new puppy is an exciting milestone, but it also comes with several medical responsibilities. Keeping your pet protected against highly contagious viruses like Parvovirus, Distemper, and Rabies is one of the most critical steps you can take...</p><h4>Core vs Non-Core Vaccines</h4><p>Core vaccines are vital to all dogs and protect against diseases that are severe or widespread. Non-core vaccines are recommended based on exposure risks like visiting boarding kennels or heavily wooded areas.</p>', 1, 'blog_puppy_vaccines.jpg', 'published'),
(2, 'Identifying Pain Signals in Felines', 'identifying-pain-signals-cats', 'Cats are notorious for hiding their pain. Learn the subtle markers to watch for.', '<p>Unlike dogs, who often whine or vocalize when in pain, cats possess a survival instinct to mask vulnerability or sickness. This makes recognizing pain in cats quite challenging for most owners...</p><h4>Signs of Feline Pain</h4><ul><li>Changes in grooming (neglecting coat or over-grooming specific spots)</li><li>Hiding in unusual, dark places</li><li>Changes in posture (hunched back, tightly tucked paws)</li><li>Aggression when touched</li></ul>', 1, 'blog_cat_pain.jpg', 'published');

-- Insert Sample Reviews
INSERT INTO `reviews` (`user_id`, `rating`, `comment`, `status`) VALUES
(5, 5, 'The Symptom Checker helped me realize my puppy needed prompt attention. Dr. Smith was wonderful and did a surgical procedure that went perfectly. Truly a premium hospital!', 'approved'),
(5, 4, 'Excellent service and quick scheduling. The emergency alerts are handled with utmost urgency. Highly recommended!', 'approved');
