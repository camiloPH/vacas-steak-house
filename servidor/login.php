<?php
/**
 * Inicio de sesión del dueño.
 * Busca el correo en la tabla "usuarios" y compara la contraseña con la guardada
 * cifrada (password_verify). Si coinciden, la sesión queda marcada con su id.
 */
require __DIR__ . '/comun.php';

$datos  = leerJsonPost();
$correo = strtolower(trim((string)($datos['correo'] ?? '')));
$clave  = (string)($datos['clave'] ?? '');

// Freno contra adivinar la contraseña: 5 intentos fallidos = esperar 1 minuto
$bloqueo = $_SESSION['bloqueado_hasta'] ?? 0;
if ($bloqueo > time()) {
    responder(429, 'Demasiados intentos. Espera ' . ($bloqueo - time()) . ' segundos.');
}

$consulta = bd()->prepare('SELECT id, nombre, clave_hash FROM usuarios WHERE correo = ?');
$consulta->execute([$correo]);
$usuario = $consulta->fetch();

if (!$usuario || !password_verify($clave, $usuario['clave_hash'])) {
    $_SESSION['intentos'] = ($_SESSION['intentos'] ?? 0) + 1;
    if ($_SESSION['intentos'] >= 5) {
        $_SESSION['bloqueado_hasta'] = time() + 60;
        $_SESSION['intentos'] = 0;
    }
    sleep(1); // hace más lento adivinar contraseñas
    responder(401, 'Correo o contraseña incorrectos.');
}

session_regenerate_id(true);                              // nueva sesión al entrar (más seguro)
$_SESSION = ['usuario_id' => (int)$usuario['id']];       // ← aquí se marca que es el dueño

responderOk(['nombre' => $usuario['nombre']]);
