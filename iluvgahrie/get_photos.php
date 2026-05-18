<?php
header('Content-Type: application/json');

$uploadDir = 'uploads/';
$photos = [];

if (is_dir($uploadDir)) {
    $files = scandir($uploadDir);
    $filesWithTime = [];
    foreach ($files as $file) {
        if ($file !== '.' && $file !== '..') {
            $filePath = $uploadDir . $file;
            // Ensure it's a file and an image extension
            $ext = strtolower(pathinfo($filePath, PATHINFO_EXTENSION));
            if (is_file($filePath) && in_array($ext, ['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'webm', 'ogg'])) {
                // Ignore the background picture so it doesn't show in the gallery
                if ($file !== 'thumb-1920-1382584.png' && $file !== 'bg.jpg' && $file !== 'bg.png') {
                    $filesWithTime[$file] = filemtime($filePath);
                }
            }
        }
    }
    // Sort newest first
    arsort($filesWithTime);
    $photos = array_keys($filesWithTime);
}

echo json_encode(['status' => 'success', 'photos' => array_values($photos)]);
?>