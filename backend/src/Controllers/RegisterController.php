<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Database;
use PDOException;

final class RegisterController
{
    public function __construct(private Database $db)
    {
    }

    public function create(): void
    {
        $body = read_json();
        $name = trim((string) ($body['name'] ?? ''));
        $email = trim((string) ($body['email'] ?? ''));
        $phone = trim((string) ($body['phone'] ?? ''));
        $slug = trim((string) ($body['route'] ?? ''));
        $courier = trim((string) ($body['courier'] ?? ''));

        if (mb_strlen($name) < 2 || mb_strlen($name) > 80) {
            json_response(422, ['error' => 'Напиши името си.']);
            return;
        }
        if (mb_strlen($email) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            json_response(422, ['error' => 'Имейлът не изглежда верен.']);
            return;
        }
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if (strlen($digits) < 8 || strlen($digits) > 15) {
            json_response(422, ['error' => 'Телефонът не изглежда верен.']);
            return;
        }

        $route = $this->db->one(
            'SELECT id, has_medal FROM routes WHERE slug = ?',
            [$slug],
        );
        if (!$route) {
            json_response(422, ['error' => 'Избери дистанция.']);
            return;
        }

        $hasMedal = (int) $route['has_medal'] === 1;
        if ($hasMedal && mb_strlen($courier) < 3) {
            json_response(422, ['error' => 'Напиши офис на Еконт или Спиди.']);
            return;
        }
        if (mb_strlen($courier) > 160) {
            json_response(422, ['error' => 'Офисът е твърде дълъг.']);
            return;
        }
        if (!$hasMedal) {
            $courier = '';
        }

        $now = gmdate('c');
        for ($attempt = 0; $attempt < 6; $attempt++) {
            $code = $this->makeCode();
            try {
                $this->db->run(
                    'INSERT INTO participants (code, route_id, name, email, phone, courier, total_km, created_at)
                     VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
                    [$code, $route['id'], $name, $email, $phone, $courier !== '' ? $courier : null, $now],
                );
                json_response(201, [
                    'code' => $code,
                    'url' => '/my-progress/' . $code,
                ]);
                return;
            } catch (PDOException $e) {
                if (!str_contains($e->getMessage(), 'UNIQUE')) {
                    throw $e;
                }
            }
        }

        json_response(500, ['error' => 'Не успях да издам код. Опитай пак.']);
    }

    private function makeCode(): string
    {
        $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        $max = strlen($alphabet) - 1;
        $code = '';
        for ($i = 0; $i < 8; $i++) {
            $code .= $alphabet[random_int(0, $max)];
        }
        return $code;
    }
}
