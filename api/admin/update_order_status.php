<?php
/**
 * Admin Update Order Status Endpoint
 * Location: habesha-bites/api/admin/update_order_status.php
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/auth_check.php';
require_once __DIR__ . '/portal_schema.php';

ensureAdminPortalSchema($pdo);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed. Use POST.']);
    exit();
}

$raw = file_get_contents('php://input');
$input = json_decode($raw, true) ?: $_POST;

$orderId = isset($input['order_id']) ? (int)$input['order_id'] : 0;
$status  = trim($input['status'] ?? '');

$allowedStatuses = ['pending', 'preparing', 'on_the_way', 'delivered', 'cancelled'];

if (!$orderId || !in_array($status, $allowedStatuses, true)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Valid order_id and status are required. Allowed: ' . implode(', ', $allowedStatuses)
    ]);
    exit();
}

try {
    $curStmt = $pdo->prepare("SELECT order_number, status, status_history, created_at FROM orders WHERE id = ?");
    $curStmt->execute([$orderId]);
    $existing = $curStmt->fetch();

    $history = [];
    if ($existing && !empty($existing['status_history'])) {
        $decoded = json_decode($existing['status_history'], true);
        if (is_array($decoded)) {
            $history = $decoded;
        }
    } elseif ($existing) {
        $history[] = [
            'status' => $existing['status'],
            'timestamp' => $existing['created_at'],
            'note' => 'Initial status'
        ];
    }

    $actor = trim($input['actor'] ?? ($_SESSION['user']['name'] ?? 'Admin'));
    $history[] = [
        'status' => $status,
        'timestamp' => date('c'),
        'note' => trim($input['note'] ?? "Updated by {$actor}")
    ];

    $stmt = $pdo->prepare("UPDATE orders SET status = ?, status_history = ? WHERE id = ?");
    $stmt->execute([$status, json_encode($history), $orderId]);

    $orderNum = $existing ? $existing['order_number'] : "#{$orderId}";
    logAdminActivity($pdo, $actor, 'Order Status Updated', "Order #{$orderNum}", "Changed to {$status}");

    echo json_encode([
        'success'        => true,
        'message'        => "Order status updated to '{$status}' successfully.",
        'order_id'       => $orderId,
        'new_status'     => $status,
        'status_history' => $history
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

