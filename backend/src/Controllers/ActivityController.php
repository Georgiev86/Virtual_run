<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;

final class ActivityController
{
    private const SPORTS = ['run', 'walk', 'ride'];

    public function __construct(private Database $db, private string $screenshotDir)
    {
    }

    public function create(): void
    {
        $code = strtoupper(trim((string) ($_POST['code'] ?? '')));
        $sport = trim((string) ($_POST['sport'] ?? ''));
        $km = $this->kilometres($_POST['km'] ?? null);

        if (preg_match('/^[A-Z0-9]{8}$/', $code) !== 1) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }
        if (!in_array($sport, self::SPORTS, true)) {
            json_response(422, ['error' => 'Избери спорт.']);
            return;
        }
        if ($km === null) {
            json_response(422, ['error' => 'Километрите трябва да са между 0.1 и 200.']);
            return;
        }

        $participant = $this->db->one('SELECT id, total_km FROM participants WHERE code = ?', [$code]);
        if (!$participant) {
            json_response(404, ['error' => 'Няма участник с този код.']);
            return;
        }

        $stored = $this->storeScreenshot();
        if ($stored === null) {
            return;
        }

        $now = gmdate('c');
        $pdo = $this->db->pdo();
        $pdo->beginTransaction();
        try {
            $this->db->run(
                'INSERT INTO activities (participant_id, sport, km, screenshot_path, source, external_id, created_at)
                 VALUES (?, ?, ?, ?, ?, NULL, ?)',
                [$participant['id'], $sport, $km, $stored, 'manual', $now],
            );
            $id = (int) $pdo->lastInsertId();
            $total = round((float) $participant['total_km'] + $km, 2);
            $this->db->run('UPDATE participants SET total_km = ? WHERE id = ?', [$total, $participant['id']]);
            $pdo->commit();
        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            @unlink($this->screenshotDir . '/' . $stored);
            throw $e;
        }

        json_response(201, [
            'total_km' => $total,
            'activity' => [
                'id' => $id,
                'sport' => $sport,
                'km' => $km,
                'created_at' => $now,
                'has_screenshot' => true,
            ],
        ]);
    }

    private function kilometres(mixed $raw): ?float
    {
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

    private function storeScreenshot(): ?string
    {
        $file = $_FILES['screenshot'] ?? null;
        if (!is_array($file) || !is_uploaded_file((string) ($file['tmp_name'] ?? ''))) {
            json_response(422, ['error' => 'Прикачи снимка на тренировката.']);
            return null;
        }
        if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            json_response(422, ['error' => 'Снимката не се качи.']);
            return null;
        }
        if (($file['size'] ?? 0) > 8 * 1024 * 1024) {
            json_response(422, ['error' => 'Снимката е над 8 MB.']);
            return null;
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file((string) $file['tmp_name']);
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
        if (!move_uploaded_file((string) $file['tmp_name'], $this->screenshotDir . '/' . $name)) {
            json_response(500, ['error' => 'Не успях да запиша снимката.']);
            return null;
        }
        return $name;
    }
}
