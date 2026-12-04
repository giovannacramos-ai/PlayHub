<?php
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

ini_set('display_errors', '0');
ini_set('log_errors', '1');

require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../PHPMailer/src/Exception.php';
require_once __DIR__ . '/../PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/../PHPMailer/src/SMTP.php';

start_secure_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response([
        'ok' => false,
        'message' => 'Método não permitido.'
    ], 405);
}

$input = json_decode(
    file_get_contents('php://input'),
    true
) ?: $_POST;

if (!is_array($input) || !is_string($input['csrf'] ?? null) || !is_string($input['email'] ?? null)) {
    json_response(['ok'=>false,'message'=>'Dados invalidos.'],422);
}

if (
    empty($_SESSION['csrf']) ||
    !hash_equals(
        (string) $_SESSION['csrf'],
        (string) ($input['csrf'] ?? '')
    )
) {
    json_response([
        'ok' => false,
        'message' => 'Sessão expirada. Atualize a página.'
    ], 419);
}

require_once __DIR__ . '/recaptcha.php';
playhub_require_captcha($input);

$email = mb_strtolower(
    trim((string) ($input['email'] ?? ''))
);

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>190) {
    json_response([
        'ok' => false,
        'message' => 'Informe um e-mail válido.'
    ], 422);
}

try {
    ph_rate_limit('recovery', $email, 3, 15);
    $smtp = require 'C:/xampp/playhub_private/smtp.php';

    $q = db()->prepare(
        'SELECT id, name, email
         FROM users
         WHERE email = :email
         LIMIT 1'
    );

    $q->execute(['email' => $email]);
    $user = $q->fetch();

    if ($user) {

        $token = bin2hex(random_bytes(32));
        $hash = hash('sha256', $token);

        db()->prepare(
            'UPDATE password_resets
             SET used_at = NOW()
             WHERE user_id = :id
             AND used_at IS NULL'
        )->execute([
            'id' => $user['id']
        ]);

        db()->prepare(
            'INSERT INTO password_resets
             (user_id, token_hash, expires_at)
             VALUES (
                :id,
                :hash,
                DATE_ADD(NOW(), INTERVAL 30 MINUTE)
             )'
        )->execute([
            'id' => $user['id'],
            'hash' => $hash
        ]);

        $base = rtrim($smtp['base_url'], '/');

        $link = $base
            . '/reset-password.php?token='
            . urlencode($token);

        try {
            $mail = new PHPMailer(true);

            $mail->isSMTP();
            $mail->Host = $smtp['host'];
            $mail->SMTPAuth = true;
            $mail->Username = $smtp['username'];
            $mail->Password = $smtp['password'];
            $mail->SMTPSecure =
                PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port = (int) $smtp['port'];
            $mail->CharSet = 'UTF-8';
            $mail->Timeout = 20;
            $mail->SMTPDebug = 0;

            $mail->setFrom(
                $smtp['username'],
                $smtp['from_name']
            );

            $mail->addAddress(
                $user['email'],
                $user['name']
            );

            $name = htmlspecialchars(
                $user['name'],
                ENT_QUOTES,
                'UTF-8'
            );

            $safeLink = htmlspecialchars(
                $link,
                ENT_QUOTES,
                'UTF-8'
            );

            $mail->isHTML(true);

            $mail->Subject =
                'Recuperação de senha | PlayHub';

            $mail->Body = "
            <div style='background:#11111b;
                        color:#ffffff;
                        padding:32px;
                        font-family:Arial,sans-serif;
                        border-radius:16px;'>

                <h1 style='color:#a78bfa;'>
                    PLAYHUB
                </h1>

                <h2>Recuperação de senha</h2>

                <p>Olá, {$name}!</p>

                <p>Recebemos uma solicitação para
                redefinir a senha da sua conta.</p>

                <p>Clique no botão abaixo para
                criar uma nova senha.</p>

                <p style='margin:32px 0;'>
                    <a href='{$safeLink}'
                       style='background:#a78bfa;
                              color:#11111b;
                              padding:14px 24px;
                              text-decoration:none;
                              border-radius:10px;
                              font-weight:bold;'>
                        Redefinir minha senha
                    </a>
                </p>

                <p>Este link é válido por 30 minutos.</p>

                <p>Se você não solicitou a recuperação,
                ignore este e-mail.</p>

                <hr style='border:1px solid #333;'>

                <p style='color:#aaaaaa;'>
                    PlayHub — Seu próximo universo
                    começa aqui.
                </p>
            </div>";

            $mail->AltBody =
                "Olá, {$user['name']}!\n\n"
                . "Redefina sua senha pelo link:\n"
                . $link
                . "\n\nVálido por 30 minutos."
                . "\nSe não solicitou, ignore este e-mail.";

            $mail->send();

        } catch (Throwable $e) {
            error_log(
                'PlayHub SMTP: falha no envio.'
            );

            db()->prepare(
                'UPDATE password_resets
                 SET used_at = NOW()
                 WHERE token_hash = :hash'
            )->execute(['hash' => $hash]);
        }
    }

    json_response([
        'ok' => true,
        'message' =>
            'Se o e-mail estiver cadastrado, '
            . 'você receberá instruções de recuperação.'
    ]);

} catch (Throwable $e) {

    error_log('PlayHub: erro na recuperação de senha.');

    json_response([
        'ok' => false,
        'message' =>
            'Não foi possível processar a solicitação.'
    ], 500);
}
