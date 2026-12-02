<?php
/** Le dice a la página si el dueño tiene la sesión iniciada (y su nombre, desde la base de datos). */
require __DIR__ . '/comun.php';

$nombre = null;
if (esDueno()) {
    $consulta = bd()->prepare('SELECT nombre FROM usuarios WHERE id = ?');
    $consulta->execute([$_SESSION['usuario_id']]);
    $nombre = $consulta->fetchColumn() ?: null;
    if ($nombre === null) {
        $_SESSION = []; // el usuario ya no existe en la base de datos
    }
}

responderOk([
    'dueno'  => $nombre !== null,
    'nombre' => $nombre,
]);
