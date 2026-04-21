<?php

declare(strict_types=1);

function jsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $payload = json_decode($raw, true);
    return is_array($payload) ? $payload : [];
}

function jsonResponse(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function currentUserId(): ?int
{
    return isset($_SESSION['user_id']) ? (int) $_SESSION['user_id'] : null;
}

function requireAuth(): int
{
    $userId = currentUserId();
    if ($userId === null) {
        jsonResponse(['message' => 'Unauthorized'], 401);
    }
    return $userId;
}

function invoiceStatusFromAmounts(float $total, float $paid, ?string $dueDate): string
{
    if ($paid >= $total && $total > 0) {
        return 'PAID';
    }

    if ($dueDate !== null && $dueDate !== '' && strtotime($dueDate) < strtotime(date('Y-m-d'))) {
        return 'OVERDUE';
    }

    return $paid > 0 ? 'PARTIALLY_PAID' : 'PENDING';
}
