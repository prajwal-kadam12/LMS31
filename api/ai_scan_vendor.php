<?php
require_once __DIR__ . '/error_handler.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/utils/MindeeHelper.php';
require_once __DIR__ . '/utils/VendorMatcher.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

try {
    if (empty($_FILES['image'])) {
        throw new Exception('No bill file was uploaded. Please select a PDF or Image.');
    }

    $file = $_FILES['image'];
    
    // Validate file errors
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('File upload failed with error code: ' . $file['error']);
    }

    $allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    $fileType = mime_content_type($file['tmp_name']);
    
    if (!in_array($fileType, $allowedTypes)) {
        throw new Exception('Invalid file type (' . $fileType . '). Only PDF, JPG, PNG allowed.');
    }

    $mindee = new MindeeHelper();
    $ocrData = $mindee->scanInvoice($file['tmp_name']);

    $db_instance = new Database();
    $db = $db_instance->getConnection();
    
    if (!$db) {
        throw new Exception('Could not connect to database to match vendor');
    }

    $matcher = new VendorMatcher($db);
    $matchResult = $matcher->match($ocrData);

    Response::success([
        'ocr_data' => $ocrData,
        'match' => $matchResult,
        'confidence' => $matchResult['confidence']
    ], 'Bill scanned and processed successfully');

} catch (Exception $e) {
    error_log("Scan Vendor Exception: " . $e->getMessage());
    Response::error($e->getMessage());
}
