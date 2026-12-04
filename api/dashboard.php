<?php
declare(strict_types=1);
require_once __DIR__.'/../config.php';
start_secure_session();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') json_response(['ok'=>false],405);
$id=(int)($_SESSION['user_id']??0);
if (!$id) json_response(['ok'=>false],401);
try {
 $q=db()->prepare('SELECT game_id FROM player_favorites WHERE user_id=?');
 $q->execute([$id]); $favorites=array_map('intval',$q->fetchAll(PDO::FETCH_COLUMN));
 $q=db()->prepare("SELECT COUNT(*) AS total, AVG(rating) AS average, COALESCE(SUM(CASE WHEN TRIM(comment) <> '' THEN 1 ELSE 0 END),0) AS comments FROM player_reviews WHERE user_id=?");
 $q->execute([$id]); $r=$q->fetch();
 json_response(['ok'=>true,'favorites'=>$favorites,'reviews'=>(int)$r['total'],'average'=>$r['average']===null?null:(float)$r['average'],'comments'=>(int)$r['comments']]);
} catch(Throwable $e) { error_log('PlayHub dashboard error'); json_response(['ok'=>false],500); }
