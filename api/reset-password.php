<?php
declare(strict_types=1);
// PLAYHUB RESET FINAL 1
require_once __DIR__.'/../config.php';
start_secure_session();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['ok'=>false,'message'=>'Método não permitido.'],405);
$d=json_decode(file_get_contents('php://input'),true);
if (!is_array($d) || !is_string($d['csrf']??null) || !hash_equals($_SESSION['csrf'],$d['csrf'])) json_response(['ok'=>false,'message'=>'Sessão expirada. Atualize a página.'],419);
foreach (['token','password','confirm'] as $k) if (!is_string($d[$k]??null)) json_response(['ok'=>false,'message'=>'Dados inválidos.'],422);
$token=$d['token']; $password=$d['password'];
if (!preg_match('/^[a-f0-9]{64}$/D',$token) || mb_strlen($password)<8 || strlen($password)>72 || str_contains($password,chr(0)) || $password!==$d['confirm']) json_response(['ok'=>false,'message'=>'Confira o link e as senhas: mínimo 8 caracteres, máximo 72 bytes.'],422);
try {
    ph_rate_limit('reset',hash('sha256',$token),8,30);
    $pdo=db(); $hash=hash('sha256',$token);
    $q=$pdo->prepare('SELECT user_id FROM password_resets WHERE token_hash=? AND used_at IS NULL AND expires_at>NOW()');
    $q->execute([$hash]); $uid=$q->fetchColumn();
    if (!$uid) json_response(['ok'=>false,'message'=>'Link inválido ou expirado.'],400);
    // Lock user first, consistent with the change-password endpoint.
    $pdo->beginTransaction();
    $q=$pdo->prepare('SELECT id FROM users WHERE id=? FOR UPDATE'); $q->execute([$uid]);
    if (!$q->fetchColumn()) { $pdo->rollBack(); json_response(['ok'=>false,'message'=>'Link inválido ou expirado.'],400); }
    $q=$pdo->prepare('SELECT id FROM password_resets WHERE user_id=? AND token_hash=? AND used_at IS NULL AND expires_at>NOW() FOR UPDATE');
    $q->execute([$uid,$hash]);
    if (!$q->fetchColumn()) { $pdo->rollBack(); json_response(['ok'=>false,'message'=>'Link inválido ou expirado.'],400); }
    $pdo->prepare('UPDATE users SET password_hash=? WHERE id=?')->execute([password_hash($password,PASSWORD_DEFAULT),$uid]);
    $pdo->prepare('UPDATE password_resets SET used_at=NOW() WHERE user_id=? AND used_at IS NULL')->execute([$uid]);
    $pdo->prepare('DELETE FROM password_change_limits WHERE user_id=?')->execute([$uid]);
    $pdo->commit();
    $_SESSION=[]; session_regenerate_id(true); $_SESSION['csrf']=bin2hex(random_bytes(32));
    json_response(['ok'=>true,'message'=>'Senha alterada. Faça login com a nova senha.']);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    error_log('PlayHub reset password failed');
    json_response(['ok'=>false,'message'=>'Não foi possível redefinir a senha.'],500);
}
