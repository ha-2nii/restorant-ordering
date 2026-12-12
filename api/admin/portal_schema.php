<?php
/**
 * Admin Portal Extended Schema & Initial Seeder
 * Ensures all management, business, and system tables/columns exist safely.
 * Location: habesha-bites/api/admin/portal_schema.php
 */

function ensureAdminPortalSchema(PDO $pdo): void {
    static $initialized = false;
    if ($initialized) {
        return;
    }
    $initialized = true;

    // 1. Safe column helper for existing tables
    $ensureColumn = function (string $table, string $column, string $definition) use ($pdo): void {
        $stmt = $pdo->prepare("SHOW COLUMNS FROM `{$table}` LIKE ?");
        $stmt->execute([$column]);
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE `{$table}` ADD COLUMN `{$column}` {$definition}");
        }
    };

    // Extend existing tables if present
    $ensureColumn('user', 'account_status', "VARCHAR(20) NOT NULL DEFAULT 'active'");
    $ensureColumn('orders', 'rider_id', "INT NULL");
    $ensureColumn('orders', 'rider_name', "VARCHAR(100) NULL");
    $ensureColumn('orders', 'payment_method', "VARCHAR(50) NOT NULL DEFAULT 'Telebirr'");
    $ensureColumn('orders', 'payment_status', "VARCHAR(30) NOT NULL DEFAULT 'paid'");
    $ensureColumn('orders', 'delivery_status', "VARCHAR(30) NOT NULL DEFAULT 'awaiting_pickup'");
    $ensureColumn('orders', 'status_history', "TEXT NULL");

    // 2. Riders table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS riders (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            phone VARCHAR(40) NOT NULL,
            vehicle_type VARCHAR(40) NOT NULL DEFAULT 'Motorcycle',
            zone VARCHAR(100) NOT NULL DEFAULT 'Bole & Kazanchis',
            status VARCHAR(30) NOT NULL DEFAULT 'available',
            rating DECIMAL(3,2) NOT NULL DEFAULT 4.80,
            completed_deliveries INT NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 3. Payments table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS payments (
            id INT AUTO_INCREMENT PRIMARY KEY,
            order_id INT NULL,
            order_number VARCHAR(50) NOT NULL,
            customer_name VARCHAR(120) NOT NULL,
            amount DECIMAL(10,2) NOT NULL,
            method VARCHAR(50) NOT NULL DEFAULT 'Telebirr',
            status VARCHAR(30) NOT NULL DEFAULT 'paid',
            transaction_ref VARCHAR(80) NOT NULL,
            notes VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 4. Coupons table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS coupons (
            id INT AUTO_INCREMENT PRIMARY KEY,
            code VARCHAR(40) NOT NULL UNIQUE,
            discount_type VARCHAR(30) NOT NULL DEFAULT 'percent',
            discount_value DECIMAL(10,2) NOT NULL DEFAULT 10.00,
            min_order DECIMAL(10,2) NOT NULL DEFAULT 0.00,
            max_uses INT NOT NULL DEFAULT 100,
            used_count INT NOT NULL DEFAULT 0,
            expires_at DATE NULL,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            description VARCHAR(255) NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 5. Reviews & Feedback table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS reviews (
            id INT AUTO_INCREMENT PRIMARY KEY,
            customer_name VARCHAR(120) NOT NULL,
            dish_name VARCHAR(150) NOT NULL DEFAULT 'General Order',
            order_number VARCHAR(50) NULL,
            rating TINYINT NOT NULL DEFAULT 5,
            comment TEXT NOT NULL,
            type VARCHAR(30) NOT NULL DEFAULT 'review',
            status VARCHAR(30) NOT NULL DEFAULT 'published',
            admin_reply TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 6. Notifications table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS notifications (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(160) NOT NULL,
            message TEXT NOT NULL,
            audience VARCHAR(40) NOT NULL DEFAULT 'all',
            channel VARCHAR(40) NOT NULL DEFAULT 'in_app',
            type VARCHAR(40) NOT NULL DEFAULT 'announcement',
            sent_by VARCHAR(100) NOT NULL DEFAULT 'Admin',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 7. Admin Settings table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_settings (
            setting_key VARCHAR(80) PRIMARY KEY,
            setting_value TEXT NOT NULL,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 8. Staff Members & Permissions table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS staff_members (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(120) NOT NULL UNIQUE,
            role VARCHAR(60) NOT NULL DEFAULT 'Kitchen Manager',
            permissions TEXT NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'active',
            last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    // 9. Activity Logs table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            actor VARCHAR(120) NOT NULL,
            action VARCHAR(120) NOT NULL,
            target VARCHAR(150) NOT NULL,
            details TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    seedInitialPortalData($pdo);
}

function logAdminActivity(PDO $pdo, string $actor, string $action, string $target, string $details = ''): void {
    try {
        $stmt = $pdo->prepare("INSERT INTO activity_logs (actor, action, target, details) VALUES (?, ?, ?, ?)");
        $stmt->execute([$actor, $action, $target, $details]);
    } catch (Exception $e) {
        // Non-blocking audit log failure
    }
}

function seedInitialPortalData(PDO $pdo): void {
    // Seed Riders if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM riders")->fetchColumn() === 0) {
        $stmt = $pdo->prepare("INSERT INTO riders (name, phone, vehicle_type, zone, status, rating, completed_deliveries) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute(['Abebe Kebede', '+251 91 340 1122', 'Motorcycle', 'Bole & Atlas', 'available', 4.92, 148]);
        $stmt->execute(['Yohannes Tesfaye', '+251 92 455 7788', 'Motorcycle', 'Kazanchis & Piassa', 'busy', 4.85, 112]);
        $stmt->execute(['Tigist Alemu', '+251 91 778 9012', 'Bicycle', 'Sarbet & Old Airport', 'available', 4.95, 96]);
        $stmt->execute(['Bereket Mulugeta', '+251 93 210 6655', 'Car', 'CMC & Ayat', 'offline', 4.78, 64]);
    }

    // Seed Coupons if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM coupons")->fetchColumn() === 0) {
        $stmt = $pdo->prepare("INSERT INTO coupons (code, discount_type, discount_value, min_order, max_uses, used_count, expires_at, is_active, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute(['WELCOME20', 'percent', 20, 200, 500, 142, '2027-03-31', 1, '20% welcome discount for new customers']);
        $stmt->execute(['FREESHIP', 'free_delivery', 50, 150, 300, 88, '2027-02-28', 1, 'Free doorstep delivery across Addis Ababa']);
        $stmt->execute(['HABESHA20', 'percent', 20, 400, 200, 54, '2027-01-31', 1, '20% off traditional Ethiopian platters']);
        $stmt->execute(['FEAST10', 'percent', 10, 500, 250, 31, '2027-06-30', 1, '10% family & group feast savings']);
        $stmt->execute(['BIRR100', 'fixed', 100, 650, 100, 19, '2027-01-15', 0, '100 Birr instant discount on large orders']);
    }

    // Seed Reviews if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM reviews")->fetchColumn() === 0) {
        $stmt = $pdo->prepare("INSERT INTO reviews (customer_name, dish_name, order_number, rating, comment, type, status, admin_reply) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute(['Almaz Bekele', 'Grand Doro Wat with Ayib', 'ET-9182', 5, 'Authentic berbere flavor and arrived piping hot in 25 minutes!', 'review', 'published', 'Thank you Almaz! We are delighted you enjoyed the Doro Wat.']);
        $stmt->execute(['Dawit Haile', 'Black Truffle Pizza Margherita', 'ET-8721', 4, 'Crust was crisp and delicious, though delivery took slightly longer near Atlas.', 'review', 'published', '']);
        $stmt->execute(['Selamawit Tadesse', 'Special Kitfo with Kocho', 'ET-7319', 2, 'Extra ayib add-on was missing from the package.', 'complaint', 'pending', '']);
        $stmt->execute(['Michael Yohannes', 'Tokyo Spicy Tonkotsu Ramen', 'ET-6104', 5, 'Rich broth and generous portions. Best ramen in town!', 'review', 'published', '']);
    }

    // Seed Notifications if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM notifications")->fetchColumn() === 0) {
        $stmt = $pdo->prepare("INSERT INTO notifications (title, message, audience, channel, type, sent_by) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute(['Weekend Free Delivery Promo', 'Enjoy free delivery on all orders over 500 Birr this weekend using code FREESHIP!', 'customers', 'in_app', 'promo', 'Habesha Bites Admin']);
        $stmt->execute(['Peak Hour Dispatch Reminder', 'Friday dinner rush (6 PM - 9 PM): Please keep GPS status active in Bole & Kazanchis zones.', 'riders', 'sms', 'announcement', 'Habesha Bites Admin']);
    }

    // Seed Payments from existing orders if payments table empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM payments")->fetchColumn() === 0) {
        $orders = $pdo->query("SELECT o.id, o.order_number, o.total_amount, o.status, o.payment_method, o.payment_status, o.created_at, COALESCE(u.name, 'Guest Customer') AS customer_name FROM orders o LEFT JOIN user u ON o.user_id = u.id ORDER BY o.created_at DESC")->fetchAll();
        $pStmt = $pdo->prepare("INSERT INTO payments (order_id, order_number, customer_name, amount, method, status, transaction_ref, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        foreach ($orders as $idx => $ord) {
            $method = $ord['payment_method'] ?: ($idx % 2 === 0 ? 'Telebirr' : 'CBE Birr');
            $pStatus = $ord['status'] === 'cancelled' ? 'refunded' : ($ord['status'] === 'pending' ? 'pending' : 'paid');
            $ref = 'TXN-' . strtoupper(substr(md5($ord['order_number'] . $ord['id']), 0, 8));
            $pStmt->execute([$ord['id'], $ord['order_number'], $ord['customer_name'], $ord['total_amount'], $method, $pStatus, $ref, 'Synced from order']);
        }
    }

    // Seed Default Settings if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM admin_settings")->fetchColumn() === 0) {
        $defaults = [
            'restaurant_name' => 'Habesha Bites',
            'restaurant_tagline' => 'Authentic Ethiopian & International Kitchen',
            'support_phone' => '+251 11 667 8899',
            'support_email' => 'hello@habeshabites.com',
            'restaurant_address' => 'Bole Medhanialem, Cameroon St, Addis Ababa',
            'store_open' => '1',
            'delivery_fee' => '50',
            'free_delivery_threshold' => '500',
            'estimated_delivery_mins' => '25-35',
            'weekday_hours' => '08:00 AM - 10:30 PM',
            'weekend_hours' => '09:00 AM - 11:30 PM',
            'holiday_notice' => 'Open on all public holidays with special fasting menu options.',
            'tax_rate' => '15',
            'enable_telebirr' => '1',
            'enable_cbe' => '1',
            'enable_chapa' => '1',
            'enable_cod' => '1'
        ];
        $sStmt = $pdo->prepare("INSERT INTO admin_settings (setting_key, setting_value) VALUES (?, ?)");
        foreach ($defaults as $k => $v) {
            $sStmt->execute([$k, $v]);
        }
    }

    // Seed Staff if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM staff_members")->fetchColumn() === 0) {
        $stStmt = $pdo->prepare("INSERT INTO staff_members (name, email, role, permissions, status) VALUES (?, ?, ?, ?, ?)");
        $allPerms = json_encode(['dashboard','orders','menu','customers','delivery','payments','coupons','reviews','analytics','notifications','settings','security']);
        $kitchenPerms = json_encode(['dashboard','orders','menu']);
        $dispatchPerms = json_encode(['dashboard','orders','delivery','notifications']);
        $stStmt->execute(['Habesha Bites Admin', 'admin@habeshabites.com', 'Super Admin', $allPerms, 'active']);
        $stStmt->execute(['Chef Mekdes Tadesse', 'mekdes@habeshabites.com', 'Kitchen Manager', $kitchenPerms, 'active']);
        $stStmt->execute(['Samuel Girma', 'samuel@habeshabites.com', 'Delivery Dispatcher', $dispatchPerms, 'active']);
    }

    // Seed Activity Logs if empty
    if ((int)$pdo->query("SELECT COUNT(*) FROM activity_logs")->fetchColumn() === 0) {
        $lStmt = $pdo->prepare("INSERT INTO activity_logs (actor, action, target, details) VALUES (?, ?, ?, ?)");
        $lStmt->execute(['Habesha Bites Admin', 'System Initialized', 'Admin Portal v2', 'Management, Business & System modules enabled']);
        $lStmt->execute(['Chef Mekdes Tadesse', 'Updated Availability', 'Menu Catalog', 'Verified daily stock for Addis Ababa kitchen']);
    }
}
