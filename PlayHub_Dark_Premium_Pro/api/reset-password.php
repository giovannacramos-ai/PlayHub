<?php
declare(strict_types=1); require_once __DIR__.'/../config.php'; start_secure_session();
if($_SERVER['REQUEST_METHOD']!=='POST') json_response(['ok'=>false,'message'=>'Método não permitido.'],405);
$d=json_decode(file_get_contents('php://input'),true)?:[];
if(!hash_equals((string)$_SESSION['csrf'],(string)($d['csrf']??''))) json_response(['ok'=>false,'message'=>'Sessão expirada.'],419);
$token=(string)($d['token']??''); $password=(string)($d['password']??'');
if(!preg_match('/^[a-f0-9]{64}$/',$token)||strlen($password)<8||strlen($password)>200) json_response(['ok'=>false,'message'=>'Dados inválidos. A senha precisa ter pelo menos 8 caracteres.'],422);
try{$pdo=db();$pdo->beginTransaction();$q=$pdo->prepare('SELECT id,user_id FROM password_resets WHERE token_hash=:hash AND used_at IS NULL AND expires_at>NOW() FOR UPDATE');$q->execute(['hash'=>hash('sha256',$token)]);$row=$q->fetch();if(!$row){$pdo->rollBack();json_response(['ok'=>false,'message'=>'Link inválido ou expirado.'],400);}$pdo->prepare('UPDATE users SET password_hash=:hash WHERE id=:id')->execute(['hash'=>password_hash($password,PASSWORD_DEFAULT),'id'=>$row['user_id']]);$pdo->prepare('UPDATE password_resets SET used_at=NOW() WHERE id=:id')->execute(['id'=>$row['id']]);$pdo->commit();json_response(['ok'=>true,'message'=>'Senha alterada. Faça login com a nova senha.']);}catch(Throwable $e){if(db()->inTransaction())db()->rollBack();error_log('PlayHub reset password: '.$e->getMessage());json_response(['ok'=>false,'message'=>'Não foi possível redefinir a senha.'],500);}
