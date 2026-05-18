<?php
header('Content-Type: application/json');

$notesFile = 'notes.json';
$notes = [];

if (file_exists($notesFile)) {
    $json = file_get_contents($notesFile);
    $notes = json_decode($json, true) ?: [];
}

echo json_encode(['status' => 'success', 'notes' => $notes]);
?>
