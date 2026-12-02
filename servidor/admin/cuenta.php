<?php
/**
 * PANEL DEL DUEÑO: "Mi cuenta". Cambia el nombre, el correo o la contraseña del dueño.
 * Siempre pide la contraseña actual, por seguridad.
 * POST JSON: { "clave_actual": "...", "nombre": "...", "correo": "...", "clave_nueva": "..." }
 */
require __DIR__ . '/../comun.php';

exigirDueno();
$datos = leerJsonPost();

$bd = bd();
$consulta = $bd->prepare('SELECT nombre, correo, clave_hash FROM usuarios WHERE id = ?');
$consulta->execute([$_SESSION['usuario_id']]);
$usuario = $consulta->fetch();
if (!$usuario) {
    responder(403, 'Tu sesión terminó. Inicia sesión de nuevo.');
}

// Solo para leer los datos actuales (sin contraseña)
if (($datos['accion'] ?? '') === 'ver') {
    responderOk(['nombre' => $usuario['nombre'], 'correo' => $usuario['correo']]);
}

if (!password_verify((string)($datos['clave_actual'] ?? ''), $usuario['clave_hash'])) {
    sleep(1);
    responder(400, 'La contraseña actual no es correcta.');
}

$nombre = trim((string)($datos['nombre'] ?? $usuario['nombre']));
$correo = strtolower(trim((string)($datos['correo'] ?? $usuario['correo'])));
$claveNueva = (string)($datos['clave_nueva'] ?? '');

if ($nombre === '' || mb_strlen($nombre) > 60) {
    responder(400, 'Escribe tu nombre (máximo 60 letras).');
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($correo) > 120) {
    responder(400, 'El correo no es válido.');
}
if ($claveNueva !== '' && mb_strlen($claveNueva) < 8) {
    responder(400, 'La contraseña nueva debe tener mínimo 8 caracteres.');
}

$hash = $claveNueva !== '' ? password_hash($claveNueva, PASSWORD_DEFAULT) : $usuario['clave_hash'];
$bd->prepare('UPDATE usuarios SET nombre = ?, correo = ?, clave_hash = ? WHERE id = ?')
   ->execute([$nombre, $correo, $hash, $_SESSION['usuario_id']]);

responderOk(['nombre' => $nombre]);
