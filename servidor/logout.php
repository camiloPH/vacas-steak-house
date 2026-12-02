<?php
/** Cierra la sesión del dueño. */
require __DIR__ . '/comun.php';

leerJsonPost();

$_SESSION = [];
setcookie(session_name(), '', ['expires' => time() - 3600, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
session_destroy();

responderOk();
