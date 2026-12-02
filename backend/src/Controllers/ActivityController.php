<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use App\Track;

final class ActivityController
{
    private const SPORTS = ['run', 'walk', 'ride'];

    private const ROUTE_FILES = [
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

    public function __construct(
        private Database $db,
        private string $screenshotDir,
        private string $trackDir,
        private string $routesDir,
    ) {
    }

    public function create(): void
    {
        $code = strtoupper(trim((string) ($_POST['code'] ?? '')));
        $sport = trim((string) ($_POST['sport'] ?? ''));
        $kmGiven = false;
        $km = $this->kilometres($_POST['km'] ?? null, $kmGiven);

        if (preg_match('/^[A-Z0-9]{8}$/', $code) !== 1) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }
        if (!in_array($sport, self::SPORTS, true)) {
            json_response(422, ['error' => 'Избери спорт.']);
            return;
        }
        if ($kmGiven && $km === null) {
            json_response(422, ['error' => 'Километрите трябва да са между 0.1 и 200.']);
            return;
        }

        $participant = $this->db->one(
            'SELECT p.id, p.total_km, r.slug, r.km AS route_km
             FROM participants p
             JOIN routes r ON r.id = p.route_id
             WHERE p.code = ?',
            [$code],
        );
        if (!$participant) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }
        $left = round((float) $participant['route_km'] - (float) $participant['total_km'], 2);
        if ($left < 0.1) {
            json_response(422, ['error' => 'Тази пътека е изпълнена. Избери друга.']);
            return;
        }

        $upload = $this->upload();
        if ($this->uploadError !== null) {
            json_response(422, ['error' => $this->uploadError]);
            return;
        }

        $storedShot = null;
        $storedTrack = null;
        $routeSaved = false;
        if ($upload !== null) {
            $parsed = Track::fromFile($upload['tmp'], $upload['name']);
            if (is_array($parsed) && isset($parsed['error'])) {
                json_response(422, ['error' => $parsed['error']]);
                return;
            }
            if (is_array($parsed) && isset($parsed['coordinates'])) {
                if ($km === null) {
                    $km = $parsed['km'];
                }
                $storedTrack = $this->storeTrack($parsed['coordinates'], $parsed['km']);
                if ($storedTrack === null) {
                    return;
                }
                $routeSaved = $this->keepRouteIfMissing((string) $participant['slug'], $parsed['coordinates'], $parsed['km']);
            } else {
                $storedShot = $this->storeScreenshot($upload);
                if ($storedShot === null) {
                    return;
                }
            }
        }
        if ($km === null) {
            json_response(422, ['error' => 'Напиши километрите, между 0.1 и 200.']);
            return;
        }
        if ($km > $left) {
            $km = $left;
        }

        $now = gmdate('c');
        $pdo = $this->db->pdo();
        $pdo->beginTransaction();
        try {
            $this->db->run(
                'INSERT INTO activities (participant_id, sport, km, screenshot_path, track_path, source, external_id, created_at)
                 VALUES (?, ?, ?, ?, ?, ?, NULL, ?)',
                [$participant['id'], $sport, $km, $storedShot, $storedTrack, 'manual', $now],
            );
            $id = (int) $pdo->lastInsertId();
            $total = round((float) $participant['total_km'] + $km, 2);
            $this->db->run('UPDATE participants SET total_km = ? WHERE id = ?', [$total, $participant['id']]);
            $pdo->commit();
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            if ($storedShot) {
                @unlink($this->screenshotDir . '/' . $storedShot);
            }
            if ($storedTrack) {
                @unlink($this->trackDir . '/' . $storedTrack);
            }
            throw $e;
        }

        json_response(201, [
            'total_km' => $total,
            'route_saved' => $routeSaved,
            'activity' => [
                'id' => $id,
                'sport' => $sport,
                'km' => $km,
                'created_at' => $now,
                'has_screenshot' => $storedShot !== null,
                'has_track' => $storedTrack !== null,
            ],
        ]);
    }

    private ?string $uploadError = null;

    private function kilometres(mixed $raw, bool &$given): ?float
    {
        $given = !($raw === null || (is_string($raw) && trim($raw) === ''));
        if (!$given) {
            return null;
        }
        if (!is_string($raw) && !is_int($raw) && !is_float($raw)) {
            return null;
        }
        $normalized = str_replace(',', '.', trim((string) $raw));
        if (!is_numeric($normalized)) {
            return null;
        }
        $km = round((float) $normalized, 2);
        if ($km < 0.1 || $km > 200) {
            return null;
        }
        return $km;
    }

    /**
     * @return array{tmp: string, name: string}|null
     */
    private function upload(): ?array
    {
        $file = $_FILES['file'] ?? $_FILES['screenshot'] ?? null;
        if (!is_array($file)) {
            return null;
        }
        $error = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($error === UPLOAD_ERR_NO_FILE || ($file['tmp_name'] ?? '') === '') {
            return null;
        }
        if (!is_uploaded_file((string) $file['tmp_name'])) {
            $this->uploadError = 'Файлът не се качи.';
            return null;
        }
        if ($error !== UPLOAD_ERR_OK) {
            $this->uploadError = 'Файлът не се качи.';
            return null;
        }
        if (($file['size'] ?? 0) > 8 * 1024 * 1024) {
            $this->uploadError = 'Файлът е над 8 MB.';
            return null;
        }
        return [
            'tmp' => (string) $file['tmp_name'],
            'name' => (string) ($file['name'] ?? 'file'),
        ];
    }

    /**
     * @param list<array{0: float, 1: float}> $coordinates
     */
    private function storeTrack(array $coordinates, float $km): ?string
    {
        if (!is_dir($this->trackDir) && !mkdir($this->trackDir, 0775, true) && !is_dir($this->trackDir)) {
            json_response(500, ['error' => 'Не успях да запиша трасето.']);
            return null;
        }
        $name = bin2hex(random_bytes(16)) . '.json';
        $json = json_encode(Track::feature($coordinates, $km), JSON_UNESCAPED_UNICODE);
        if ($json === false || file_put_contents($this->trackDir . '/' . $name, $json, LOCK_EX) === false) {
            json_response(500, ['error' => 'Не успях да запиша трасето.']);
            return null;
        }
        return $name;
    }

    /**
     * @param list<array{0: float, 1: float}> $coordinates
     */
    private function keepRouteIfMissing(string $slug, array $coordinates, float $km): bool
    {
        $file = self::ROUTE_FILES[$slug] ?? null;
        if ($file === null) {
            return false;
        }
        $json = json_encode(Track::feature($coordinates, $km), JSON_UNESCAPED_UNICODE);
        if ($json === false) {
            return false;
        }
        return Track::saveIfMissing($this->routesDir . '/' . $file, $json);
    }

    /**
     * @param array{tmp: string, name: string} $file
     */
    private function storeScreenshot(array $file): ?string
    {
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($file['tmp']);
        $exts = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        if (!is_string($mime) || !isset($exts[$mime])) {
            json_response(422, ['error' => 'Снимката трябва да е JPG, PNG или WEBP.']);
            return null;
        }
        if (!is_dir($this->screenshotDir) && !mkdir($this->screenshotDir, 0775, true) && !is_dir($this->screenshotDir)) {
            json_response(500, ['error' => 'Не успях да запиша снимката.']);
            return null;
        }
        $name = bin2hex(random_bytes(16)) . '.' . $exts[$mime];
        if (!move_uploaded_file($file['tmp'], $this->screenshotDir . '/' . $name)) {
            json_response(500, ['error' => 'Не успях да запиша снимката.']);
            return null;
        }
        return $name;
    }
}
