<?php

declare(strict_types=1);

function json_response(int $status, array $payload): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
}

function read_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || $raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function start_admin_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_name('haydushki');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
    ]);
    session_start();
}

function admin_signed_in(): bool
{
    start_admin_session();
    return !empty($_SESSION['admin']);
}

function send_media(string $root, string $relative): void
{
    $relative = ltrim($relative, '/');
    $base = realpath($root);
    if ($relative === '' || str_contains($relative, '..') || $base === false) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Липсва файл.';
        return;
    }
    $file = realpath($base . '/' . $relative);
    if ($file === false || !is_file($file) || !str_starts_with($file, $base . DIRECTORY_SEPARATOR)) {
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo 'Липсва файл.';
        return;
    }
    $types = [
        'mp4' => 'video/mp4',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'webp' => 'image/webp',
    ];
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: public, max-age=86400');
    header('Content-Length: ' . (string) filesize($file));
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'HEAD') {
        return;
    }
    readfile($file);
}

function send_stored_image(string $dir, ?string $name): void
{
    if ($name === null || $name === '' || preg_match('/^[a-f0-9]{32}\.(jpg|png|webp)$/', $name) !== 1) {
        json_response(404, ['error' => 'Няма снимка.']);
        return;
    }
    $base = realpath($dir);
    $file = $base ? realpath($base . '/' . $name) : false;
    if ($base === false || $file === false || !is_file($file) || !str_starts_with($file, $base . DIRECTORY_SEPARATOR)) {
        json_response(404, ['error' => 'Няма снимка.']);
        return;
    }
    $types = ['jpg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    header('Content-Type: ' . $types[$ext]);
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=3600');
    header('Content-Length: ' . (string) filesize($file));
    readfile($file);
}
