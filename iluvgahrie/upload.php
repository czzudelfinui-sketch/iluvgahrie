<?php
header('Content-Type: application/json');

$uploadDir = 'uploads/';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_FILES['photo'])) {
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/ogg'];
        $uploadedFiles = [];
        $errors = [];
        $allowed_extensions = ['jpg', 'jpeg', 'png', 'gif', 'mp4', 'webm', 'ogg', 'mp3', 'm4a', 'wav'];

        $files = $_FILES['photo'];
        $isMultiple = is_array($files['name']);
        $count = $isMultiple ? count($files['name']) : 1;

        for ($i = 0; $i < $count; $i++) {
            $error = $isMultiple ? $files['error'][$i] : $files['error'];

            if ($error === UPLOAD_ERR_OK) {
                $fileTmpPath = $isMultiple ? $files['tmp_name'][$i] : $files['tmp_name'];
                $fileName = $isMultiple ? $files['name'][$i] : $files['name'];
                $fileType = $isMultiple ? $files['type'][$i] : $files['type'];

                if (in_array($fileType, $allowedTypes)) {
                    $newFileName = uniqid() . '_' . basename($fileName);
                    $destPath = $uploadDir . $newFileName;

                    if (move_uploaded_file($fileTmpPath, $destPath)) {
                        $uploadedFiles[] = $newFileName;
                    } else {
                        $errors[] = "Error moving file: $fileName";
                    }
                } else {
                    $errors[] = "Invalid type for file: $fileName";
                }
            } else if ($error !== UPLOAD_ERR_NO_FILE) {
                $errors[] = "Error uploading file index $i";
            }
        }

        if (count($uploadedFiles) > 0) {
            echo json_encode(['status' => 'success', 'message' => count($uploadedFiles) . ' file(s) uploaded successfully.', 'files' => $uploadedFiles, 'errors' => $errors]);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'No valid files were uploaded.', 'errors' => $errors]);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'No file uploaded or upload error occurred.']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
}
?>