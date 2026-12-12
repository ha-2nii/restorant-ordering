<?php
/**
 * Admin Dish Image Upload Endpoint
 * Location: habesha-bites/api/admin/upload_image.php
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/auth_check.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed. Use POST.']);
    exit();
}

if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'No valid image file uploaded.']);
    exit();
}

$file = $_FILES['image'];
$maxSize = 5 * 1024 * 1024; // 5MB
if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Image size exceeds 5MB limit.']);
    exit();
}

$allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($ext, $allowedExts, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Allowed image formats: JPG, PNG, WEBP, GIF.']);
    exit();
}

$finfo = function_exists('finfo_open') ? finfo_open(FILEINFO_MIME_TYPE) : null;
if ($finfo) {
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);
    if (strpos((string)$mime, 'image/') !== 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Uploaded file is not a valid image.']);
        exit();
    }
}

$uploadDir = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'images' . DIRECTORY_SEPARATOR . 'uploads';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0775, true);
}

$safeBase = preg_replace('/[^a-zA-Z0-9_-]/', '-', pathinfo($file['name'], PATHINFO_FILENAME));
$safeBase = trim($safeBase, '-') ?: 'dish';
$fileName = $safeBase . '-' . time() . '-' . bin2hex(random_bytes(3)) . '.' . $ext;
$targetPath = $uploadDir . DIRECTORY_SEPARATOR . $fileName;

if (!move_uploaded_file($file['tmp_name'], $targetPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to save uploaded image.']);
    exit();
}

echo json_encode([
    'success' => true,
    'path'    => 'images/uploads/' . $fileName,
    'message' => 'Image uploaded successfully.'
]);
