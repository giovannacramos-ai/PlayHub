<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
start_secure_session();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['ok' => false, 'message' => 'Método não permitido.'], 405);

$input = json_decode(file_get_contents('php://input'), true);
if (!is_array($input)) $input = $_POST;
foreach (['csrf','action','email','name','password'] as $field) {
    if (isset($input[$field]) && !is_string($input[$field])) json_response(['ok'=>false,'message'=>'Dados invalidos.'],422);
}
$csrf = (string)($input['csrf'] ?? '');
if (!hash_equals((string)$_SESSION['csrf'], $csrf)) json_response(['ok' => false, 'message' => 'Sua sessão expirou. Atualize a página e tente novamente.'], 419);
$action = (string)($input['action'] ?? '');
require_once __DIR__ . '/recaptcha.php';
if (in_array($action, ['login', 'register'], true)) playhub_require_captcha($input);

try {
    if ($action === 'register') {
        $name = trim((string)($input['name'] ?? ''));
        $email = mb_strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        if (mb_strlen($name) < 2 || mb_strlen($name) > 80) json_response(['ok' => false, 'message' => 'O nome deve ter entre 2 e 80 caracteres.'], 422);
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 190) json_response(['ok' => false, 'message' => 'Informe um e-mail válido.'], 422);
        if (mb_strlen($password) < 8 || strlen($password) > 72 || str_contains($password, chr(0))) json_response(['ok' => false, 'message' => 'A senha deve ter pelo menos 8 caracteres e no maximo 72 bytes.'], 422);
        ph_rate_limit('register', $email, 3, 10);
        $stmt = db()->prepare('INSERT INTO users (name, email, password_hash) VALUES (:name, :email, :hash)');
        try { $stmt->execute(['name' => $name, 'email' => $email, 'hash' => password_hash($password, PASSWORD_DEFAULT)]); }
        catch (PDOException $e) { if ($e->getCode() === '23000') json_response(['ok' => false, 'message' => 'Este e-mail já possui cadastro.'], 409); throw $e; }
        session_regenerate_id(true);
        $_SESSION['ph_created'] = $_SESSION['ph_last'] = time();
        $_SESSION['user_id'] = (int)db()->lastInsertId();
        $_SESSION['user_name'] = $name;
        $_SESSION['user_email'] = $email;
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        json_response(['ok' => true, 'message' => 'Cadastro realizado! Sua conta já está conectada.']);
    }

    if ($action === 'login') {
        $email = mb_strtolower(trim((string)($input['email'] ?? '')));
        $password = (string)($input['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>190 || $password === '' || strlen($password)>200 || str_contains($password, chr(0))) json_response(['ok' => false, 'message' => 'Confira o e-mail e a senha informados.'], 422);
        ph_rate_limit('login', $email, 8, 40);
        $stmt = db()->prepare('SELECT id, name, email, password_hash FROM users WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();
        $verified = password_verify($password, $user['password_hash'] ?? '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.');
        if (!$user || !$verified) json_response(['ok' => false, 'message' => 'E-mail ou senha incorretos.'], 401);
        if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
            $update = db()->prepare('UPDATE users SET password_hash = :hash WHERE id = :id AND password_hash = :old_hash');
            $update->execute(['hash' => password_hash($password, PASSWORD_DEFAULT), 'id' => $user['id'], 'old_hash' => $user['password_hash']]);
        }
        session_regenerate_id(true);
        $_SESSION['ph_created'] = $_SESSION['ph_last'] = time();
        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_name'] = (string)$user['name'];
        $_SESSION['user_email'] = (string)$user['email'];
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
        json_response(['ok' => true, 'message' => 'Login realizado com sucesso!']);
    }

    if ($action === 'logout') {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', ['expires' => time() - 42000, 'path' => $params['path'], 'domain' => $params['domain'], 'secure' => $params['secure'], 'httponly' => $params['httponly'], 'samesite' => 'Lax']);
        }
        session_destroy();
        json_response(['ok' => true, 'message' => 'Você saiu da sua conta.']);
    }
    json_response(['ok' => false, 'message' => 'Ação não reconhecida.'], 400);
} catch (Throwable $e) {
    error_log('PlayHub auth error');
    json_response(['ok' => false, 'message' => 'Não foi possível concluir a operação. Verifique a conexão com o banco de dados.'], 500);
}
