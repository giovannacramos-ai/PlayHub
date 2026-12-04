<?php
declare(strict_types=1);
ini_set('display_errors', '0');
ini_set('log_errors', '1');
if (!headers_sent()) {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');
    header('Cache-Control: no-store');
}


// Em produção, configure as variáveis de ambiente do servidor.


function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) return $pdo;
    $host = getenv('PLAYHUB_DB_HOST') ?: '127.0.0.1';
    $name = getenv('PLAYHUB_DB_NAME') ?: 'playhub';
    $user = getenv('PLAYHUB_DB_USER') ?: 'root';
    $pass = getenv('PLAYHUB_DB_PASS') ?: '';
    $dsn = 'mysql:host=' . $host . ';dbname=' . $name . ';charset=utf8mb4';
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
    return $pdo;
}

function start_secure_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.use_trans_sid', '0');
    session_name('PLAYHUBSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => $https,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
    $now = time();
    if (!empty($_SESSION['user_id'])) {
        $last = (int)($_SESSION['ph_last'] ?? $now);
        $created = (int)($_SESSION['ph_created'] ?? $now);
        if ($now-$last > 1800 || $now-$created > 43200) {
            $_SESSION = [];
            session_regenerate_id(true);
        } else {
            $_SESSION['ph_last'] = $now;
            $_SESSION['ph_created'] = $created;
        }
    }
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

function json_response(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

// PLAYHUB SECURITY PRO 1
// Fixed windows, shared across PHP sessions. REMOTE_ADDR only; no trusted proxy assumed.
function ph_rate_limit(string $action, string $identity, int $perIdentity, int $perIp, int $seconds=900): void {
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $limits = [hash('sha256', $action.'|ip|'.$ip)=>$perIp,
               hash('sha256', $action.'|pair|'.$ip.'|'.$identity)=>$perIdentity];
    ksort($limits);
    $pdo = db();
    $now = time();
    try {
        // Clean old counters occasionally, outside the locking transaction.
        if (random_int(1,100) === 1) $pdo->prepare('DELETE FROM playhub_rate_limits WHERE window_start < ?')->execute([$now-86400]);
        $pdo->beginTransaction();
        foreach ($limits as $key=>$max) {
            $pdo->prepare('INSERT IGNORE INTO playhub_rate_limits (bucket,attempts,window_start) VALUES (?,0,?)')->execute([$key,$now]);
            $q=$pdo->prepare('SELECT attempts,window_start FROM playhub_rate_limits WHERE bucket=? FOR UPDATE');
            $q->execute([$key]); $row=$q->fetch();
            if (!$row) throw new RuntimeException('Rate limit row unavailable');
            $start=(int)$row['window_start']; $count=(int)$row['attempts'];
            if ($now-$start >= $seconds) { $start=$now; $count=0; }
            if ($count >= $max) {
                $pdo->rollBack(); header('Retry-After: '.max(1,$seconds-($now-$start)));
                json_response(['ok'=>false,'message'=>'Muitas tentativas. Tente novamente em alguns minutos.'],429);
            }
            $pdo->prepare('UPDATE playhub_rate_limits SET attempts=?,window_start=? WHERE bucket=?')->execute([$count+1,$start,$key]);
        }
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        error_log('PlayHub rate limit unavailable');
        json_response(['ok'=>false,'message'=>'Servico temporariamente indisponivel. Confira a instalacao SQL.'],503);
    }
}
