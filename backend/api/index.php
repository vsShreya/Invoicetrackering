<?php

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/utils/http.php';

$method = $_SERVER['REQUEST_METHOD'];
$uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
$scriptName = dirname($_SERVER['SCRIPT_NAME']);

if ($scriptName !== '/' && str_starts_with($uriPath, $scriptName)) {
    $uriPath = substr($uriPath, strlen($scriptName));
}

if ($uriPath === false || $uriPath === '') {
    $uriPath = '/';
}

if (str_starts_with($uriPath, '/api')) {
    $uriPath = substr($uriPath, 4);
    if ($uriPath === '') {
        $uriPath = '/';
    }
}

$path = rtrim($uriPath, '/');
$path = $path === '' ? '/' : $path;

try {
    if ($method === 'GET' && $path === '/health') {
        jsonResponse(['status' => 'ok', 'service' => 'Invoice Billing API']);
    }

    if ($method === 'POST' && $path === '/auth/register') {
        $data = jsonInput();
        $businessName = trim((string)($data['businessName'] ?? ''));
        $name = trim((string)($data['name'] ?? ''));
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $password = (string)($data['password'] ?? '');

        if ($businessName === '' || $name === '' || $email === '' || strlen($password) < 6) {
            jsonResponse(['message' => 'Please fill all fields. Password must be at least 6 characters.'], 422);
        }

        $pdo = db();
        $exists = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
        $exists->execute(['email' => $email]);
        if ($exists->fetch()) {
            jsonResponse(['message' => 'Email already registered'], 409);
        }

        $stmt = $pdo->prepare('INSERT INTO users (business_name, name, email, password_hash) VALUES (:business_name, :name, :email, :password_hash)');
        $stmt->execute([
            'business_name' => $businessName,
            'name' => $name,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
        ]);

        $_SESSION['user_id'] = (int)$pdo->lastInsertId();
        $_SESSION['user_name'] = $name;
        $_SESSION['business_name'] = $businessName;

        jsonResponse([
            'message' => 'Registration successful',
            'user' => [
                'id' => $_SESSION['user_id'],
                'name' => $name,
                'businessName' => $businessName,
                'email' => $email,
            ],
        ], 201);
    }

    if ($method === 'POST' && $path === '/auth/login') {
        $data = jsonInput();
        $email = strtolower(trim((string)($data['email'] ?? '')));
        $password = (string)($data['password'] ?? '');

        $stmt = db()->prepare('SELECT id, business_name, name, email, password_hash FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, (string)$user['password_hash'])) {
            jsonResponse(['message' => 'Invalid email or password'], 401);
        }

        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_name'] = (string)$user['name'];
        $_SESSION['business_name'] = (string)$user['business_name'];

        jsonResponse([
            'message' => 'Login successful',
            'user' => [
                'id' => (int)$user['id'],
                'name' => $user['name'],
                'businessName' => $user['business_name'],
                'email' => $user['email'],
            ],
        ]);
    }

    if ($method === 'POST' && $path === '/auth/logout') {
        session_unset();
        session_destroy();
        jsonResponse(['message' => 'Logged out successfully']);
    }

    if ($method === 'GET' && $path === '/auth/me') {
        $userId = currentUserId();
        if ($userId === null) {
            jsonResponse(['user' => null], 401);
        }

        $stmt = db()->prepare('SELECT id, business_name, name, email FROM users WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $userId]);
        $user = $stmt->fetch();

        if (!$user) {
            jsonResponse(['user' => null], 401);
        }

        jsonResponse([
            'user' => [
                'id' => (int)$user['id'],
                'name' => $user['name'],
                'businessName' => $user['business_name'],
                'email' => $user['email'],
            ],
        ]);
    }

    if ($method === 'GET' && $path === '/clients') {
        $userId = requireAuth();
        $stmt = db()->prepare('SELECT id, name, email, phone, company, billing_address, created_at FROM clients WHERE user_id = :user_id ORDER BY created_at DESC');
        $stmt->execute(['user_id' => $userId]);
        jsonResponse(['clients' => $stmt->fetchAll()]);
    }

    if ($method === 'POST' && $path === '/clients') {
        $userId = requireAuth();
        $data = jsonInput();
        $name = trim((string)($data['name'] ?? ''));
        if ($name === '') {
            jsonResponse(['message' => 'Client name is required'], 422);
        }

        $stmt = db()->prepare('INSERT INTO clients (user_id, name, email, phone, company, billing_address) VALUES (:user_id, :name, :email, :phone, :company, :billing_address)');
        $stmt->execute([
            'user_id' => $userId,
            'name' => $name,
            'email' => trim((string)($data['email'] ?? '')),
            'phone' => trim((string)($data['phone'] ?? '')),
            'company' => trim((string)($data['company'] ?? '')),
            'billing_address' => trim((string)($data['billingAddress'] ?? '')),
        ]);

        jsonResponse(['message' => 'Client created', 'id' => (int)db()->lastInsertId()], 201);
    }

    if ($method === 'PUT' && preg_match('#^/clients/(\d+)$#', $path, $matches)) {
        $userId = requireAuth();
        $clientId = (int)$matches[1];
        $data = jsonInput();

        $stmt = db()->prepare('UPDATE clients SET name = :name, email = :email, phone = :phone, company = :company, billing_address = :billing_address WHERE id = :id AND user_id = :user_id');
        $stmt->execute([
            'name' => trim((string)($data['name'] ?? '')),
            'email' => trim((string)($data['email'] ?? '')),
            'phone' => trim((string)($data['phone'] ?? '')),
            'company' => trim((string)($data['company'] ?? '')),
            'billing_address' => trim((string)($data['billingAddress'] ?? '')),
            'id' => $clientId,
            'user_id' => $userId,
        ]);

        jsonResponse(['message' => 'Client updated']);
    }

    if ($method === 'DELETE' && preg_match('#^/clients/(\d+)$#', $path, $matches)) {
        $userId = requireAuth();
        $clientId = (int)$matches[1];

        $stmt = db()->prepare('DELETE FROM clients WHERE id = :id AND user_id = :user_id');
        $stmt->execute(['id' => $clientId, 'user_id' => $userId]);

        jsonResponse(['message' => 'Client deleted']);
    }

    if ($method === 'GET' && $path === '/invoices') {
        $userId = requireAuth();
        $sql = 'SELECT i.id, i.invoice_number, i.issue_date, i.due_date, i.status, i.subtotal, i.tax_rate, i.tax_amount, i.total_amount, i.paid_amount,
                       c.name AS client_name, c.company AS client_company
                FROM invoices i
                INNER JOIN clients c ON c.id = i.client_id
                WHERE i.user_id = :user_id
                ORDER BY i.created_at DESC';
        $stmt = db()->prepare($sql);
        $stmt->execute(['user_id' => $userId]);
        jsonResponse(['invoices' => $stmt->fetchAll()]);
    }

    if ($method === 'GET' && preg_match('#^/invoices/(\d+)$#', $path, $matches)) {
        $userId = requireAuth();
        $invoiceId = (int)$matches[1];
        $pdo = db();

        $invoiceStmt = $pdo->prepare('SELECT i.*, c.name AS client_name, c.email AS client_email, c.phone AS client_phone, c.company AS client_company, c.billing_address
                                      FROM invoices i
                                      INNER JOIN clients c ON c.id = i.client_id
                                      WHERE i.id = :id AND i.user_id = :user_id LIMIT 1');
        $invoiceStmt->execute(['id' => $invoiceId, 'user_id' => $userId]);
        $invoice = $invoiceStmt->fetch();

        if (!$invoice) {
            jsonResponse(['message' => 'Invoice not found'], 404);
        }

        $itemStmt = $pdo->prepare('SELECT id, description, quantity, unit_price, line_total FROM invoice_items WHERE invoice_id = :invoice_id ORDER BY id ASC');
        $itemStmt->execute(['invoice_id' => $invoiceId]);

        $paymentStmt = $pdo->prepare('SELECT id, amount, payment_date, payment_method, reference_note, created_at FROM payments WHERE invoice_id = :invoice_id ORDER BY payment_date DESC');
        $paymentStmt->execute(['invoice_id' => $invoiceId]);

        jsonResponse([
            'invoice' => $invoice,
            'items' => $itemStmt->fetchAll(),
            'payments' => $paymentStmt->fetchAll(),
        ]);
    }

    if ($method === 'POST' && $path === '/invoices') {
        $userId = requireAuth();
        $data = jsonInput();
        $clientId = (int)($data['clientId'] ?? 0);
        $issueDate = (string)($data['issueDate'] ?? date('Y-m-d'));
        $dueDate = (string)($data['dueDate'] ?? date('Y-m-d'));
        $taxRate = (float)($data['taxRate'] ?? 0);
        $notes = trim((string)($data['notes'] ?? ''));
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];

        if ($clientId <= 0 || count($items) === 0) {
            jsonResponse(['message' => 'Client and at least one line item are required'], 422);
        }

        $pdo = db();
        $pdo->beginTransaction();

        $clientCheck = $pdo->prepare('SELECT id FROM clients WHERE id = :id AND user_id = :user_id LIMIT 1');
        $clientCheck->execute(['id' => $clientId, 'user_id' => $userId]);
        if (!$clientCheck->fetch()) {
            $pdo->rollBack();
            jsonResponse(['message' => 'Client not found'], 404);
        }

        $subtotal = 0.0;
        $cleanItems = [];

        foreach ($items as $item) {
            $description = trim((string)($item['description'] ?? ''));
            $quantity = (float)($item['quantity'] ?? 0);
            $unitPrice = (float)($item['unitPrice'] ?? 0);
            if ($description === '' || $quantity <= 0 || $unitPrice < 0) {
                continue;
            }
            $lineTotal = round($quantity * $unitPrice, 2);
            $subtotal += $lineTotal;
            $cleanItems[] = [
                'description' => $description,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'line_total' => $lineTotal,
            ];
        }

        if (count($cleanItems) === 0) {
            $pdo->rollBack();
            jsonResponse(['message' => 'No valid invoice items provided'], 422);
        }

        $taxAmount = round(($subtotal * $taxRate) / 100, 2);
        $totalAmount = round($subtotal + $taxAmount, 2);

        $prefix = 'INV-' . date('Ymd') . '-';
        $countStmt = $pdo->prepare('SELECT COUNT(*) AS count_today FROM invoices WHERE user_id = :user_id AND DATE(created_at) = CURDATE()');
        $countStmt->execute(['user_id' => $userId]);
        $todayCount = (int)($countStmt->fetch()['count_today'] ?? 0);
        $invoiceNumber = $prefix . str_pad((string)($todayCount + 1), 3, '0', STR_PAD_LEFT);

        $invoiceStmt = $pdo->prepare('INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, subtotal, tax_rate, tax_amount, total_amount, paid_amount, status, notes)
                                      VALUES (:user_id, :client_id, :invoice_number, :issue_date, :due_date, :subtotal, :tax_rate, :tax_amount, :total_amount, 0, :status, :notes)');
        $invoiceStmt->execute([
            'user_id' => $userId,
            'client_id' => $clientId,
            'invoice_number' => $invoiceNumber,
            'issue_date' => $issueDate,
            'due_date' => $dueDate,
            'subtotal' => $subtotal,
            'tax_rate' => $taxRate,
            'tax_amount' => $taxAmount,
            'total_amount' => $totalAmount,
            'status' => invoiceStatusFromAmounts($totalAmount, 0, $dueDate),
            'notes' => $notes,
        ]);

        $invoiceId = (int)$pdo->lastInsertId();

        $itemStmt = $pdo->prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (:invoice_id, :description, :quantity, :unit_price, :line_total)');
        foreach ($cleanItems as $item) {
            $itemStmt->execute([
                'invoice_id' => $invoiceId,
                'description' => $item['description'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'line_total' => $item['line_total'],
            ]);
        }

        $pdo->commit();
        jsonResponse(['message' => 'Invoice created', 'invoiceId' => $invoiceId], 201);
    }

    if ($method === 'PUT' && preg_match('#^/invoices/(\d+)$#', $path, $matches)) {
        $userId = requireAuth();
        $invoiceId = (int)$matches[1];
        $data = jsonInput();
        $taxRate = (float)($data['taxRate'] ?? 0);
        $issueDate = (string)($data['issueDate'] ?? date('Y-m-d'));
        $dueDate = (string)($data['dueDate'] ?? date('Y-m-d'));
        $notes = trim((string)($data['notes'] ?? ''));
        $items = is_array($data['items'] ?? null) ? $data['items'] : [];

        $pdo = db();
        $pdo->beginTransaction();

        $invoiceCheck = $pdo->prepare('SELECT id, paid_amount FROM invoices WHERE id = :id AND user_id = :user_id LIMIT 1');
        $invoiceCheck->execute(['id' => $invoiceId, 'user_id' => $userId]);
        $existing = $invoiceCheck->fetch();
        if (!$existing) {
            $pdo->rollBack();
            jsonResponse(['message' => 'Invoice not found'], 404);
        }

        $subtotal = 0.0;
        $cleanItems = [];
        foreach ($items as $item) {
            $description = trim((string)($item['description'] ?? ''));
            $quantity = (float)($item['quantity'] ?? 0);
            $unitPrice = (float)($item['unitPrice'] ?? 0);
            if ($description === '' || $quantity <= 0 || $unitPrice < 0) {
                continue;
            }
            $lineTotal = round($quantity * $unitPrice, 2);
            $subtotal += $lineTotal;
            $cleanItems[] = [
                'description' => $description,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'line_total' => $lineTotal,
            ];
        }

        if (count($cleanItems) === 0) {
            $pdo->rollBack();
            jsonResponse(['message' => 'No valid invoice items provided'], 422);
        }

        $taxAmount = round(($subtotal * $taxRate) / 100, 2);
        $totalAmount = round($subtotal + $taxAmount, 2);
        $paidAmount = (float)$existing['paid_amount'];
        $status = invoiceStatusFromAmounts($totalAmount, $paidAmount, $dueDate);

        $updateStmt = $pdo->prepare('UPDATE invoices
                                     SET issue_date = :issue_date, due_date = :due_date, subtotal = :subtotal, tax_rate = :tax_rate, tax_amount = :tax_amount, total_amount = :total_amount, status = :status, notes = :notes
                                     WHERE id = :id AND user_id = :user_id');
        $updateStmt->execute([
            'issue_date' => $issueDate,
            'due_date' => $dueDate,
            'subtotal' => $subtotal,
            'tax_rate' => $taxRate,
            'tax_amount' => $taxAmount,
            'total_amount' => $totalAmount,
            'status' => $status,
            'notes' => $notes,
            'id' => $invoiceId,
            'user_id' => $userId,
        ]);

        $pdo->prepare('DELETE FROM invoice_items WHERE invoice_id = :invoice_id')->execute(['invoice_id' => $invoiceId]);

        $itemStmt = $pdo->prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (:invoice_id, :description, :quantity, :unit_price, :line_total)');
        foreach ($cleanItems as $item) {
            $itemStmt->execute([
                'invoice_id' => $invoiceId,
                'description' => $item['description'],
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'line_total' => $item['line_total'],
            ]);
        }

        $pdo->commit();
        jsonResponse(['message' => 'Invoice updated']);
    }

    if ($method === 'DELETE' && preg_match('#^/invoices/(\d+)$#', $path, $matches)) {
        $userId = requireAuth();
        $invoiceId = (int)$matches[1];

        $stmt = db()->prepare('DELETE FROM invoices WHERE id = :id AND user_id = :user_id');
        $stmt->execute(['id' => $invoiceId, 'user_id' => $userId]);

        jsonResponse(['message' => 'Invoice deleted']);
    }

    if ($method === 'POST' && preg_match('#^/invoices/(\d+)/payments$#', $path, $matches)) {
        $userId = requireAuth();
        $invoiceId = (int)$matches[1];
        $data = jsonInput();
        $amount = round((float)($data['amount'] ?? 0), 2);
        $paymentDate = (string)($data['paymentDate'] ?? date('Y-m-d'));
        $paymentMethod = trim((string)($data['paymentMethod'] ?? 'BANK_TRANSFER'));
        $referenceNote = trim((string)($data['referenceNote'] ?? ''));

        if ($amount <= 0) {
            jsonResponse(['message' => 'Payment amount must be greater than 0'], 422);
        }

        $pdo = db();
        $pdo->beginTransaction();

        $invoiceStmt = $pdo->prepare('SELECT id, total_amount, paid_amount, due_date FROM invoices WHERE id = :id AND user_id = :user_id LIMIT 1');
        $invoiceStmt->execute(['id' => $invoiceId, 'user_id' => $userId]);
        $invoice = $invoiceStmt->fetch();

        if (!$invoice) {
            $pdo->rollBack();
            jsonResponse(['message' => 'Invoice not found'], 404);
        }

        $newPaidAmount = round((float)$invoice['paid_amount'] + $amount, 2);
        $status = invoiceStatusFromAmounts((float)$invoice['total_amount'], $newPaidAmount, (string)$invoice['due_date']);

        $paymentStmt = $pdo->prepare('INSERT INTO payments (invoice_id, amount, payment_date, payment_method, reference_note) VALUES (:invoice_id, :amount, :payment_date, :payment_method, :reference_note)');
        $paymentStmt->execute([
            'invoice_id' => $invoiceId,
            'amount' => $amount,
            'payment_date' => $paymentDate,
            'payment_method' => $paymentMethod,
            'reference_note' => $referenceNote,
        ]);

        $updateStmt = $pdo->prepare('UPDATE invoices SET paid_amount = :paid_amount, status = :status WHERE id = :id');
        $updateStmt->execute([
            'paid_amount' => $newPaidAmount,
            'status' => $status,
            'id' => $invoiceId,
        ]);

        $pdo->commit();
        jsonResponse(['message' => 'Payment recorded', 'paidAmount' => $newPaidAmount, 'status' => $status]);
    }

    if ($method === 'GET' && $path === '/dashboard') {
        $userId = requireAuth();
        $pdo = db();

        $statsStmt = $pdo->prepare('SELECT
                COALESCE(SUM(CASE WHEN status = "PAID" THEN total_amount ELSE 0 END), 0) AS revenue,
                COALESCE(SUM(CASE WHEN status IN ("PENDING", "PARTIALLY_PAID", "OVERDUE") THEN (total_amount - paid_amount) ELSE 0 END), 0) AS pending,
                COALESCE(SUM(CASE WHEN status = "OVERDUE" THEN (total_amount - paid_amount) ELSE 0 END), 0) AS overdue
            FROM invoices
            WHERE user_id = :user_id');
        $statsStmt->execute(['user_id' => $userId]);
        $stats = $statsStmt->fetch();

        $clientStmt = $pdo->prepare('SELECT COUNT(*) AS total_clients FROM clients WHERE user_id = :user_id');
        $clientStmt->execute(['user_id' => $userId]);
        $clients = $clientStmt->fetch();

        $recentStmt = $pdo->prepare('SELECT id, invoice_number, status, total_amount, paid_amount, due_date FROM invoices WHERE user_id = :user_id ORDER BY created_at DESC LIMIT 5');
        $recentStmt->execute(['user_id' => $userId]);

        jsonResponse([
            'revenue' => (float)$stats['revenue'],
            'pending' => (float)$stats['pending'],
            'overdue' => (float)$stats['overdue'],
            'totalClients' => (int)$clients['total_clients'],
            'recentInvoices' => $recentStmt->fetchAll(),
        ]);
    }

    if ($method === 'POST' && $path === '/seed/demo') {
        $userId = requireAuth();
        $pdo = db();
        $pdo->beginTransaction();

        $existing = $pdo->prepare('SELECT COUNT(*) AS total FROM invoices WHERE user_id = :user_id');
        $existing->execute(['user_id' => $userId]);
        if ((int)($existing->fetch()['total'] ?? 0) > 0) {
            $pdo->rollBack();
            jsonResponse(['message' => 'Demo seed skipped because invoices already exist for this account.'], 409);
        }

        $clients = [
            [
                'name' => 'Priya Sharma',
                'email' => 'priya@novaagency.in',
                'phone' => '9876543210',
                'company' => 'Nova Creative Agency',
                'billing_address' => 'Andheri East, Mumbai, Maharashtra',
            ],
            [
                'name' => 'Rohan Mehta',
                'email' => 'rohan@mehtaretail.com',
                'phone' => '9988776655',
                'company' => 'Mehta Retail Pvt Ltd',
                'billing_address' => 'Connaught Place, New Delhi, Delhi',
            ],
            [
                'name' => 'Ananya Rao',
                'email' => 'ananya@finopslabs.com',
                'phone' => '9123456780',
                'company' => 'FinOps Labs',
                'billing_address' => 'Indiranagar, Bengaluru, Karnataka',
            ],
        ];

        $clientStmt = $pdo->prepare('INSERT INTO clients (user_id, name, email, phone, company, billing_address) VALUES (:user_id, :name, :email, :phone, :company, :billing_address)');
        $clientIds = [];
        foreach ($clients as $client) {
            $clientStmt->execute([
                'user_id' => $userId,
                'name' => $client['name'],
                'email' => $client['email'],
                'phone' => $client['phone'],
                'company' => $client['company'],
                'billing_address' => $client['billing_address'],
            ]);
            $clientIds[] = (int)$pdo->lastInsertId();
        }

        $invoicePayloads = [
            [
                'client_id' => $clientIds[0],
                'invoice_number' => 'DEMO-INV-001',
                'issue_date' => date('Y-m-d', strtotime('-10 days')),
                'due_date' => date('Y-m-d', strtotime('+5 days')),
                'tax_rate' => 18,
                'paid_amount' => 5000,
                'notes' => 'Monthly design retainership',
                'items' => [
                    ['description' => 'Brand Design Sprint', 'quantity' => 1, 'unit_price' => 12000],
                    ['description' => 'Social Media Pack', 'quantity' => 2, 'unit_price' => 4000],
                ],
            ],
            [
                'client_id' => $clientIds[1],
                'invoice_number' => 'DEMO-INV-002',
                'issue_date' => date('Y-m-d', strtotime('-20 days')),
                'due_date' => date('Y-m-d', strtotime('-2 days')),
                'tax_rate' => 12,
                'paid_amount' => 0,
                'notes' => 'Website maintenance and support',
                'items' => [
                    ['description' => 'Maintenance Plan', 'quantity' => 1, 'unit_price' => 15000],
                ],
            ],
            [
                'client_id' => $clientIds[2],
                'invoice_number' => 'DEMO-INV-003',
                'issue_date' => date('Y-m-d', strtotime('-6 days')),
                'due_date' => date('Y-m-d', strtotime('+14 days')),
                'tax_rate' => 18,
                'paid_amount' => 23600,
                'notes' => 'Analytics dashboard integration',
                'items' => [
                    ['description' => 'Data Pipeline Setup', 'quantity' => 1, 'unit_price' => 10000],
                    ['description' => 'Dashboard Development', 'quantity' => 2, 'unit_price' => 5000],
                ],
            ],
        ];

        $invoiceStmt = $pdo->prepare('INSERT INTO invoices (user_id, client_id, invoice_number, issue_date, due_date, subtotal, tax_rate, tax_amount, total_amount, paid_amount, status, notes)
                                      VALUES (:user_id, :client_id, :invoice_number, :issue_date, :due_date, :subtotal, :tax_rate, :tax_amount, :total_amount, :paid_amount, :status, :notes)');
        $itemStmt = $pdo->prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, line_total) VALUES (:invoice_id, :description, :quantity, :unit_price, :line_total)');
        $paymentStmt = $pdo->prepare('INSERT INTO payments (invoice_id, amount, payment_date, payment_method, reference_note) VALUES (:invoice_id, :amount, :payment_date, :payment_method, :reference_note)');

        foreach ($invoicePayloads as $payload) {
            $subtotal = 0.0;
            foreach ($payload['items'] as $item) {
                $subtotal += round((float)$item['quantity'] * (float)$item['unit_price'], 2);
            }
            $taxAmount = round(($subtotal * (float)$payload['tax_rate']) / 100, 2);
            $totalAmount = round($subtotal + $taxAmount, 2);
            $paidAmount = min((float)$payload['paid_amount'], $totalAmount);
            $status = invoiceStatusFromAmounts($totalAmount, $paidAmount, $payload['due_date']);

            $invoiceStmt->execute([
                'user_id' => $userId,
                'client_id' => $payload['client_id'],
                'invoice_number' => $payload['invoice_number'],
                'issue_date' => $payload['issue_date'],
                'due_date' => $payload['due_date'],
                'subtotal' => $subtotal,
                'tax_rate' => $payload['tax_rate'],
                'tax_amount' => $taxAmount,
                'total_amount' => $totalAmount,
                'paid_amount' => $paidAmount,
                'status' => $status,
                'notes' => $payload['notes'],
            ]);

            $invoiceId = (int)$pdo->lastInsertId();

            foreach ($payload['items'] as $item) {
                $lineTotal = round((float)$item['quantity'] * (float)$item['unit_price'], 2);
                $itemStmt->execute([
                    'invoice_id' => $invoiceId,
                    'description' => $item['description'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'line_total' => $lineTotal,
                ]);
            }

            if ($paidAmount > 0) {
                $paymentStmt->execute([
                    'invoice_id' => $invoiceId,
                    'amount' => $paidAmount,
                    'payment_date' => date('Y-m-d', strtotime('-1 days')),
                    'payment_method' => 'BANK_TRANSFER',
                    'reference_note' => 'Demo payment entry',
                ]);
            }
        }

        $pdo->commit();
        jsonResponse(['message' => 'Demo data seeded successfully']);
    }

    jsonResponse(['message' => 'Route not found'], 404);
} catch (PDOException $exception) {
    jsonResponse([
        'message' => 'Database error',
        'error' => $exception->getMessage(),
    ], 500);
} catch (Throwable $exception) {
    jsonResponse([
        'message' => 'Server error',
        'error' => $exception->getMessage(),
    ], 500);
}
