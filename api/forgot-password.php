<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
start_secure_session();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['ok'=>false,'message'=>'Método não permitido.'],405);
$input=json_decode(file_get_contents('php://input'),true) ?: $_POST;
if (!hash_equals((string)$_SESSION['csrf'],(string)($input['csrf']??''))) json_response(['ok'=>false,'message'=>'Sessão expirada. Atualize a página.'],419);
$email=mb_strtolower(trim((string)($input['email']??'')));
if (!filter_var($email,FILTER_VALIDATE_EMAIL)) json_response(['ok'=>false,'message'=>'Informe um e-mail válido.'],422);
try {
  $q=db()->prepare('SELECT id,name,email FROM users WHERE email=:email LIMIT 1'); $q->execute(['email'=>$email]); $user=$q->fetch();
  // Resposta neutra evita revelar se um e-mail possui cadastro.
  if ($user) {
    $token=bin2hex(random_bytes(32)); $hash=hash('sha256',$token);
    db()->prepare('UPDATE password_resets SET used_at=NOW() WHERE user_id=:id AND used_at IS NULL')->execute(['id'=>$user['id']]);
    db()->prepare('INSERT INTO password_resets(user_id,token_hash,expires_at) VALUES(:id,:hash,DATE_ADD(NOW(),INTERVAL 30 MINUTE))')->execute(['id'=>$user['id'],'hash'=>$hash]);
    $base=rtrim((string)(getenv('PLAYHUB_BASE_URL') ?: ''),'/');
    $link=$base.'/reset-password.php?token='.urlencode($token);
    $from=(string)(getenv('PLAYHUB_MAIL_FROM') ?: 'no-reply@localhost');
    $subject='Recuperação de senha — PlayHub';
    $body="Olá, {$user['name']}!\n\nUse o link abaixo para criar uma nova senha. Ele expira em 30 minutos:\n{$link}\n\nSe você não solicitou, ignore esta mensagem.";
    $headers="From: {$from}\r\nContent-Type: text/plain; charset=UTF-8";
    if (!mail($user['email'],$subject,$body,$headers)) error_log('PlayHub: falha ao enviar e-mail de recuperação. Configure o envio de e-mail no servidor.');
  }
  json_response(['ok'=>true,'message'=>'Se o e-mail estiver cadastrado e o envio estiver configurado, você receberá um link de recuperação válido por 30 minutos.']);
} catch(Throwable $e) { error_log('PlayHub forgot password: '.$e->getMessage()); json_response(['ok'=>false,'message'=>'Não foi possível processar a solicitação.'],500); }
