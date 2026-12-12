<?php
/**
 * Admin Customers List Endpoint
 * Location: habesha-bites/api/admin/customers.php
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/auth_check.php';
require_once __DIR__ . '/portal_schema.php';

ensureAdminPortalSchema($pdo);

try {
    $stmt = $pdo->query("
        SELECT 
            u.id,
            u.name,
            u.email,
            u.phone,
            u.city,
            u.role,
            COALESCE(u.account_status, 'active') AS account_status,
            u.created_at,
            COUNT(o.id) AS total_orders,
            COALESCE(SUM(o.total_amount), 0) AS total_spent
        FROM user u
        LEFT JOIN orders o ON u.id = o.user_id
        WHERE u.role = 'customer'
        GROUP BY u.id
        ORDER BY u.created_at DESC
    ");
    $customers = $stmt->fetchAll();

    $ordStmt = $pdo->prepare("SELECT id, order_number, total_amount, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 10");
    foreach ($customers as &$cust) {
        $ordStmt->execute([$cust['id']]);
        $cust['orders'] = $ordStmt->fetchAll();
    }

    echo json_encode([
        'success'   => true,
        'count'     => count($customers),
        'customers' => $customers
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

