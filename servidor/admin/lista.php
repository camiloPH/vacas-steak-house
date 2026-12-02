<?php
/**
 * PANEL DEL DUEÑO: agregar, editar, borrar, ocultar y mover filas de las listas
 * de la página (categorías, platos, platos estrella y tarjetas de "¿Por qué elegirnos?").
 *
 * POST JSON:
 *   { "tabla": "platos", "accion": "guardar", "datos": { "id": 5, "nombre": "...", ... } }  (sin id = nuevo)
 *   { "tabla": "platos", "accion": "borrar",  "id": 5 }
 *   { "tabla": "platos", "accion": "mover",   "id": 5, "direccion": "arriba" | "abajo" }
 */
require __DIR__ . '/../comun.php';

exigirDueno();
$entrada = leerJsonPost();
session_write_close();

/*
 * Qué tablas y qué columnas se pueden cambiar desde el panel (nada más).
 * Cada columna dice qué tipo de dato acepta:
 *   ['texto', máximo, obligatorio]   ['entero']   ['si_no']   ['foto']   ['opcion', [valores]]
 * "grupo" = columna que separa el orden (los platos se ordenan dentro de su categoría).
 */
const TABLAS = [
    'categorias' => [
        'grupo'    => null,
        'columnas' => [
            'nombre'  => ['texto', 60, true],
            'tipo'    => ['opcion', ['fotos', 'lista']],
            'visible' => ['si_no'],
        ],
    ],
    'platos' => [
        'grupo'    => 'categoria_id',
        'columnas' => [
            'categoria_id' => ['entero'],
            'nombre'       => ['texto', 80, true],
            'descripcion'  => ['texto', 255, false],
            'precio'       => ['entero'],
            'foto'         => ['foto'],
            'agotado'      => ['si_no'],
            'visible'      => ['si_no'],
        ],
    ],
    'platos_estrella' => [
        'grupo'    => null,
        'columnas' => [
            'nombre'  => ['texto', 80, true],
            'icono'   => ['texto', 16, false],
            'detalle' => ['texto', 255, false],
            'visible' => ['si_no'],
        ],
    ],
    'razones' => [
        'grupo'    => null,
        'columnas' => [
            'titulo'     => ['texto', 80, true],
            'texto'      => ['texto', 400, false],
            'foto'       => ['foto'],
            'invitacion' => ['texto', 160, false],
            'visible'    => ['si_no'],
        ],
    ],
];

$tabla = (string)($entrada['tabla'] ?? '');
if (!isset(TABLAS[$tabla])) {
    responder(400, 'Lista desconocida.');
}
$config = TABLAS[$tabla];
$bd = bd();

switch ($entrada['accion'] ?? '') {
    case 'guardar':
        guardar($bd, $tabla, $config, is_array($entrada['datos'] ?? null) ? $entrada['datos'] : []);
        break;
    case 'borrar':
        $bd->prepare("DELETE FROM $tabla WHERE id = ?")->execute([(int)($entrada['id'] ?? 0)]);
        responderOk();
        break;
    case 'mover':
        mover($bd, $tabla, $config['grupo'], (int)($entrada['id'] ?? 0), ($entrada['direccion'] ?? '') === 'arriba');
        break;
    default:
        responder(400, 'Acción desconocida.');
}

/** Revisa cada dato según su tipo. Si algo está mal, responde con el error. */
function limpiar(string $columna, array $regla, mixed $valor): mixed
{
    switch ($regla[0]) {
        case 'texto':
            $valor = trim((string)$valor);
            if ($regla[2] && $valor === '') responder(400, "Falta llenar \"$columna\".");
            if (mb_strlen($valor) > $regla[1]) responder(400, "\"$columna\" es muy largo (máximo {$regla[1]} letras).");
            return $valor;
        case 'entero':
            if ($valor === null || $valor === '') return null;
            if (!is_numeric($valor) || (int)$valor < 0) responder(400, "\"$columna\" debe ser un número.");
            return (int)$valor;
        case 'si_no':
            return $valor ? 1 : 0;
        case 'foto':
            // Solo fotos de la carpeta "fotos" (las que ya existían o las subidas desde el panel)
            $valor = trim((string)$valor);
            if ($valor !== '' && !preg_match('#^fotos/[^/\\\\]+(/[^/\\\\]+)?$#u', $valor)) responder(400, 'Foto no válida.');
            if (str_contains($valor, '..')) responder(400, 'Foto no válida.');
            return $valor;
        case 'opcion':
            if (!in_array($valor, $regla[1], true)) responder(400, "\"$columna\" no es una opción válida.");
            return $valor;
    }
    return null;
}

function guardar(PDO $bd, string $tabla, array $config, array $datos): void
{
    $id = (int)($datos['id'] ?? 0);
    $valores = [];
    foreach ($config['columnas'] as $columna => $regla) {
        if (array_key_exists($columna, $datos)) {
            $valores[$columna] = limpiar($columna, $regla, $datos[$columna]);
        }
    }

    // Un plato siempre necesita una categoría que exista
    if ($tabla === 'platos' && ($id === 0 || array_key_exists('categoria_id', $valores))) {
        $existe = $bd->prepare('SELECT COUNT(*) FROM categorias WHERE id = ?');
        $existe->execute([$valores['categoria_id'] ?? 0]);
        if (!$existe->fetchColumn()) responder(400, 'Elige una categoría.');
    }

    if ($id === 0) {
        // NUEVO: va al final de la lista (o de su categoría)
        foreach ($config['columnas'] as $columna => $regla) {
            if (!array_key_exists($columna, $valores) && $regla[0] === 'texto' && $regla[2]) {
                responder(400, "Falta llenar \"$columna\".");
            }
        }
        $grupo = $config['grupo'];
        $sqlOrden = "SELECT COALESCE(MAX(orden), 0) + 1 FROM $tabla" . ($grupo ? " WHERE $grupo = ?" : '');
        $orden = $bd->prepare($sqlOrden);
        $orden->execute($grupo ? [$valores[$grupo]] : []);
        $valores['orden'] = (int)$orden->fetchColumn();

        $columnas = array_keys($valores);
        $sql = "INSERT INTO $tabla (" . implode(', ', $columnas) . ') VALUES (' . implode(', ', array_fill(0, count($columnas), '?')) . ')';
        $bd->prepare($sql)->execute(array_values($valores));
        responderOk(['id' => (int)$bd->lastInsertId()]);
    }

    // EDITAR: solo cambia las columnas que llegaron
    if (!$valores) responderOk(['id' => $id]);
    $partes = array_map(fn($c) => "$c = ?", array_keys($valores));
    $sql = "UPDATE $tabla SET " . implode(', ', $partes) . ' WHERE id = ?';
    $bd->prepare($sql)->execute([...array_values($valores), $id]);
    responderOk(['id' => $id]);
}

/** Cambia de puesto una fila con la de arriba o la de abajo. */
function mover(PDO $bd, string $tabla, ?string $grupo, int $id, bool $arriba): void
{
    $sql = "SELECT id, orden" . ($grupo ? ", $grupo AS grupo" : '') . " FROM $tabla WHERE id = ?";
    $buscar = $bd->prepare($sql);
    $buscar->execute([$id]);
    $fila = $buscar->fetch();
    if (!$fila) responder(404, 'No se encontró.');

    // Toda la lista (o la categoría) en su orden actual
    $sql = "SELECT id FROM $tabla" . ($grupo ? " WHERE $grupo = ?" : '') . ' ORDER BY orden, id';
    $lista = $bd->prepare($sql);
    $lista->execute($grupo ? [$fila['grupo']] : []);
    $ids = $lista->fetchAll(PDO::FETCH_COLUMN);

    $pos = array_search($id, $ids, true);
    $otra = $arriba ? $pos - 1 : $pos + 1;
    if ($pos === false || $otra < 0 || $otra >= count($ids)) responderOk(); // ya está en la punta

    [$ids[$pos], $ids[$otra]] = [$ids[$otra], $ids[$pos]];

    // Se vuelve a numerar todo 1, 2, 3... para que el orden quede limpio
    $bd->beginTransaction();
    $actualizar = $bd->prepare("UPDATE $tabla SET orden = ? WHERE id = ?");
    foreach ($ids as $i => $cadaId) {
        $actualizar->execute([$i + 1, $cadaId]);
    }
    $bd->commit();
    responderOk();
}
