<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $text = $_POST['text'] ?? '';
    $author = $_POST['author'] ?? '';
    $color = $_POST['color'] ?? 'pastel-pink';
    $hasAudio = isset($_FILES['audio']) && $_FILES['audio']['error'] === UPLOAD_ERR_OK;

    // Allow either text or audio
    if (empty($text) && !$hasAudio) {
        echo json_encode(['status' => 'error', 'message' => 'Missing text or audio.']);
        exit;
    }
    if (empty($author)) {
        echo json_encode(['status' => 'error', 'message' => 'Missing author field.']);
        exit;
    }

    $file = 'notes.json';
    $notes = [];

    if (file_exists($file)) {
        $content = file_get_contents($file);
        $notes = json_decode($content, true) ?? [];
    }

    $audioFile = null;
    
    // Handle audio file upload
    if (isset($_FILES['audio']) && $_FILES['audio']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = 'uploads/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $fileTmpPath = $_FILES['audio']['tmp_name'];
        $fileName = $_FILES['audio']['name'];
        $fileType = $_FILES['audio']['type'];

        // Check if it's an audio file
        $allowedAudioTypes = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/webm'];
        $ext = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
        $allowedExt = ['mp3', 'wav', 'm4a', 'ogg', 'webm'];

        if (in_array($ext, $allowedExt)) {
            $newFileName = uniqid() . '_' . basename($fileName);
            $destPath = $uploadDir . $newFileName;

            if (move_uploaded_file($fileTmpPath, $destPath)) {
                $audioFile = $newFileName;
            }
        }
    }

    $newNote = [
        'timestamp' => time(),
        'text' => htmlspecialchars($text, ENT_QUOTES, 'UTF-8'),
        'author' => htmlspecialchars($author, ENT_QUOTES, 'UTF-8'),
        'color' => htmlspecialchars($color, ENT_QUOTES, 'UTF-8')
    ];

    if ($audioFile) {
        $newNote['audio'] = $audioFile;
    }

    array_unshift($notes, $newNote);

    if (file_put_contents($file, json_encode($notes, JSON_PRETTY_PRINT))) {
        echo json_encode(['status' => 'success']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to write data to file.']);
    }
    exit;
}
echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
?>