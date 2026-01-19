-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jan 19, 2026 at 07:08 AM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `campus_issue_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `issues`
--

CREATE TABLE `issues` (
  `id` int NOT NULL,
  `reporter_id` int NOT NULL,
  `title` varchar(160) NOT NULL,
  `location` varchar(160) NOT NULL,
  `description` text NOT NULL,
  `photo_path` varchar(255) DEFAULT NULL,
  `after_photo_path` varchar(255) DEFAULT NULL,
  `current_status` enum('submitted','received','in_progress','done') NOT NULL DEFAULT 'submitted',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `issues`
--

INSERT INTO `issues` (`id`, `reporter_id`, `title`, `location`, `description`, `photo_path`, `after_photo_path`, `current_status`, `created_at`, `updated_at`) VALUES
(2, 5, 'rusak', 'koaskdwjenj', 'wejndnwe', '/uploads/img_1768796270153_67db0dc3a3e59.png', NULL, 'in_progress', '2026-01-19 04:17:50', '2026-01-19 04:25:17'),
(3, 7, 'kerusakan fasilitas', 'ruang 1', 'kipas rusak ', '/uploads/img_1768803135352_0e0107177f0da.png', '/uploads/img_1768803226121_428fe456abb4d.png', 'done', '2026-01-19 06:12:15', '2026-01-19 06:13:46');

-- --------------------------------------------------------

--
-- Table structure for table `issue_updates`
--

CREATE TABLE `issue_updates` (
  `id` int NOT NULL,
  `issue_id` int NOT NULL,
  `status` enum('submitted','received','in_progress','done') NOT NULL,
  `note` varchar(255) DEFAULT NULL,
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `issue_updates`
--

INSERT INTO `issue_updates` (`id`, `issue_id`, `status`, `note`, `created_by`, `created_at`) VALUES
(4, 2, 'submitted', 'Laporan dikirim', 5, '2026-01-19 04:17:50'),
(5, 2, 'received', NULL, 3, '2026-01-19 04:24:44'),
(6, 2, 'in_progress', 'prose', 3, '2026-01-19 04:25:17'),
(7, 3, 'submitted', 'Laporan dikirim', 7, '2026-01-19 06:12:15'),
(8, 3, 'received', NULL, 3, '2026-01-19 06:13:05'),
(9, 3, 'in_progress', NULL, 3, '2026-01-19 06:13:23'),
(10, 3, 'done', NULL, 3, '2026-01-19 06:13:32'),
(11, 3, 'done', 'Fasilitas sudah diperbaiki', 3, '2026-01-19 06:13:46');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int NOT NULL,
  `name` varchar(120) NOT NULL,
  `username` varchar(60) NOT NULL,
  `email` varchar(120) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','mahasiswa') NOT NULL DEFAULT 'mahasiswa',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `username`, `email`, `password_hash`, `role`, `created_at`) VALUES
(3, 'Admin Kampus', 'admin', 'admin@kampus.ac.id', '$2b$10$pUJeXl/Gi0I1IbWMFruBF.avmC8es43FA7xqVRvS7ilmuk/FoLt1G', 'admin', '2026-01-19 04:15:22'),
(4, 'Hidayatullah', 'mhs.hidayat', 'mhs@kampus.ac.id', '$2a$10$9tkr2dwzHceh/pZt0s1tSezvUqKxgXq7E6Y5n33dOqvZcN3eyw0wO', 'mahasiswa', '2026-01-19 04:15:22'),
(5, 'adit', 'dit123', NULL, '$2a$10$ttIk8E0pzWDplrZREZvLfeBRp8QxppJzHdzoBFJqMlZyW.rQHTFQa', 'mahasiswa', '2026-01-19 04:16:51'),
(7, 'hassan', 'hasan', 'hasan@gmail.comh', '$2a$10$6zbxijPZX5xKbFXrs6Gcmez2zs7ogdzoIkq8jcKi/VQ86yuxcba/S', 'mahasiswa', '2026-01-19 06:10:52');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `issues`
--
ALTER TABLE `issues`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_issue_status` (`current_status`,`created_at`),
  ADD KEY `idx_issue_reporter` (`reporter_id`,`created_at`);

--
-- Indexes for table `issue_updates`
--
ALTER TABLE `issue_updates`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_update_user` (`created_by`),
  ADD KEY `idx_update_issue` (`issue_id`,`created_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `issues`
--
ALTER TABLE `issues`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `issue_updates`
--
ALTER TABLE `issue_updates`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `issues`
--
ALTER TABLE `issues`
  ADD CONSTRAINT `fk_issue_user` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `issue_updates`
--
ALTER TABLE `issue_updates`
  ADD CONSTRAINT `fk_update_issue` FOREIGN KEY (`issue_id`) REFERENCES `issues` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_update_user` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
