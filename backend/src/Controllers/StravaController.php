<?php

declare(strict_types=1);

namespace App\Controllers;

final class StravaController
{
    public function exchange(): void
    {
        $this->unavailable();
    }

    public function import(): void
    {
        $this->unavailable();
    }

    private function unavailable(): void
    {
        $ready = (getenv('STRAVA_CLIENT_ID') ?: '') !== '' && (getenv('STRAVA_CLIENT_SECRET') ?: '') !== '';
        json_response(501, [
            'error' => $ready
                ? 'Обменът със Strava още не е вързан.'
                : 'Strava още не е включена. Засега запиши километрите от формата.',
        ]);
    }
}
