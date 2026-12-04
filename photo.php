<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
start_secure_session();
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (empty($_SESSION['user_id'])) { http_response_code(403); exit; }
$q = db()->prepare('SELECT photo,mime FROM player_customization WHERE user_id=?');
$q->execute([(int)$_SESSION['user_id']]);
$row=$q->fetch();
if (!$row || !$row['photo'] || !in_array($row['mime'], ['image/jpeg','image/png','image/webp'], true)) { http_response_code(404); exit; }
header('Content-Type: '.$row['mime']);
echo $row['photo'];
