<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
start_secure_session();
if (empty($_SESSION['user_id'])) json_response(['ok'=>false],401);
$id = (int)$_SESSION['user_id'];
try {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        if (!is_array($data) || !is_string($data['csrf'] ?? null) || !hash_equals($_SESSION['csrf'], $data['csrf'])) json_response(['ok'=>false],419);
        $game = $data['game_id'] ?? null;
        if (!is_int($game) || !in_array($game, require __DIR__.'/favorite-ids.php', true) || !is_bool($data['saved'] ?? null)) json_response(['ok'=>false],422);
        $sql = $data['saved'] ? 'INSERT INTO player_favorites (user_id,game_id) VALUES (?,?) ON DUPLICATE KEY UPDATE game_id=VALUES(game_id)' : 'DELETE FROM player_favorites WHERE user_id=? AND game_id=?';
        db()->prepare($sql)->execute([$id,$game]);
    } elseif ($_SERVER['REQUEST_METHOD'] !== 'GET') json_response(['ok'=>false],405);
    $q=db()->prepare('SELECT game_id FROM player_favorites WHERE user_id=? ORDER BY game_id');
    $q->execute([$id]);
    json_response(['ok'=>true,'ids'=>array_map('intval',$q->fetchAll(PDO::FETCH_COLUMN))]);
} catch (Throwable $e) { error_log('PlayHub favorites error'); json_response(['ok'=>false],500); }
