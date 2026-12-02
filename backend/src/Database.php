<?php

declare(strict_types=1);

namespace App;

use PDO;
use RuntimeException;

final class Database
{
    private PDO $pdo;

    public function __construct(string $path, string $schemaFile)
    {
        $dir = dirname($path);
        if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
            throw new RuntimeException('Не мога да отворя папката за базата.');
        }
        $this->pdo = new PDO('sqlite:' . $path, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $this->pdo->exec('PRAGMA foreign_keys = ON');
        $this->pdo->exec('PRAGMA busy_timeout = 3000');
        $this->pdo->exec('PRAGMA journal_mode = WAL');
        $this->migrate($schemaFile);
    }

    public function pdo(): PDO
    {
        return $this->pdo;
    }

    public function one(string $sql, array $params = []): ?array
    {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();
        return $row === false ? null : $row;
    }

    public function all(string $sql, array $params = []): array
    {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function run(string $sql, array $params = []): void
    {
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
    }

    private function migrate(string $schemaFile): void
    {
        $exists = $this->pdo
            ->query("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'routes'")
            ->fetch();
        if ($exists) {
            $this->ensureTrackColumn();
            $this->ensureElenovoRoutes();
            return;
        }
        $sql = file_get_contents($schemaFile);
        if ($sql === false || trim($sql) === '') {
            throw new RuntimeException('Липсва схемата.');
        }
        $this->pdo->exec($sql);
        $this->ensureElenovoRoutes();
    }

    private function ensureElenovoRoutes(): void
    {
        $this->pdo->exec(
            "INSERT OR IGNORE INTO routes (slug, title, km, has_medal, region) VALUES
                ('elenovo-4', 'Еленово трейл', 4.1, 0, 'Светиилийски възвишения'),
                ('elenovo-10', 'Еленово трейл', 9.8, 0, 'Светиилийски възвишения'),
                ('elenovo-21', 'Еленово трейл', 20.7, 0, 'Светиилийски възвишения')",
        );
    }

    private function ensureTrackColumn(): void
    {
        $columns = $this->pdo->query('PRAGMA table_info(activities)')->fetchAll();
        foreach ($columns as $column) {
            if (($column['name'] ?? '') === 'track_path') {
                return;
            }
        }
        $this->pdo->exec('ALTER TABLE activities ADD COLUMN track_path TEXT');
    }
}
