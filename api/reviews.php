<?php
declare(strict_types=1);
require_once __DIR__.'/../config.php';
start_secure_session();
$id=(int)($_SESSION['user_id']??0);
try {
 $db=db(); $method=$_SERVER['REQUEST_METHOD'];
 if ($method==='GET' && isset($_GET['summary'])) {
  json_response(['ok'=>true,'items'=>$db->query('SELECT game_id, AVG(rating) AS average, COUNT(*) AS total FROM player_reviews GROUP BY game_id')->fetchAll(PDO::FETCH_ASSOC)]);
 }
 if ($method==='GET' && isset($_GET['mine'])) {
  if (!$id) json_response(['ok'=>false],401);
  $q=$db->prepare('SELECT game_id,rating,comment FROM player_reviews WHERE user_id=? ORDER BY updated_at DESC'); $q->execute([$id]);
  json_response(['ok'=>true,'items'=>$q->fetchAll(PDO::FETCH_ASSOC)]);
 }
 $data=$method==='POST'?json_decode(file_get_contents('php://input'),true):[];
 if (!in_array($method,['GET','POST'],true)) json_response(['ok'=>false],405);
 $game=filter_var($method==='POST'?($data['game_id']??null):($_GET['game_id']??null),FILTER_VALIDATE_INT);
 if (!in_array($game,require __DIR__.'/favorite-ids.php',true)) json_response(['ok'=>false],422);
 if ($method==='POST') {
  if (!$id) json_response(['ok'=>false],401);
  if (!is_string($data['csrf']??null)||!hash_equals($_SESSION['csrf'],$data['csrf'])) json_response(['ok'=>false],419);
  if (($data['action']??'')==='delete') $db->prepare('DELETE FROM player_reviews WHERE user_id=? AND game_id=?')->execute([$id,$game]);
  elseif (($data['action']??'')==='save') {
   $rating=$data['rating']??null; $comment=$data['comment']??null;
   if (!is_int($rating)||$rating<1||$rating>5||!is_string($comment)||mb_strlen($comment)>1000) json_response(['ok'=>false],422);
   $db->prepare('INSERT INTO player_reviews (user_id,game_id,rating,comment) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE rating=VALUES(rating),comment=VALUES(comment)')->execute([$id,$game,$rating,trim($comment)]);
  } else json_response(['ok'=>false],422);
 }
 $q=$db->prepare('SELECT AVG(rating) AS average,COUNT(*) AS total FROM player_reviews WHERE game_id=?');$q->execute([$game]);$summary=$q->fetch(PDO::FETCH_ASSOC);
 $q=$db->prepare('SELECT r.rating,r.comment,u.name FROM player_reviews r JOIN users u ON u.id=r.user_id WHERE r.game_id=? ORDER BY r.updated_at DESC LIMIT 50');$q->execute([$game]);$items=$q->fetchAll(PDO::FETCH_ASSOC);
 $q=$db->prepare('SELECT rating,comment FROM player_reviews WHERE game_id=? AND user_id=?');$q->execute([$game,$id]);
 json_response(['ok'=>true,'summary'=>$summary,'items'=>$items,'mine'=>$q->fetch(PDO::FETCH_ASSOC)?:null,'signed_in'=>(bool)$id,'csrf'=>$id?$_SESSION['csrf']:null]);
} catch(Throwable $e){error_log('PlayHub reviews error');json_response(['ok'=>false],500);}
