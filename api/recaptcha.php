<?php
declare(strict_types=1);
function playhub_captcha_config(): array {
    $path = 'C:/xampp/playhub_private/recaptcha.php';
    if (!is_readable($path)) return [];
    $config = require $path;
    return is_array($config) ? $config : [];
}
function playhub_require_captcha(array $input): void {
    $token = $input['g-recaptcha-response'] ?? '';
    if (!is_string($token) || trim($token) === '') {
        json_response(['ok'=>false,'message'=>'Confirme que você não é um robô.'], 422); return;
    }
    $config = playhub_captcha_config();
    if (empty($config['secret_key']) || !function_exists('curl_init')) {
        json_response(['ok'=>false,'message'=>'CAPTCHA indisponível. Verifique a configuração e a extensão cURL do PHP.'], 503); return;
    }
    $ch = curl_init('https://www.google.com/recaptcha/api/siteverify');
    curl_setopt_array($ch, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>http_build_query(['secret'=>$config['secret_key'],'response'=>$token]), CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>5, CURLOPT_TIMEOUT=>10]);
    $raw = curl_exec($ch);
    $http = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $result = is_string($raw) ? json_decode($raw,true) : null;
    if ($http !== 200 || !is_array($result)) {
        json_response(['ok'=>false,'message'=>'Não foi possível verificar o CAPTCHA. Tente novamente.'],503); return;
    }
    if (($result['success'] ?? false) !== true || ($result['hostname'] ?? '') !== 'localhost') {
        json_response(['ok'=>false,'message'=>'CAPTCHA inválido ou expirado. Tente novamente.'],422); return;
    }
}
