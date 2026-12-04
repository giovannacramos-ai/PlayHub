<?php
declare(strict_types=1);
require_once __DIR__ . '/config.php';
start_secure_session();
if (empty($_SESSION['user_id'])) { header('Location: login.php'); exit; }
header('Cache-Control: no-store');
$id = (int) $_SESSION['user_id'];
$avatars = ['🎮','👾','🚀','🐉','⚡','🛡️'];
function esc(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
$message = ''; $error = '';
try {
    $q = db()->prepare('SELECT name,email FROM users WHERE id = ?');
    $q->execute([$id]); $user = $q->fetch();
    if (!$user) { $_SESSION = []; session_destroy(); header('Location: login.php'); exit; }
    $q = db()->prepare('SELECT avatar FROM player_profiles WHERE user_id = ?');
    $q->execute([$id]); $avatar = (int) ($q->fetchColumn() ?: 0);
    if (!isset($avatars[$avatar])) $avatar = 0;
    $q = db()->prepare('SELECT bio, photo IS NOT NULL AS has_photo FROM player_customization WHERE user_id=?');
    $q->execute([$id]); $custom = $q->fetch() ?: ['bio'=>'','has_photo'=>0];
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $bio = trim((string)($_POST['bio'] ?? ''));
        $file = $_FILES['photo'] ?? null;
        $photo = null; $mime = null; $photoError = false;
        if ($file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
            if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 2097152 || !is_uploaded_file($file['tmp_name'])) $photoError = true;
            else {
                $info = @getimagesize($file['tmp_name']);
                $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
                if (!$info || $info['mime'] !== $mime || !in_array($mime,['image/jpeg','image/png','image/webp'],true) || $info[0] > 4096 || $info[1] > 4096) $photoError = true;
                else $photo = file_get_contents($file['tmp_name']);
                if ($photo === false) $photoError = true;
            }
        }
        $name = trim((string) ($_POST['name'] ?? ''));
        $choice = filter_var($_POST['avatar'] ?? null, FILTER_VALIDATE_INT);
        if (!hash_equals($_SESSION['csrf'], (string) ($_POST['csrf'] ?? ''))) $error = 'Sessão expirada. Atualize a página.';
        elseif (mb_strlen($name) < 2 || mb_strlen($name) > 80 || $choice === false || !isset($avatars[$choice])) $error = 'Confira o nome e o avatar.';
        elseif (mb_strlen($bio) > 500 || $photoError) $error = 'Biografia de até 500 caracteres e imagem JPG, PNG ou WebP de até 2 MB e 4096 pixels por lado.';
        else {
            db()->beginTransaction();
            db()->prepare('INSERT INTO player_customization (user_id,bio) VALUES (?,?) ON DUPLICATE KEY UPDATE bio=VALUES(bio)')->execute([$id,$bio]);
            if (isset($_POST['remove_photo'])) db()->prepare('UPDATE player_customization SET photo=NULL,mime=NULL WHERE user_id=?')->execute([$id]);
            elseif ($photo !== null) db()->prepare('UPDATE player_customization SET photo=?,mime=? WHERE user_id=?')->execute([$photo,$mime,$id]);
            db()->prepare('UPDATE users SET name = ? WHERE id = ?')->execute([$name,$id]);
            db()->prepare('INSERT INTO player_profiles (user_id,avatar) VALUES (?,?) ON DUPLICATE KEY UPDATE avatar = VALUES(avatar)')->execute([$id,$choice]);
            db()->commit();
            $_SESSION['user_name'] = $name;
            header('Location: profile.php?saved=1', true, 303); exit;
        }
    }
    if (isset($_GET['saved'])) $message = 'Perfil atualizado.';
} catch (Throwable $e) {
    if (isset($user) && db()->inTransaction()) db()->rollBack();
    error_log('PlayHub profile: database error');
    http_response_code(503); exit('Perfil indisponível. Confira o MySQL e execute a instalação SQL.');
}
?><!DOCTYPE html>
<html lang="pt-BR" data-theme="dark"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Meu perfil — PlayHub</title><link rel="icon" href="assets/playhub-logo.png"><link rel="stylesheet" href="css/tokens.css"><link rel="stylesheet" href="css/base.css"><link rel="stylesheet" href="css/components.css"><style>
body{background:#101018;color:#f5f3ff;font-family:system-ui,sans-serif}.profile{max-width:760px;margin:32px auto;padding:20px}.panel{background:#1b1827;border:1px solid #59447c;border-radius:24px;padding:clamp(18px,5vw,36px);margin:24px 0}.identity{display:flex;align-items:center;gap:20px;flex-wrap:wrap}.avatar{font-size:48px;background:#38245d;border-radius:50%;width:96px;height:96px;display:grid;place-items:center}.muted{color:#c6bddb}.choices{display:flex;gap:12px;flex-wrap:wrap;margin:12px 0 24px}.choices label{background:#302541;padding:12px;border-radius:12px;font-size:24px}.profile input[type=text]{display:block;width:100%;padding:12px;background:#101018;color:white;border:1px solid #8c75b0;border-radius:8px;margin:8px 0 20px}.profile a{color:#c4b5fd}.profile button{margin-top:12px}.profile :focus-visible{outline:3px solid #c4b5fd;outline-offset:4px}.notice{color:#b9f6ca}.error{color:#ffb4b4}.brand img{width:48px;height:48px;border-radius:10px}
.avatar{overflow:hidden;flex-shrink:0}.avatar img{width:100%;height:100%;object-fit:cover}.profile textarea{display:block;width:100%;background:#101018;color:white;border:1px solid #8c75b0;border-radius:8px;padding:12px;margin:8px 0;resize:vertical}.profile input[type=file]{max-width:100%;margin:12px 0}.bio-display{white-space:pre-wrap;overflow-wrap:anywhere}</style><link rel="stylesheet" href="css/reviews.css"><link rel="stylesheet" href="css/dashboard.css">
<link rel="stylesheet" href="css/responsive-pro.css">
<script src="js/responsive-pro.js" defer></script>
</head><body><main class="profile"><a class="brand" href="index.html"><img src="assets/playhub-logo.png" alt=""> PLAYHUB</a><p><a href="index.html">← Voltar ao catálogo</a></p><section class="panel"><div class="identity"><div class="avatar" aria-hidden="true"><?php if ($custom['has_photo']): ?><img src="photo.php" alt=""><?php else: ?><?= $avatars[$avatar] ?><?php endif; ?></div><div><p class="muted">ÁREA DO JOGADOR</p><h1><?= esc($user['name']) ?></h1><p><?= esc($user['email']) ?></p><p class="bio-display"><?= esc($custom['bio']) ?></p></div></div></section><section class="panel"><h2>Dashboard do jogador</h2><div id="phDashboard" aria-live="polite">Carregando estatísticas...</div></section><section class="panel"><h2>Editar meu perfil</h2><?php if ($message): ?><p class="notice" role="status"><?= esc($message) ?></p><?php endif; ?><?php if ($error): ?><p class="error" role="alert"><?= esc($error) ?></p><?php endif; ?><form method="post" enctype="multipart/form-data"><input type="hidden" name="csrf" value="<?= esc($_SESSION['csrf']) ?>"><label for="name">Nome do jogador</label><input id="name" name="name" type="text" maxlength="80" minlength="2" required value="<?= esc($user['name']) ?>"><label for="bio">Biografia</label><textarea id="bio" name="bio" maxlength="500" rows="4"><?= esc($custom['bio']) ?></textarea><p id="bioCount" class="muted"></p><label for="photo">Foto de perfil (JPG, PNG ou WebP, até 2 MB)</label><input id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp"><?php if ($custom['has_photo']): ?><p><label><input type="checkbox" name="remove_photo" value="1"> Remover foto e usar avatar</label></p><?php endif; ?><fieldset><legend>Escolha seu avatar</legend><div class="choices"><?php foreach ($avatars as $i => $symbol): ?><label><input type="radio" name="avatar" value="<?= $i ?>" <?= $i === $avatar ? 'checked' : '' ?> aria-label="Avatar <?= $i+1 ?>"> <?= $symbol ?></label><?php endforeach; ?></div></fieldset><button class="button button-primary" type="submit">Salvar alterações</button></form></section><section class="panel"><h2>Minha biblioteca · <span id="libraryCount">—</span> favoritos</h2><div id="library" aria-live="polite">Carregando...</div></section><section class="panel"><h2>Minhas avaliações</h2><div id="phReviewHistory" aria-live="polite">Carregando...</div></section><section class="panel"><h2>Segurança da conta</h2><form id="phPassword" class="field" method="post" action="api/change-password.php"><input type="hidden" name="csrf" value="<?= esc($_SESSION['csrf']) ?>"><label for="phCurrent">Senha atual</label><input id="phCurrent" name="current" type="password" autocomplete="current-password" required><label for="phNew">Nova senha</label><input id="phNew" name="password" type="password" autocomplete="new-password" minlength="8" required><meter id="phStrength" min="0" max="4" value="0" aria-label="Força estimada da senha"></meter><p id="phStrengthText" class="muted"></p><label for="phConfirm">Confirmar nova senha</label><input id="phConfirm" name="confirm" type="password" autocomplete="new-password" required><label><input id="phShow" type="checkbox" style="width:auto;min-height:0"> Mostrar senhas</label><button class="button button-primary" type="submit">Alterar minha senha</button><p id="phPasswordStatus" role="status" aria-live="polite"></p></form></section><section class="panel"><h2>Minha conta</h2><p><a href="index.html#jogos">Explorar jogos e favoritos</a></p><button id="logout" class="button button-outline" type="button">Sair da conta</button><p id="status" role="status"></p></section></main><script>document.getElementById('logout').addEventListener('click',async function(){this.disabled=true;try{const r=await fetch('api/auth.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'logout',csrf:<?= json_encode($_SESSION['csrf'], JSON_HEX_TAG) ?>})});const d=await r.json();if(!r.ok||!d.ok)throw Error();location.href='login.php';}catch{document.getElementById('status').textContent='Não foi possível sair. Tente novamente.';this.disabled=false;}});</script><script src="js/games-data.js"></script><script src="js/profile-library.js"></script><script>const bio=document.getElementById("bio");function countBio(){document.getElementById("bioCount").textContent=bio.value.length+" / 500";}bio.addEventListener("input",countBio);countBio();</script><script src="js/reviews.js"></script><script src="js/dashboard.js"></script><script src="js/change-password.js"></script></body></html>
