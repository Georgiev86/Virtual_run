<?php

declare(strict_types=1);

namespace App;

use App\Controllers\ActivityController;
use App\Controllers\AdminController;
use App\Controllers\ProgressController;
use App\Controllers\RegisterController;
use App\Controllers\RouteController;
use App\Controllers\StravaController;

final class Router
{
    public function __construct(
        private Database $db,
        private string $routesDir,
        private string $screenshotDir,
        private string $trackDir,
    ) {
    }

    public function dispatch(string $method, string $path): void
    {
        $path = rtrim($path, '/') ?: '/';

        if ($method === 'POST' && $path === '/api/register') {
            (new RegisterController($this->db))->create();
            return;
        }
        if ($method === 'GET' && preg_match('#^/api/progress/([A-Za-z0-9]{8})$#', $path, $m)) {
            (new ProgressController($this->db, $this->screenshotDir, $this->trackDir))->show($m[1]);
            return;
        }
        if ($method === 'GET' && preg_match('#^/api/progress/([A-Za-z0-9]{8})/screenshot/(\d+)$#', $path, $m)) {
            (new ProgressController($this->db, $this->screenshotDir, $this->trackDir))->screenshot($m[1], (int) $m[2]);
            return;
        }
        if ($method === 'POST' && $path === '/api/add-activity') {
            (new ActivityController($this->db, $this->screenshotDir, $this->trackDir, $this->routesDir))->create();
            return;
        }
        if ($method === 'GET' && $path === '/api/route') {
            (new RouteController($this->db, $this->routesDir))->show();
            return;
        }
        if ($method === 'POST' && $path === '/api/admin/login') {
            (new AdminController($this->db, $this->screenshotDir))->login();
            return;
        }
        if ($method === 'POST' && $path === '/api/admin/logout') {
            (new AdminController($this->db, $this->screenshotDir))->logout();
            return;
        }
        if ($method === 'GET' && $path === '/api/admin/participants') {
            (new AdminController($this->db, $this->screenshotDir))->participants();
            return;
        }
        if ($method === 'POST' && preg_match('#^/api/admin/participants/(\d+)/km$#', $path, $m)) {
            (new AdminController($this->db, $this->screenshotDir))->addKm((int) $m[1]);
            return;
        }
        if ($method === 'GET' && preg_match('#^/api/admin/screenshot/(\d+)$#', $path, $m)) {
            (new AdminController($this->db, $this->screenshotDir))->screenshot((int) $m[1]);
            return;
        }
        // Обмен и импорт от Strava. Ключовете са в средата, не тук.
        if ($method === 'POST' && $path === '/api/strava/exchange') {
            (new StravaController())->exchange();
            return;
        }
        if ($method === 'POST' && $path === '/api/strava/import') {
            (new StravaController())->import();
            return;
        }

        json_response(404, ['error' => 'Няма такъв адрес.']);
    }
}
