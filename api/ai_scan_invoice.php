<?php
require_once __DIR__ . '/error_handler.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/Response.php';
require_once __DIR__ . '/utils/MindeeHelper.php';
require_once __DIR__ . '/utils/VendorMatcher.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::methodNotAllowed();
}

try {
    if (empty($_FILES['image'])) {
        throw new Exception('No invoice file was uploaded.');
    }

    $file = $_FILES['image'];
    
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('Invoice upload failed');
    }

    $mindee = new MindeeHelper();
    $ocrData = $mindee->scanInvoice($file['tmp_name']);

    $db_instance = new Database();
    $db = $db_instance->getConnection();
    
    if (!$db) {
        throw new Exception('Database connection error');
    }

    $matcher = new VendorMatcher($db);
    $matchResult = $matcher->match($ocrData);

    Response::success([
        'ocr_data' => $ocrData,
        'match' => $matchResult,
        'confidence' => $matchResult['confidence']
    ], 'Invoice processed successfully');

} catch (Exception $e) {
    error_log("Scan Invoice Exception: " . $e->getMessage());
    Response::error($e->getMessage());
}
