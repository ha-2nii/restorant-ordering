<?php
/**
 * Safe Seeder Script: Admin Account & Sample Orders
 * Location: habesha-bites/api/config/seed_admin.php
 * 
 * Does NOT drop tables. Safely inserts/updates the admin user and creates realistic test orders.
 */

require_once __DIR__ . '/db.php';

try {
    // 1. Insert/Update Admin User
    $adminPassword = password_hash('admin123', PASSWORD_DEFAULT);
    $adminEmail = 'admin@habeshabites.com';

    $checkAdmin = $pdo->prepare("SELECT id FROM user WHERE email = ? LIMIT 1");
    $checkAdmin->execute([$adminEmail]);
    $adminId = $checkAdmin->fetchColumn();

    if (!$adminId) {
        $insertAdmin = $pdo->prepare("
            INSERT INTO user (name, email, phone, city, password_hash, role)
            VALUES (?, ?, ?, ?, ?, 'admin')
        ");
        $insertAdmin->execute([
            'Habesha Bites Admin',
            $adminEmail,
            '+251 91 100 0000',
            'Bole Sub-City, Addis Ababa',
            $adminPassword
        ]);
        $adminId = $pdo->lastInsertId();
    } else {
        $updateAdmin = $pdo->prepare("UPDATE user SET role = 'admin', password_hash = ? WHERE id = ?");
        $updateAdmin->execute([$adminPassword, $adminId]);
    }

    // 2. Insert/Update Demo Customer
    $custPassword = password_hash('customer123', PASSWORD_DEFAULT);
    $custEmail = 'customer@habeshabites.com';

    $checkCust = $pdo->prepare("SELECT id FROM user WHERE email = ? LIMIT 1");
    $checkCust->execute([$custEmail]);
    $custId = $checkCust->fetchColumn();

    if (!$custId) {
        $insertCust = $pdo->prepare("
            INSERT INTO user (name, email, phone, city, password_hash, role)
            VALUES (?, ?, ?, ?, ?, 'customer')
        ");
        $insertCust->execute([
            'Almaz Bekele',
            $custEmail,
            '+251 91 234 5678',
            'Kazanchis, Addis Ababa',
            $custPassword
        ]);
        $custId = $pdo->lastInsertId();
    }

    // 3. Seed Realistic Orders if fewer than 3 orders exist
    $ordersCount = (int)$pdo->query("SELECT COUNT(*) FROM orders")->fetchColumn();
    if ($ordersCount < 3) {
        $sampleOrders = [
            [
                'number' => 'ET-9182',
                'amount' => 850.00,
                'address' => 'Kazanchis, Near ECA Building, Addis Ababa',
                'phone' => '+251 91 234 5678',
                'status' => 'pending',
                'items' => [
                    ['Special Sizzling Ribeye Tibs', 450.00, 1, 450.00],
                    ['Grand Doro Wat with Ayib', 400.00, 1, 400.00]
                ]
            ],
            [
                'number' => 'ET-8721',
                'amount' => 730.00,
                'address' => 'Bole Medhanialem, Atlas Road, Addis Ababa',
                'phone' => '+251 92 888 1234',
                'status' => 'preparing',
                'items' => [
                    ['Royal Beyaynetu Vegan Platter', 350.00, 1, 350.00],
                    ['Black Truffle Pizza Margherita', 380.00, 1, 380.00]
                ]
            ],
            [
                'number' => 'ET-7319',
                'amount' => 1100.00,
                'address' => 'Sarbet, Old Airport area, Addis Ababa',
                'phone' => '+251 93 456 7890',
                'status' => 'on_the_way',
                'items' => [
                    ['Special Kitfo with Kocho', 420.00, 2, 840.00],
                    ['Crispy Falafel Mezze Platter', 260.00, 1, 260.00]
                ]
            ],
            [
                'number' => 'ET-6104',
                'amount' => 750.00,
                'address' => 'CMC Michael, Addis Ababa',
                'phone' => '+251 91 555 4321',
                'status' => 'delivered',
                'items' => [
                    ['Tokyo Spicy Tonkotsu Ramen', 320.00, 1, 320.00],
                    ['Lemon Herb Grilled Salmon', 430.00, 1, 430.00]
                ]
            ]
        ];

        foreach ($sampleOrders as $ord) {
            $ordStmt = $pdo->prepare("
                INSERT INTO orders (user_id, order_number, total_amount, delivery_address, contact_phone, status)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $ordStmt->execute([$custId, $ord['number'], $ord['amount'], $ord['address'], $ord['phone'], $ord['status']]);
            $newOrdId = $pdo->lastInsertId();

            $itemStmt = $pdo->prepare("
                INSERT INTO order_items (order_id, item_name, unit_price, quantity, subtotal)
                VALUES (?, ?, ?, ?, ?)
            ");
            foreach ($ord['items'] as $it) {
                $itemStmt->execute([$newOrdId, $it[0], $it[1], $it[2], $it[3]]);
            }
        }
    }

    echo json_encode([
        'success' => true,
        'message' => 'Admin user and demo data seeded successfully!',
        'admin_credentials' => [
            'email'    => $adminEmail,
            'password' => 'admin123',
            'role'     => 'admin'
        ],
        'customer_credentials' => [
            'email'    => $custEmail,
            'password' => 'customer123',
            'role'     => 'customer'
        ]
    ], JSON_PRETTY_PRINT);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

