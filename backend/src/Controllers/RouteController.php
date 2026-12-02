<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class RouteController
{
    private const FILES = [
        'haydushki-50' => 'haydushki-50.json',
        'haydushki-30' => 'haydushki-50.json',
        'sofia-12' => 'sofia-12.json',
        'plovdiv-12' => 'plovdiv-12.json',
        'varna-10' => 'varna-10.json',
        'burgas-15' => 'burgas-15.json',
        'elenovo-4' => 'elenovo-4.json',
        'elenovo-10' => 'elenovo-10.json',
        'elenovo-21' => 'elenovo-21.json',
    ];

    public function __construct(private Database $db, private string $routesDir)
    {
    }

    public function show(): void
    {
        $slug = $_GET['slug'] ?? 'haydushki-50';
        if (!is_string($slug) || !isset(self::FILES[$slug])) {
            json_response(404, ['error' => 'Няма такова трасе.']);
            return;
        }

        $route = $this->db->one(
            'SELECT slug, title, km, has_medal, region FROM routes WHERE slug = ?',
            [$slug],
        );
        if (!$route) {
            json_response(404, ['error' => 'Няма такова трасе.']);
            return;
        }

        $path = $this->routesDir . '/' . self::FILES[$slug];
        $raw = is_file($path) ? file_get_contents($path) : false;
        $geojson = $raw ? json_decode($raw, true) : null;
        if (!is_array($geojson)) {
            json_response(500, ['error' => 'Линията на трасето не се чете.']);
            return;
        }

        json_response(200, [
            'route' => [
                'slug' => $route['slug'],
                'title' => $route['title'],
                'km' => (float) $route['km'],
                'has_medal' => (int) $route['has_medal'] === 1,
                'region' => $route['region'],
            ],
            'geojson' => $geojson,
        ]);
    }
}
