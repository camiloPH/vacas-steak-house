<?php
/** Le dice a la página si el dueño tiene la sesión iniciada. */
require __DIR__ . '/comun.php';

responderOk([
    'dueno'  => esDueno(),
    'nombre' => esDueno() ? ADMIN_NOMBRE : null,
]);
