<?php
/**
 * Inicio de sesión del dueño.
 * Compara el correo y la contraseña con los de config.php.
 * Si coinciden, la sesión queda marcada como "dueño".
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

// Sin contraseña propia nadie puede entrar
if (in_array(ADMIN_CLAVE, ['', 'CAMBIAR'], true)) {
    responder(503, 'Falta poner la contraseña en servidor/config.php.');
}

$correoOk = hash_equals(strtolower(trim(ADMIN_CORREO)), $correo);
$claveOk  = hash_equals(ADMIN_CLAVE, $clave);

if (!$correoOk || !$claveOk) {
    $_SESSION['intentos'] = ($_SESSION['intentos'] ?? 0) + 1;
    if ($_SESSION['intentos'] >= 5) {
        $_SESSION['bloqueado_hasta'] = time() + 60;
        $_SESSION['intentos'] = 0;
    }
    sleep(1); // hace más lento adivinar contraseñas
    responder(401, 'Correo o contraseña incorrectos.');
}

session_regenerate_id(true);          // nueva sesión al entrar (más seguro)
$_SESSION = ['es_dueno' => true];     // ← aquí se marca que es el dueño

responderOk(['nombre' => ADMIN_NOMBRE]);
