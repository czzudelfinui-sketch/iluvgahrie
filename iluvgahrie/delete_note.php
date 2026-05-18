<?php
header('Content-Type: application/json');

$timestamp = $_POST['timestamp'] ?? '';

if (empty($timestamp)) {
    echo json_encode(['status' => 'error', 'message' => 'Missing parameter']);
    exit;
}

$file = 'notes.json';

if (file_exists($file)) {
    $notes = json_decode(file_get_contents($file), true);
    if (is_array($notes)) {
        $filteredNotes = array_filter($notes, function ($note) use ($timestamp) {
            return (string) $note['timestamp'] !== (string) $timestamp;
        });

        file_put_contents($file, json_encode(array_values($filteredNotes), JSON_PRETTY_PRINT));
        echo json_encode(['status' => 'success']);
        exit;
    }
}

echo json_encode(['status' => 'error', 'message' => 'Note collection storage data not found']);