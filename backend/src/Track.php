<?php

declare(strict_types=1);

namespace App;

final class Track
{
    /**
     * @return array{coordinates: list<array{0: float, 1: float}>, km: float}|array{error: string}|null
     */
    public static function fromFile(string $path, string $filename): ?array
    {
        $raw = file_get_contents($path);
        if ($raw === false || $raw === '') {
            return ['error' => 'Файлът е празен.'];
        }
        $name = strtolower($filename);
        $isJson = str_ends_with($name, '.json') || str_ends_with($name, '.geojson') || str_starts_with(ltrim($raw), '{') || str_starts_with(ltrim($raw), '[');
        $isGpx = str_ends_with($name, '.gpx') || str_contains($raw, '<trkpt') || str_contains($raw, '<gpx');
        if (!$isJson && !$isGpx) {
            return null;
        }
        $coordinates = $isGpx ? self::gpx($raw) : self::geojson($raw);
        if ($coordinates === null) {
            return ['error' => 'Не виждам линия във файла. Чакам GPX или GeoJSON.'];
        }
        $coordinates = self::thin($coordinates, 1500);
        if (count($coordinates) < 2) {
            return ['error' => 'Трасето трябва да има поне две точки.'];
        }
        $km = self::lengthKm($coordinates);
        if ($km < 0.1) {
            return ['error' => 'Трасето е по-късо от 0.1 км.'];
        }
        return ['coordinates' => $coordinates, 'km' => $km];
    }

    /**
     * @param list<array{0: float, 1: float}> $coordinates
     */
    public static function feature(array $coordinates, float $km): array
    {
        return [
            'type' => 'Feature',
            'properties' => ['km' => $km],
            'geometry' => [
                'type' => 'LineString',
                'coordinates' => $coordinates,
            ],
        ];
    }

    public static function saveIfMissing(string $path, string $json): bool
    {
        if (is_file($path) && filesize($path) > 0) {
            return false;
        }
        $dir = dirname($path);
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            return false;
        }
        return file_put_contents($path, $json, LOCK_EX) !== false;
    }

    /**
     * @return list<array{0: float, 1: float}>|null
     */
    private static function gpx(string $raw): ?array
    {
        if (!preg_match_all('/<trkpt\b([^>]*)>/i', $raw, $tags)) {
            return null;
        }
        $points = [];
        foreach ($tags[1] as $attrs) {
            if (!preg_match('/\blat="([+-]?\d+(?:\.\d+)?)"/i', $attrs, $lat)) {
                continue;
            }
            if (!preg_match('/\blon="([+-]?\d+(?:\.\d+)?)"/i', $attrs, $lon)) {
                continue;
            }
            $point = self::pair((float) $lon[1], (float) $lat[1]);
            if ($point) {
                $points[] = $point;
            }
        }
        return $points === [] ? null : $points;
    }

    /**
     * @return list<array{0: float, 1: float}>|null
     */
    private static function geojson(string $raw): ?array
    {
        $data = json_decode($raw, true);
        if (!is_array($data)) {
            return null;
        }
        $lines = [];
        self::collect($data, $lines);
        return $lines === [] ? null : $lines;
    }

    /**
     * @param list<array{0: float, 1: float}> $into
     */
    private static function collect(mixed $node, array &$into): void
    {
        if (!is_array($node)) {
            return;
        }
        $type = $node['type'] ?? null;
        if ($type === 'LineString' && isset($node['coordinates'])) {
            foreach ($node['coordinates'] as $pair) {
                if (!is_array($pair) || count($pair) < 2) {
                    continue;
                }
                $point = self::pair((float) $pair[0], (float) $pair[1]);
                if ($point) {
                    $into[] = $point;
                }
            }
            return;
        }
        if ($type === 'MultiLineString' && isset($node['coordinates'])) {
            foreach ($node['coordinates'] as $line) {
                self::collect(['type' => 'LineString', 'coordinates' => $line], $into);
            }
            return;
        }
        foreach (['geometry', 'features', 'geometries'] as $key) {
            if (!isset($node[$key])) {
                continue;
            }
            $child = $node[$key];
            if (isset($child['type'])) {
                self::collect($child, $into);
                continue;
            }
            if (is_array($child)) {
                foreach ($child as $item) {
                    self::collect($item, $into);
                }
            }
        }
    }

    /**
     * @return array{0: float, 1: float}|null
     */
    private static function pair(float $lng, float $lat): ?array
    {
        if ($lat < -90 || $lat > 90 || $lng < -180 || $lng > 180) {
            return null;
        }
        return [round($lng, 6), round($lat, 6)];
    }

    /**
     * @param list<array{0: float, 1: float}> $points
     * @return list<array{0: float, 1: float}>
     */
    private static function thin(array $points, int $max): array
    {
        $count = count($points);
        if ($count <= $max) {
            return $points;
        }
        $kept = [];
        $last = $count - 1;
        for ($i = 0; $i < $max; $i++) {
            $index = (int) round($i * $last / ($max - 1));
            $kept[] = $points[$index];
        }
        return $kept;
    }

    /**
     * @param list<array{0: float, 1: float}> $points
     */
    private static function lengthKm(array $points): float
    {
        $km = 0.0;
        $count = count($points);
        for ($i = 1; $i < $count; $i++) {
            $km += self::haversine($points[$i - 1][1], $points[$i - 1][0], $points[$i][1], $points[$i][0]);
        }
        return round($km, 2);
    }

    private static function haversine(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earth = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;
        return $earth * 2 * atan2(sqrt($a), sqrt(1 - $a));
    }
}
