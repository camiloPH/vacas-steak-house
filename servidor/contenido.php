<?php
/**
 * CONTENIDO DE LA PÁGINA: lee de la base de datos todo lo que muestra la página
 * (textos, menú, platos estrella, tarjetas, contacto) y lo devuelve en JSON.
 *
 * GET contenido.php          → lo que ve cualquier visitante (solo lo visible)
 * GET contenido.php?todo=1   → todo, también lo oculto (solo el dueño, para el panel)
 */
require __DIR__ . '/comun.php';

$todo = isset($_GET['todo']);
if ($todo) {
    exigirDueno();
}
session_write_close();

$bd = bd();
$soloVisibles = $todo ? '' : ' WHERE visible = 1';

// Ajustes: se convierten en { eslogan: '...', telefono: '...', ... }
$ajustes = [];
foreach ($bd->query('SELECT clave, valor FROM ajustes') as $fila) {
    $ajustes[$fila['clave']] = $fila['valor'];
}

// Categorías con sus platos adentro
$categorias = $bd->query('SELECT id, nombre, tipo, visible FROM categorias' . $soloVisibles . ' ORDER BY orden, id')->fetchAll();
$platos = $bd->query('SELECT id, categoria_id, nombre, descripcion, precio, foto, agotado, visible FROM platos'
    . $soloVisibles . ' ORDER BY orden, id')->fetchAll();

foreach ($categorias as &$categoria) {
    $categoria['platos'] = [];
    foreach ($platos as $plato) {
        if ($plato['categoria_id'] === $categoria['id']) {
            $categoria['platos'][] = $plato;
        }
    }
}
unset($categoria);

responderOk([
    'ajustes'    => $ajustes,
    'categorias' => $categorias,
    'estrella'   => $bd->query('SELECT id, nombre, icono, detalle, visible FROM platos_estrella' . $soloVisibles . ' ORDER BY orden, id')->fetchAll(),
    'razones'    => $bd->query('SELECT id, titulo, texto, foto, invitacion, visible FROM razones' . $soloVisibles . ' ORDER BY orden, id')->fetchAll(),
]);
