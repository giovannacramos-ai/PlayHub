<?php
declare(strict_types=1);
require_once __DIR__.'/../config.php';
start_secure_session();
function fail(string $message,int $status): never { json_response(['ok'=>false,'message'=>$message],$status); }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Método inválido.',405);
if (empty($_SESSION['user_id'])) fail('Entre novamente.',401);
$d=json_decode(file_get_contents('php://input'),true);
if (!is_array($d)||!is_string($d['csrf']??null)||!hash_equals($_SESSION['csrf'],$d['csrf'])) fail('Sessão expirada. Atualize a página.',419);
foreach (['current','password','confirm'] as $k) if (!is_string($d[$k]??null)) fail('Preencha os campos.',422);
if (strlen($d['current'])>200 || mb_strlen($d['password'])<8 || strlen($d['password'])>72 || str_contains($d['password'],"\0") || $d['password']!==$d['confirm']) fail('Use pelo menos 8 caracteres e até 72 bytes; confirme a nova senha.',422);
$id=(int)$_SESSION['user_id'];
try {
 $pdo=db(); $pdo->beginTransaction();
 $q=$pdo->prepare('SELECT password_hash FROM users WHERE id=? FOR UPDATE'); $q->execute([$id]); $hash=$q->fetchColumn();
 if (!$hash) { $pdo->rollBack(); fail('Entre novamente.',401); }
 $pdo->prepare('INSERT IGNORE INTO password_change_limits (user_id) VALUES (?)')->execute([$id]);
 $q=$pdo->prepare('SELECT attempts, UNIX_TIMESTAMP(window_start) AS started FROM password_change_limits WHERE user_id=? FOR UPDATE'); $q->execute([$id]); $limit=$q->fetch();
 $attempts=(time()-(int)$limit['started']>=900)?0:(int)$limit['attempts'];
 if ($attempts>=5) { $pdo->rollBack(); fail('Muitas tentativas. Aguarde até 15 minutos.',429); }
 if (!password_verify($d['current'],$hash)) {
  $pdo->prepare('UPDATE password_change_limits SET window_start=IF(?=0,NOW(),window_start), attempts=? WHERE user_id=?')->execute([$attempts,$attempts+1,$id]);
  $pdo->commit(); fail('Senha atual incorreta.',422);
 }
 if (password_verify($d['password'],$hash)) { $pdo->rollBack(); fail('Escolha uma senha diferente da atual.',422); }
 $pdo->prepare('UPDATE users SET password_hash=? WHERE id=?')->execute([password_hash($d['password'],PASSWORD_DEFAULT),$id]);
 $pdo->prepare('UPDATE password_resets SET used_at=NOW() WHERE user_id=? AND used_at IS NULL')->execute([$id]);
 $pdo->prepare('DELETE FROM password_change_limits WHERE user_id=?')->execute([$id]);
 $pdo->commit();
 $_SESSION=[]; $p=session_get_cookie_params(); setcookie(session_name(),'', ['expires'=>time()-3600,'path'=>$p['path'],'domain'=>$p['domain'],'secure'=>$p['secure'],'httponly'=>$p['httponly'],'samesite'=>'Lax']); session_destroy();
 json_response(['ok'=>true,'message'=>'Senha alterada. Entre novamente.']);
} catch(Throwable $e) { if(isset($pdo)&&$pdo->inTransaction()) $pdo->rollBack(); error_log('PlayHub password change failed'); fail('Não foi possível alterar a senha.',500); }
