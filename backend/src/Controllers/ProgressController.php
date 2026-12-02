<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class ProgressController
{
    public function __construct(
        private Database $db,
        private string $screenshotDir,
        private string $trackDir,
    ) {
    }

    public function show(string $code): void
    {
        $code = strtoupper($code);
        $row = $this->participant($code);
        if (!$row) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }

        json_response(200, [
            'participant' => [
                'code' => $row['code'],
                'name' => $row['name'],
                'total_km' => (float) $row['total_km'],
                'courier' => $row['courier'],
                'created_at' => $row['created_at'],
            ],
            'route' => [
                'slug' => $row['slug'],
                'title' => $row['title'],
                'km' => (float) $row['km'],
                'has_medal' => (int) $row['has_medal'] === 1,
                'region' => $row['region'],
            ],
            'activities' => $this->activities((int) $row['id']),
        ]);
    }

    public function screenshot(string $code, int $activityId): void
    {
        $code = strtoupper($code);
        $row = $this->participant($code);
        if (!$row) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }
        $shot = $this->db->one(
            'SELECT screenshot_path FROM activities WHERE id = ? AND participant_id = ?',
            [$activityId, $row['id']],
        );
        $path = is_array($shot) ? $shot['screenshot_path'] : null;
        send_stored_image($this->screenshotDir, is_string($path) ? $path : null);
    }

    private function participant(string $code): ?array
    {
        if (preg_match('/^[A-Z0-9]{8}$/', $code) !== 1) {
            return null;
        }
        return $this->db->one(
            'SELECT p.id, p.code, p.name, p.total_km, p.courier, p.created_at,
                    r.slug, r.title, r.km, r.has_medal, r.region
             FROM participants p
             JOIN routes r ON r.id = p.route_id
             WHERE p.code = ?',
            [$code],
        );
    }

    private function activities(int $participantId): array
    {
        $rows = $this->db->all(
            'SELECT id, sport, km, created_at, screenshot_path, track_path
             FROM activities
             WHERE participant_id = ?
             ORDER BY id ASC',
            [$participantId],
        );
        return array_map(function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'sport' => $row['sport'],
                'km' => (float) $row['km'],
                'created_at' => $row['created_at'],
                'has_screenshot' => $row['screenshot_path'] !== null && $row['screenshot_path'] !== '',
                'track' => $this->track(is_string($row['track_path'] ?? null) ? $row['track_path'] : null),
            ];
        }, $rows);
    }

    /** @return list<array{0: float, 1: float}>|null */
    private function track(?string $name): ?array
    {
        if ($name === null || preg_match('/^[a-f0-9]{32}\.json$/', $name) !== 1) {
            return null;
        }
        $base = realpath($this->trackDir);
        $file = $base ? realpath($base . '/' . $name) : false;
        if ($base === false || $file === false || !is_file($file) || !str_starts_with($file, $base . DIRECTORY_SEPARATOR)) {
            return null;
        }
        $data = json_decode((string) file_get_contents($file), true);
        $coordinates = is_array($data) ? ($data['geometry']['coordinates'] ?? null) : null;
        return is_array($coordinates) ? $coordinates : null;
    }
}
