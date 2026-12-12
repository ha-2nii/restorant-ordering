<?php
/**
 * Admin Portal Unified Management, Business & System API
 * Location: habesha-bites/api/admin/portal_data.php
 */

require_once __DIR__ . '/../config/db.php';
require_once __DIR__ . '/auth_check.php';
require_once __DIR__ . '/portal_schema.php';

ensureAdminPortalSchema($pdo);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    try {
        $riders = $pdo->query("SELECT * FROM riders ORDER BY id DESC")->fetchAll();
        $payments = $pdo->query("SELECT * FROM payments ORDER BY created_at DESC, id DESC")->fetchAll();
        $coupons = $pdo->query("SELECT * FROM coupons ORDER BY id DESC")->fetchAll();
        $reviews = $pdo->query("SELECT * FROM reviews ORDER BY created_at DESC, id DESC")->fetchAll();
        $notifications = $pdo->query("SELECT * FROM notifications ORDER BY created_at DESC, id DESC")->fetchAll();
        $staff = $pdo->query("SELECT * FROM staff_members ORDER BY id ASC")->fetchAll();
        foreach ($staff as &$member) {
            $decoded = json_decode($member['permissions'] ?? '[]', true);
            $member['permissions'] = is_array($decoded) ? $decoded : [];
        }
        $logs = $pdo->query("SELECT * FROM activity_logs ORDER BY created_at DESC, id DESC LIMIT 60")->fetchAll();

        $settingsRows = $pdo->query("SELECT setting_key, setting_value FROM admin_settings")->fetchAll();
        $settings = [];
        foreach ($settingsRows as $row) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }

        echo json_encode([
            'success'       => true,
            'riders'        => $riders,
            'payments'      => $payments,
            'coupons'       => $coupons,
            'reviews'       => $reviews,
            'notifications' => $notifications,
            'settings'      => $settings,
            'staff'         => $staff,
            'logs'          => $logs
        ]);
        exit();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        exit();
    }
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?: $_POST;
    $entity = trim($input['entity'] ?? '');
    $action = trim($input['action'] ?? '');
    $actor  = trim($input['actor'] ?? ($_SESSION['user']['name'] ?? 'Habesha Bites Admin'));

    try {
        // ---------------------------------------------------------------------
        // 1. RIDERS CRUD & STATUS
        // ---------------------------------------------------------------------
        if ($entity === 'rider') {
            if ($action === 'create') {
                $stmt = $pdo->prepare("INSERT INTO riders (name, phone, vehicle_type, zone, status) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([
                    trim($input['name'] ?? 'New Rider'),
                    trim($input['phone'] ?? ''),
                    trim($input['vehicle_type'] ?? 'Motorcycle'),
                    trim($input['zone'] ?? 'Addis Ababa'),
                    trim($input['status'] ?? 'available')
                ]);
                $id = (int)$pdo->lastInsertId();
                logAdminActivity($pdo, $actor, 'Added Rider', trim($input['name'] ?? ''), 'Vehicle: ' . ($input['vehicle_type'] ?? 'Motorcycle'));
                $rider = $pdo->query("SELECT * FROM riders WHERE id = {$id}")->fetch();
                echo json_encode(['success' => true, 'rider' => $rider]);
                exit();
            }
            if ($action === 'update') {
                $id = (int)($input['id'] ?? 0);
                $stmt = $pdo->prepare("UPDATE riders SET name = ?, phone = ?, vehicle_type = ?, zone = ?, status = ? WHERE id = ?");
                $stmt->execute([
                    trim($input['name'] ?? ''),
                    trim($input['phone'] ?? ''),
                    trim($input['vehicle_type'] ?? 'Motorcycle'),
                    trim($input['zone'] ?? ''),
                    trim($input['status'] ?? 'available'),
                    $id
                ]);
                logAdminActivity($pdo, $actor, 'Updated Rider', trim($input['name'] ?? "#{$id}"), 'Status: ' . ($input['status'] ?? 'available'));
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'status') {
                $id = (int)($input['id'] ?? 0);
                $status = trim($input['status'] ?? 'available');
                $stmt = $pdo->prepare("UPDATE riders SET status = ? WHERE id = ?");
                $stmt->execute([$status, $id]);
                logAdminActivity($pdo, $actor, 'Rider Status Changed', "Rider #{$id}", "Set to {$status}");
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)($input['id'] ?? 0);
                $pdo->prepare("DELETE FROM riders WHERE id = ?")->execute([$id]);
                logAdminActivity($pdo, $actor, 'Deleted Rider', "Rider #{$id}", '');
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 2. ASSIGN RIDER / DELIVERY STATUS ON ORDER
        // ---------------------------------------------------------------------
        if ($entity === 'order_delivery') {
            $orderId = (int)($input['order_id'] ?? 0);
            $riderId = !empty($input['rider_id']) ? (int)$input['rider_id'] : null;
            $riderName = trim($input['rider_name'] ?? '');
            $deliveryStatus = trim($input['delivery_status'] ?? '');

            if ($riderId && empty($riderName)) {
                $rStmt = $pdo->prepare("SELECT name FROM riders WHERE id = ?");
                $rStmt->execute([$riderId]);
                $riderName = (string)($rStmt->fetchColumn() ?: '');
            }

            if ($action === 'assign_rider') {
                $stmt = $pdo->prepare("UPDATE orders SET rider_id = ?, rider_name = ?, delivery_status = COALESCE(NULLIF(delivery_status, ''), 'assigned') WHERE id = ?");
                $stmt->execute([$riderId, $riderName ?: null, $orderId]);
                if ($riderId) {
                    $pdo->prepare("UPDATE riders SET status = 'busy' WHERE id = ? AND status = 'available'")->execute([$riderId]);
                }
                logAdminActivity($pdo, $actor, 'Assigned Rider', "Order #{$orderId}", $riderName ? "Assigned to {$riderName}" : 'Unassigned rider');
                echo json_encode(['success' => true, 'rider_name' => $riderName]);
                exit();
            }

            if ($action === 'delivery_status') {
                $stmt = $pdo->prepare("UPDATE orders SET delivery_status = ? WHERE id = ?");
                $stmt->execute([$deliveryStatus, $orderId]);
                if ($deliveryStatus === 'delivered') {
                    $pdo->prepare("UPDATE orders SET status = 'delivered' WHERE id = ?")->execute([$orderId]);
                } elseif ($deliveryStatus === 'on_the_way' || $deliveryStatus === 'picked_up') {
                    $pdo->prepare("UPDATE orders SET status = 'on_the_way' WHERE id = ?")->execute([$orderId]);
                }
                logAdminActivity($pdo, $actor, 'Delivery Status Updated', "Order #{$orderId}", "Delivery status: {$deliveryStatus}");
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 3. PAYMENTS & REFUNDS
        // ---------------------------------------------------------------------
        if ($entity === 'payment') {
            $id = (int)($input['id'] ?? 0);
            if ($action === 'status') {
                $status = trim($input['status'] ?? 'paid');
                $notes = trim($input['notes'] ?? '');
                $stmt = $pdo->prepare("UPDATE payments SET status = ?, notes = COALESCE(NULLIF(?, ''), notes) WHERE id = ?");
                $stmt->execute([$status, $notes, $id]);
                logAdminActivity($pdo, $actor, 'Payment Updated', "Payment #{$id}", "Marked as {$status}");
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 4. DISCOUNTS & COUPONS
        // ---------------------------------------------------------------------
        if ($entity === 'coupon') {
            if ($action === 'create') {
                $stmt = $pdo->prepare("INSERT INTO coupons (code, discount_type, discount_value, min_order, max_uses, expires_at, is_active, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
                $code = strtoupper(trim($input['code'] ?? ''));
                $stmt->execute([
                    $code,
                    trim($input['discount_type'] ?? 'percent'),
                    floatval($input['discount_value'] ?? 10),
                    floatval($input['min_order'] ?? 0),
                    intval($input['max_uses'] ?? 100),
                    !empty($input['expires_at']) ? $input['expires_at'] : null,
                    isset($input['is_active']) ? (int)$input['is_active'] : 1,
                    trim($input['description'] ?? '')
                ]);
                $id = (int)$pdo->lastInsertId();
                logAdminActivity($pdo, $actor, 'Created Coupon', $code, ($input['discount_value'] ?? 0) . ' ' . ($input['discount_type'] ?? 'percent'));
                $coupon = $pdo->query("SELECT * FROM coupons WHERE id = {$id}")->fetch();
                echo json_encode(['success' => true, 'coupon' => $coupon]);
                exit();
            }
            if ($action === 'update') {
                $id = (int)($input['id'] ?? 0);
                $code = strtoupper(trim($input['code'] ?? ''));
                $stmt = $pdo->prepare("UPDATE coupons SET code = ?, discount_type = ?, discount_value = ?, min_order = ?, max_uses = ?, expires_at = ?, is_active = ?, description = ? WHERE id = ?");
                $stmt->execute([
                    $code,
                    trim($input['discount_type'] ?? 'percent'),
                    floatval($input['discount_value'] ?? 10),
                    floatval($input['min_order'] ?? 0),
                    intval($input['max_uses'] ?? 100),
                    !empty($input['expires_at']) ? $input['expires_at'] : null,
                    isset($input['is_active']) ? (int)$input['is_active'] : 1,
                    trim($input['description'] ?? ''),
                    $id
                ]);
                logAdminActivity($pdo, $actor, 'Updated Coupon', $code, 'Modified coupon rules');
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'toggle') {
                $id = (int)($input['id'] ?? 0);
                $pdo->prepare("UPDATE coupons SET is_active = 1 - is_active WHERE id = ?")->execute([$id]);
                logAdminActivity($pdo, $actor, 'Toggled Coupon', "Coupon #{$id}", '');
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)($input['id'] ?? 0);
                $pdo->prepare("DELETE FROM coupons WHERE id = ?")->execute([$id]);
                logAdminActivity($pdo, $actor, 'Deleted Coupon', "Coupon #{$id}", '');
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 5. REVIEWS & FEEDBACK
        // ---------------------------------------------------------------------
        if ($entity === 'review') {
            $id = (int)($input['id'] ?? 0);
            if ($action === 'reply') {
                $reply = trim($input['admin_reply'] ?? '');
                $status = trim($input['status'] ?? 'resolved');
                $stmt = $pdo->prepare("UPDATE reviews SET admin_reply = ?, status = ? WHERE id = ?");
                $stmt->execute([$reply, $status, $id]);
                logAdminActivity($pdo, $actor, 'Replied to Feedback', "Review #{$id}", "Status: {$status}");
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'status') {
                $status = trim($input['status'] ?? 'published');
                $pdo->prepare("UPDATE reviews SET status = ? WHERE id = ?")->execute([$status, $id]);
                logAdminActivity($pdo, $actor, 'Moderated Review', "Review #{$id}", "Status: {$status}");
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 6. NOTIFICATIONS
        // ---------------------------------------------------------------------
        if ($entity === 'notification') {
            if ($action === 'create') {
                $title = trim($input['title'] ?? '');
                $message = trim($input['message'] ?? '');
                $audience = trim($input['audience'] ?? 'all');
                $channel = trim($input['channel'] ?? 'in_app');
                $type = trim($input['type'] ?? 'announcement');
                $stmt = $pdo->prepare("INSERT INTO notifications (title, message, audience, channel, type, sent_by) VALUES (?, ?, ?, ?, ?, ?)");
                $stmt->execute([$title, $message, $audience, $channel, $type, $actor]);
                $id = (int)$pdo->lastInsertId();
                logAdminActivity($pdo, $actor, 'Sent Notification', $title, "Audience: {$audience}, Channel: {$channel}");
                $notif = $pdo->query("SELECT * FROM notifications WHERE id = {$id}")->fetch();
                echo json_encode(['success' => true, 'notification' => $notif]);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)($input['id'] ?? 0);
                $pdo->prepare("DELETE FROM notifications WHERE id = ?")->execute([$id]);
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 7. SETTINGS
        // ---------------------------------------------------------------------
        if ($entity === 'settings' && $action === 'save') {
            $settings = $input['settings'] ?? [];
            $stmt = $pdo->prepare("INSERT INTO admin_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)");
            foreach ($settings as $k => $v) {
                $stmt->execute([trim((string)$k), (string)$v]);
            }
            logAdminActivity($pdo, $actor, 'Updated Settings', 'System Configuration', 'Saved restaurant, delivery, hours, and payment settings');
            echo json_encode(['success' => true]);
            exit();
        }

        // ---------------------------------------------------------------------
        // 8. STAFF & SECURITY
        // ---------------------------------------------------------------------
        if ($entity === 'staff') {
            if ($action === 'create') {
                $perms = json_encode($input['permissions'] ?? []);
                $stmt = $pdo->prepare("INSERT INTO staff_members (name, email, role, permissions, status) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([
                    trim($input['name'] ?? ''),
                    trim($input['email'] ?? ''),
                    trim($input['role'] ?? 'Kitchen Manager'),
                    $perms,
                    trim($input['status'] ?? 'active')
                ]);
                $id = (int)$pdo->lastInsertId();
                logAdminActivity($pdo, $actor, 'Added Staff Member', trim($input['name'] ?? ''), 'Role: ' . ($input['role'] ?? ''));
                $member = $pdo->query("SELECT * FROM staff_members WHERE id = {$id}")->fetch();
                $member['permissions'] = json_decode($member['permissions'] ?? '[]', true) ?: [];
                echo json_encode(['success' => true, 'staff' => $member]);
                exit();
            }
            if ($action === 'update') {
                $id = (int)($input['id'] ?? 0);
                $perms = json_encode($input['permissions'] ?? []);
                $stmt = $pdo->prepare("UPDATE staff_members SET name = ?, email = ?, role = ?, permissions = ?, status = ? WHERE id = ?");
                $stmt->execute([
                    trim($input['name'] ?? ''),
                    trim($input['email'] ?? ''),
                    trim($input['role'] ?? 'Kitchen Manager'),
                    $perms,
                    trim($input['status'] ?? 'active'),
                    $id
                ]);
                logAdminActivity($pdo, $actor, 'Updated Staff Permissions', trim($input['name'] ?? "#{$id}"), 'Role: ' . ($input['role'] ?? ''));
                echo json_encode(['success' => true]);
                exit();
            }
            if ($action === 'delete') {
                $id = (int)($input['id'] ?? 0);
                $pdo->prepare("DELETE FROM staff_members WHERE id = ?")->execute([$id]);
                logAdminActivity($pdo, $actor, 'Removed Staff Member', "Staff #{$id}", '');
                echo json_encode(['success' => true]);
                exit();
            }
        }

        // ---------------------------------------------------------------------
        // 9. CUSTOMER ACCOUNT STATUS
        // ---------------------------------------------------------------------
        if ($entity === 'customer' && $action === 'status') {
            $id = (int)($input['id'] ?? 0);
            $status = trim($input['account_status'] ?? 'active');
            $pdo->prepare("UPDATE user SET account_status = ? WHERE id = ?")->execute([$status, $id]);
            logAdminActivity($pdo, $actor, 'Customer Status Changed', "Customer #{$id}", "Account status: {$status}");
            echo json_encode(['success' => true]);
            exit();
        }

        // ---------------------------------------------------------------------
        // 10. ADMIN PROFILE UPDATE
        // ---------------------------------------------------------------------
        if ($entity === 'admin_profile' && $action === 'update') {
            $userId = (int)($input['id'] ?? 1);
            $name = trim($input['name'] ?? '');
            $email = trim($input['email'] ?? '');
            $password = trim($input['password'] ?? '');
            if (!empty($name) && !empty($email)) {
                if (!empty($password)) {
                    $hash = password_hash($password, PASSWORD_DEFAULT);
                    $pdo->prepare("UPDATE user SET name = ?, email = ?, password_hash = ? WHERE id = ?")->execute([$name, $email, $hash, $userId]);
                } else {
                    $pdo->prepare("UPDATE user SET name = ?, email = ? WHERE id = ?")->execute([$name, $email, $userId]);
                }
                logAdminActivity($pdo, $actor, 'Updated Admin Profile', $email, !empty($password) ? 'Profile and password updated' : 'Profile details updated');
            }
            echo json_encode(['success' => true]);
            exit();
        }

        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Unknown entity or action.']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit();
}
