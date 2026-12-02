<?php

declare(strict_types=1);

$vendor = dirname(__DIR__) . '/vendor/autoload.php';
if (is_file($vendor)) {
    require $vendor;
} else {
    spl_autoload_register(static function (string $class): void {
        $prefix = 'App\\';
        if (!str_starts_with($class, $prefix)) {
            return;
        }
        $relative = str_replace('\\', '/', substr($class, strlen($prefix)));
        $file = dirname(__DIR__) . '/src/' . $relative . '.php';
        if (is_file($file)) {
            require $file;
        }
    });
}

require dirname(__DIR__) . '/src/http.php';

$root = dirname(__DIR__, 2);
$uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if (str_starts_with($uri, '/api')) {
    try {
        $db = new App\Database(
            getenv('DB_PATH') ?: $root . '/backend/storage/app.sqlite',
            $root . '/backend/database/schema.sql',
        );
        (new App\Router(
            $db,
            $root . '/routes',
            getenv('SCREENSHOT_DIR') ?: $root . '/backend/storage/screenshots',
            getenv('TRACK_DIR') ?: $root . '/backend/storage/tracks',
        ))->dispatch($method, $uri);
    } catch (Throwable $e) {
        error_log($e->getMessage());
        if (!headers_sent()) {
            json_response(500, ['error' => 'Нещо се счупи. Опитай пак.']);
        }
    }
    return;
}

if (str_starts_with($uri, '/media/')) {
    send_media($root . '/media', substr($uri, strlen('/media/')));
    return;
}

$public = __DIR__;
$publicReal = realpath($public) ?: $public;
if ($uri !== '/') {
    $candidate = realpath($publicReal . $uri);
    if (
        $candidate
        && is_file($candidate)
        && str_starts_with($candidate, $publicReal . DIRECTORY_SEPARATOR)
    ) {
        return false;
    }
}

$html = $public . '/index.html';
if (is_file($html)) {
    header('Content-Type: text/html; charset=utf-8');
    readfile($html);
    return;
}

http_response_code(404);
header('Content-Type: text/plain; charset=utf-8');
echo 'Липсва страницата.';
