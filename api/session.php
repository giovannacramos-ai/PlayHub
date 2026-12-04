<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
start_secure_session();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
$user = null;
if (!empty($_SESSION['user_id'])) {
    $user = ['id' => (int)$_SESSION['user_id'], 'name' => (string)$_SESSION['user_name'], 'email' => (string)$_SESSION['user_email']];
}
json_response(['ok' => true, 'user' => $user, 'csrf' => $_SESSION['csrf']]);
