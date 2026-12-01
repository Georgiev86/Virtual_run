<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class AdminController
{
    public function __construct(private Database $db, private string $screenshotDir)
    {
    }

    public function login(): void
    {
        start_admin_session();
        $password = (string) (read_json()['password'] ?? '');
        $expected = getenv('ADMIN_PASSWORD') ?: '';
        if ($expected === '' || $password === '' || !hash_equals($expected, $password)) {
            json_response(401, ['error' => 'Грешна парола.']);
            return;
        }
        session_regenerate_id(true);
        $_SESSION['admin'] = true;
        json_response(200, ['ok' => true]);
    }

    public function logout(): void
    {
        start_admin_session();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                (bool) $params['secure'],
                (bool) $params['httponly'],
            );
        }
        session_destroy();
        json_response(200, ['ok' => true]);
    }

    public function participants(): void
    {
        if (!$this->guard()) {
            return;
        }
        $people = $this->db->all(
            'SELECT p.id, p.code, p.name, p.email, p.phone, p.courier, p.total_km, p.created_at,
                    r.slug, r.title, r.km, r.has_medal, r.region
             FROM participants p
             JOIN routes r ON r.id = p.route_id
             ORDER BY p.created_at DESC, p.id DESC',
        );
        $activities = $this->db->all(
            'SELECT id, participant_id, sport, km, created_at, screenshot_path
             FROM activities
             ORDER BY id ASC',
        );
        $byPerson = [];
        foreach ($activities as $row) {
            $byPerson[(int) $row['participant_id']][] = [
                'id' => (int) $row['id'],
                'sport' => $row['sport'],
                'km' => (float) $row['km'],
                'created_at' => $row['created_at'],
                'has_screenshot' => $row['screenshot_path'] !== null && $row['screenshot_path'] !== '',
            ];
        }

        json_response(200, [
            'participants' => array_map(static function (array $row) use ($byPerson): array {
                return [
                    'id' => (int) $row['id'],
                    'code' => $row['code'],
                    'name' => $row['name'],
                    'email' => $row['email'],
                    'phone' => $row['phone'],
                    'courier' => $row['courier'],
                    'total_km' => (float) $row['total_km'],
                    'created_at' => $row['created_at'],
                    'route' => [
                        'slug' => $row['slug'],
                        'title' => $row['title'],
                        'km' => (float) $row['km'],
                        'has_medal' => (int) $row['has_medal'] === 1,
                        'region' => $row['region'],
                    ],
                    'activities' => $byPerson[(int) $row['id']] ?? [],
                ];
            }, $people),
        ]);
    }

    public function addKm(int $id): void
    {
        if (!$this->guard()) {
            return;
        }
        $body = read_json();
        $normalized = str_replace(',', '.', trim((string) ($body['km'] ?? '')));
        $sport = (string) ($body['sport'] ?? 'run');
        if (!in_array($sport, ['run', 'walk', 'ride'], true)) {
            $sport = 'run';
        }
        if (!is_numeric($normalized)) {
            json_response(422, ['error' => 'Километрите трябва да са между 0.1 и 200.']);
            return;
        }
        $km = round((float) $normalized, 2);
        if ($km < 0.1 || $km > 200) {
            json_response(422, ['error' => 'Километрите трябва да са между 0.1 и 200.']);
            return;
        }
        $participant = $this->db->one('SELECT id, total_km FROM participants WHERE id = ?', [$id]);
        if (!$participant) {
            json_response(404, ['error' => 'Няма такъв участник.']);
            return;
        }

        $now = gmdate('c');
        $pdo = $this->db->pdo();
        $pdo->beginTransaction();
        try {
            $this->db->run(
                'INSERT INTO activities (participant_id, sport, km, screenshot_path, source, external_id, created_at)
                 VALUES (?, ?, ?, NULL, ?, NULL, ?)',
                [$id, $sport, $km, 'manual', $now],
            );
            $total = round((float) $participant['total_km'] + $km, 2);
            $this->db->run('UPDATE participants SET total_km = ? WHERE id = ?', [$total, $id]);
            $pdo->commit();
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $e;
        }

        json_response(200, ['total_km' => $total]);
    }

    public function screenshot(int $activityId): void
    {
        if (!$this->guard()) {
            return;
        }
        $shot = $this->db->one('SELECT screenshot_path FROM activities WHERE id = ?', [$activityId]);
        $path = is_array($shot) ? $shot['screenshot_path'] : null;
        send_stored_image($this->screenshotDir, is_string($path) ? $path : null);
    }

    private function guard(): bool
    {
        if (!admin_signed_in()) {
            json_response(401, ['error' => 'Влез с паролата.']);
            return false;
        }
        return true;
    }
}
