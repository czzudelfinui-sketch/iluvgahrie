<?php
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['filename'])) {
        // basename() prevents directory traversal attacks
        $filename = basename($_POST['filename']);
        $uploadDir = 'uploads/';
        $filePath = $uploadDir . $filename;

        // Ensure the file exists
        if (file_exists($filePath) && is_file($filePath)) {
            if (unlink($filePath)) {
                echo json_encode(['status' => 'success', 'message' => 'File deleted successfully.']);
            } else {
                echo json_encode(['status' => 'error', 'message' => 'Failed to delete file.']);
            }
        } else {
            echo json_encode(['status' => 'error', 'message' => 'File not found.']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'No filename provided.']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
}
?>
