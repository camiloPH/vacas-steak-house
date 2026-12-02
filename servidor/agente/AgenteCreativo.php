<?php
/**
 * AGENTE CREATIVO — IA propia, sin APIs, sin internet y sin otros modelos.
 *
 *   1. PERCIBIR   entiende el pedido (clasificador + palabras clave, corrige errores de escritura)
 *   2. RECORDAR   usa lo que pasó antes en la conversación
 *   3. DECIDIR    elige qué hacer: crear, ajustar, cambiar frase, seguir la historia o rechazar
 *   4. IMAGINAR   inventa muchas escenas posibles
 *   5. EVALUAR    descarta las que rompen reglas y puntúa las demás
 *   6. RESPONDER  entrega la mejor y explica sus pasos
 */
declare(strict_types=1);

require_once __DIR__ . '/Clasificador.php';

class AgenteCreativo
{
    private const SUJETO    = 'El muñeco animado de la imagen';
    private const INTENTOS  = 150;                       // escenas que imagina por pedido
    private const PALABRAS  = [4 => 8, 6 => 12, 8 => 16]; // palabras que caben en la frase

    private array $c;                 // conocimiento
    private Clasificador $clasificador;
    private array $pasos = [];

    public function __construct()
    {
        $this->c = require __DIR__ . '/conocimiento.php';
        $this->clasificador = new Clasificador();
        $this->clasificador->entrenar($this->c['ejemplos']);
    }

    /** @param array $previo estado de la respuesta anterior (memoria), o [] */
    public function responder(string $texto, array $previo = []): array
    {
        $this->pasos = [];
        $p       = $this->percibir($texto);
        $memoria = $this->recordar($previo);
        $accion  = $this->decidir($p, $memoria);

        return match ($accion) {
            'saludo'    => $this->soloMensaje('¡Hola! Soy el Director Creativo de Vacas Steak House. Cuéntame qué plato, lugar u ocasión quieres mostrar en el video.', $memoria),
            'ayuda'     => $this->soloMensaje('Puedo crear prompts de video con tu muñeco. Pídeme, por ejemplo: "un reel gracioso de las empanadas", "el muñeco celebra un cumpleaños" o "siguiente escena".', $memoria),
            'fuera'     => $this->soloMensaje('Solo puedo ayudarte con videos de Vacas Steak House. Dime qué plato, lugar u ocasión quieres mostrar.', $memoria),
            'sin_base'  => $this->soloMensaje('Todavía no hemos creado ningún video. Primero dime qué plato, lugar u ocasión quieres mostrar.', $memoria),
            'no_esta'   => $this->soloMensaje('Ese plato no está en el menú. Prueba con: ' . $this->listaPlatos() . '.', $memoria),
            default     => $this->crear($accion, $p, $memoria),
        };
    }

    // ============================ 1. PERCIBIR ============================

    private function percibir(string $texto): array
    {
        [$intencion, $confianza, $conocidas] = $this->clasificador->clasificar($texto);
        $palabras = Clasificador::palabras($texto);
        $normal   = ' ' . Clasificador::normalizar($texto) . ' ';

        $p = [
            'texto' => $texto, 'palabras' => $palabras, 'intencion' => $intencion, 'confianza' => $confianza, 'conocidas' => $conocidas,
            'plato'   => $this->buscar($palabras, $this->c['platos']),
            'lugar'   => $this->buscar($palabras, $this->c['lugares'], false),
            'momento' => $this->buscar($palabras, $this->c['momentos'], false),
            'publico' => $this->buscar($palabras, $this->c['publicos'], false),
            'ocasion' => $this->buscar($palabras, $this->c['ocasiones']),
            'tono'    => $this->buscar(array_diff($palabras, ['familia']), $this->c['tonos']),
            'grupo'   => null, 'formato' => null, 'duracion' => null,
            'sin_muneco' => preg_match('/ sin (el |un )?(muneco|personaje)/', $normal) === 1,
            'con_muneco' => preg_match('/ con (el |mi )?muneco/', $normal) === 1,
            'habla_video' => false, 'libre' => null, 'nuevas_acciones' => false, 'nueva_camara' => false,
            'mas_corto' => preg_match('/ mas cort[oa]/', $normal) === 1, 'mas_largo' => preg_match('/ mas larg[oa]/', $normal) === 1,
            'nombra_frase' => preg_match('/ (frase|locutor|eslogan|voz) /', $normal) === 1,
        ];

        foreach ($this->c['grupos'] as $g => $_) if (in_array($g, $palabras, true)) $p['grupo'] ??= $g;
        foreach ($this->c['palabras_video'] as $v) if (in_array($v, $palabras, true)) $p['habla_video'] = true;

        if (preg_match('/ (vertical|reel|reels|tiktok|historia|historias|9:16) /', $normal)) $p['formato'] = '9:16';
        if (preg_match('/ (horizontal|youtube|pagina|web|16:9) /', $normal) && $p['formato'] === null) $p['formato'] = '16:9';

        $n = ['cuatro' => 4, 'seis' => 6, 'ocho' => 8];
        if (preg_match('/ (\d{1,3}|cuatro|seis|ocho) (segundos?|seg|s) /', $normal, $m)) {
            $seg = $n[$m[1]] ?? (int) $m[1];
            $p['duracion'] = $seg <= 4 ? 4 : ($seg <= 6 ? 6 : 8);
            $p['duracion_pedida'] = $seg;
        }
        $p['nuevas_acciones'] = preg_match('/ (otras?|nuevas?|cambia\w*|diferentes?) (las )?(acciones?|accion|cosa) /', $normal) === 1;
        $p['nueva_camara']    = preg_match('/ camara /', $normal) === 1;
        $p['libre']  = $this->accionLibre($texto);
        $p['no_menu'] = $p['plato'] === null && preg_match('/ (pizza|sushi|pasta|taco|tacos|costillas?|chinchulines|chinchulin|nuggets|arepas?|perro caliente|lasagna|lasana) /', $normal) === 1;

        $this->pasos[] = sprintf('Entendió el pedido: %s (%d %% de seguridad)', $this->nombreIntencion($intencion), (int) round($confianza * 100));
        $vio = array_filter([
            $p['plato'] ? $this->c['platos'][$p['plato']]['nombre'] : null, $p['lugar'], $p['momento'], $p['publico'],
            $p['ocasion'] ? $this->c['ocasiones'][$p['ocasion']]['nombre'] : null, $p['tono'], $p['formato'], $p['duracion'] ? $p['duracion'] . ' s' : null,
        ]);
        if ($vio) $this->pasos[] = 'Reconoció: ' . implode(', ', str_replace(['ninos', 'epico', 'salon'], ['niños', 'épico', 'salón'], $vio));
        if ($p['libre']) $this->pasos[] = 'Encontró una acción pedida: ' . $p['libre'];
        return $p;
    }

    /** Busca una palabra conocida. Si $flexible, acepta un error de escritura ("enpanada" = "empanada"). */
    private function buscar(array $palabras, array $opciones, bool $flexible = true): ?string
    {
        foreach ([0, 1] as $errores) {
            if ($errores && !$flexible) break;
            foreach ($palabras as $palabra) {
                foreach ($opciones as $id => $datos) {
                    foreach ($datos['busca'] as $clave) {
                        if ($errores === 0 ? $palabra === $clave : (strlen($clave) > 5 && strlen($palabra) > 5 && levenshtein($palabra, $clave) === 1)) return $id;
                    }
                }
            }
        }
        return null;
    }

    /** "quiero que el muñeco baile con una empanada" => "baila con una empanada" */
    private function accionLibre(string $texto): ?string
    {
        $t = mb_strtolower(trim($texto), 'UTF-8');
        if (!preg_match('/muñeco|muneco|personaje/u', $t, $m, PREG_OFFSET_CAPTURE)) return null;
        $resto = substr($t, $m[0][1] + strlen($m[0][0]));
        $palabras = preg_split('/\s+/u', trim((string) preg_replace('/[^\p{L}\p{N}\s,.;]/u', ' ', $resto)), -1, PREG_SPLIT_NO_EMPTY) ?: [];
        $alto = ['para', 'pero', 'donde', 'mientras', 'durante', 'luego', 'después', 'despues', 'vertical', 'horizontal', 'y', 'e', 'que', 'sin'];

        foreach (array_slice($palabras, 0, 5) as $i => $w) {
            $limpia = trim($w, ',.;');
            foreach ($this->c['verbos'] as $presente => $formas) {
                if ($limpia !== $presente && !in_array($limpia, $formas, true)) continue;
                $frase = [$presente];
                if (!preg_match('/[,.;]$/u', $w)) {
                    foreach (array_slice($palabras, $i + 1, 7) as $x) {
                        $y = trim($x, ',.;');
                        $siguiente = trim($palabras[$i + 1 + count($frase)] ?? '', ',.;');
                        $continua = $y === 'y' && in_array($siguiente, ['lo', 'la', 'los', 'las'], true);
                        if (in_array($y, $alto, true) && !$continua) break;
                        $frase[] = $y;
                        if (preg_match('/[,.;]$/u', $x)) break;
                    }
                }
                // quitar palabras sueltas al final ("con", "de", "una"...)
                while (count($frase) > 1 && in_array(end($frase), ['con', 'de', 'en', 'a', 'al', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'lo', 'su', 'recién'], true)) array_pop($frase);
                return mb_substr(implode(' ', $frase), 0, 80);
            }
        }
        return null;
    }

    // ============================ 2. RECORDAR ============================

    /** Revisa la memoria que vuelve del navegador: solo acepta valores conocidos */
    private function recordar(array $e): array
    {
        $de = fn(string $k, array $lista) => isset($e[$k]) && is_string($e[$k]) && isset($lista[$e[$k]]) ? $e[$k] : null;
        $plato = $de('plato', $this->c['platos']);
        if ($plato === null) return [];
        $textos = fn(string $k) => array_slice(array_values(array_filter(is_array($e[$k] ?? null) ? $e[$k] : [], fn($x) => is_string($x) && mb_strlen($x) < 160)), -12);
        $m = [
            'plato' => $plato, 'lugar' => $de('lugar', $this->c['lugares']) ?? 'parrilla', 'momento' => $de('momento', $this->c['momentos']) ?? 'noche',
            'publico' => $de('publico', $this->c['publicos']), 'ocasion' => $de('ocasion', $this->c['ocasiones']), 'tono' => $de('tono', $this->c['tonos']),
            'formato' => ($e['formato'] ?? '') === '9:16' ? '9:16' : '16:9',
            'duracion' => isset(self::PALABRAS[(int) ($e['duracion'] ?? 0)]) ? (int) $e['duracion'] : 8,
            'sin_muneco' => !empty($e['sin_muneco']), 'escena' => max(1, min(20, (int) ($e['escena'] ?? 1))),
            'frases' => $textos('frases'), 'usadas' => $textos('usadas'), 'acciones' => array_slice($textos('acciones'), 0, 3),
            'camara' => is_string($e['camara'] ?? null) && in_array($e['camara'], array_merge($this->c['camaras'], $this->c['camaras_sin_muneco']), true) ? $e['camara'] : null,
            'frase' => is_string($e['frase'] ?? null) && mb_strlen($e['frase']) < 160 ? $e['frase'] : null,
        ];
        $luces = $this->c['luces'][$m['momento']];
        $sonidos = $this->c['lugares'][$m['lugar']]['sonido'];
        $m['luz'] = in_array($e['luz'] ?? null, $luces, true) ? $e['luz'] : null;
        $m['sonido'] = in_array($e['sonido'] ?? null, $sonidos, true) ? $e['sonido'] : null;
        $this->pasos[] = 'Recordó la escena anterior: ' . $this->c['platos'][$plato]['nombre'];
        return $m;
    }

    // ============================ 3. DECIDIR ============================

    private function decidir(array $p, array $memoria): string
    {
        $tema  = $p['plato'] || $p['ocasion'] || $p['lugar'] || $p['publico'] || $p['grupo'] || $p['libre'];
        $forma = $p['formato'] || $p['duracion'] || $p['momento'] || $p['tono'] || $p['sin_muneco'] || $p['con_muneco'] || $p['nuevas_acciones'] || $p['nueva_camara'] || $p['mas_corto'] || $p['mas_largo'];
        $i = $p['intencion'];
        $sabe = $p['conocidas'] > 0;

        if ($p['no_menu']) return $this->decidido('no_esta', 'el plato no está en el menú');
        if (!$tema && !$p['habla_video'] && !$forma && !$p['nombra_frase']) {
            if (in_array($i, ['siguiente', 'frase', 'ajustar'], true) && $sabe && $p['confianza'] > 0.4) return $memoria ? $this->decidido($i) : $this->decidido('sin_base', 'todavía no hay una escena');
            if (in_array($i, ['saludo', 'ayuda'], true) && $sabe) return $this->decidido($i);
            return $this->decidido('fuera', 'no es un video del restaurante');
        }
        if ($i === 'ayuda' && !$tema && !$forma && $p['confianza'] > 0.6) return $this->decidido('ayuda');
        if ($i === 'siguiente' && $p['confianza'] > 0.5) return $memoria ? $this->decidido('siguiente') : $this->decidido('sin_base', 'todavía no hay una escena');
        if ($p['nombra_frase']) return $memoria ? $this->decidido('frase') : ($tema ? $this->decidido('crear') : $this->decidido('sin_base', 'todavía no hay una escena'));
        if ($memoria && !$p['libre'] && !$p['plato'] && !$p['ocasion'] && !$p['grupo'] && !$p['habla_video']) return $this->decidido('ajustar');
        if ($memoria && $forma && !$tema && $i === 'ajustar') return $this->decidido('ajustar');
        if (!$memoria && !$tema && !$p['habla_video']) return $this->decidido('sin_base', 'todavía no hay una escena');
        return $this->decidido('crear');
    }

    private function decidido(string $que, string $porque = ''): string
    {
        $n = ['crear' => 'crear una escena nueva', 'ajustar' => 'ajustar la escena anterior', 'frase' => 'cambiar solo la frase', 'siguiente' => 'continuar la historia', 'fuera' => 'no crear un video', 'saludo' => 'saludar', 'ayuda' => 'explicar cómo funciona', 'no_esta' => 'no crear el video', 'sin_base' => 'pedir más información'];
        $this->pasos[] = 'Decidió ' . ($n[$que] ?? $que) . ($porque ? ': ' . $porque : '');
        return $que;
    }

    // ============================ 4. IMAGINAR y 5. EVALUAR ============================

    private function crear(string $accion, array $p, array $m): array
    {
        $e = $this->planear($accion, $p, $m);   // qué se va a contar
        $mejor = null; $puntaje = -INF; $validas = 0;

        for ($i = 0; $i < self::INTENTOS; $i++) {
            $escena = $this->imaginar($e, $accion, $p, $m);
            if ($this->faltas($escena)) continue;
            $validas++;
            $x = $this->puntuar($escena, $e, $m);
            if ($x > $puntaje) { $puntaje = $x; $mejor = $escena; }
        }
        if ($mejor === null) return $this->soloMensaje('No logré armar una escena que cumpla las reglas. Intenta con otro plato u otra acción más corta.', $m);

        $this->pasos[] = 'Imaginó ' . self::INTENTOS . ' escenas; ' . $validas . ' cumplieron las reglas';
        $this->pasos[] = 'Eligió la de mayor puntaje (' . round($puntaje, 1) . ')';
        return $this->entregar($accion, $mejor, $e, $p, $m);
    }

    /** Plan de la escena: mezcla lo pedido, lo recordado y lo que decide el agente */
    private function planear(string $accion, array $p, array $m): array
    {
        $nuevo = $accion === 'crear';
        $e = [
            'plato' => $p['plato'] ?? null, 'lugar' => $p['lugar'], 'momento' => $p['momento'], 'publico' => $p['publico'], 'ocasion' => $p['ocasion'],
            'tono' => $p['tono'], 'formato' => $p['formato'], 'duracion' => $p['duracion'], 'escena' => 1,
            'sin_muneco' => $p['sin_muneco'], 'libre' => $p['libre'], 'elegido' => false,
        ];
        if (!$nuevo) {
            foreach (['plato', 'lugar', 'momento', 'publico', 'ocasion', 'tono', 'formato', 'duracion'] as $k) $e[$k] ??= $m[$k];
            $e['escena'] = $m['escena'];
            if ($accion === 'frase') $e['tono'] = $m['tono'];
            $e['sin_muneco'] = $p['sin_muneco'] || ($m['sin_muneco'] && !$p['con_muneco']);
            if ($p['mas_corto'] && !$p['duracion'] && $accion === 'ajustar') $e['duracion'] = $m['duracion'] > 6 ? 6 : 4;
            if ($p['mas_largo'] && !$p['duracion'] && $accion === 'ajustar') $e['duracion'] = $m['duracion'] < 6 ? 6 : 8;
        }
        if ($accion === 'siguiente') {
            // La historia avanza: parrilla -> barra -> salón -> entrada
            $orden = ['parrilla', 'barra', 'salon', 'entrada'];
            $pos = array_search($m['lugar'], $orden, true);
            $e['escena'] = min(20, $m['escena'] + 1);
            $e['lugar'] = $p['lugar'] ?? $orden[(($pos === false ? -1 : $pos) + 1) % 4];
        }
        if ($e['plato'] === null) {
            $lista = $p['grupo'] ? $this->c['grupos'][$p['grupo']] : ['asado', 'puntaanca', 'bondiola', 'denver', 'empanadas', 'hamburguesa'];
            $e['plato'] = $lista[array_rand($lista)];
            $e['elegido'] = true;
        }
        $tipo = $this->c['platos'][$e['plato']]['tipo'];
        if ($e['ocasion'] && !$e['lugar']) $e['lugar'] = 'mesa';
        $e['lugar']   ??= $tipo === 'bebida' ? 'barra' : ($e['publico'] ? 'salon' : 'parrilla');
        $e['momento'] ??= 'noche';
        $e['tono']    ??= $e['publico'] === 'pareja' ? 'elegante' : ($e['publico'] ? 'tierno' : ($e['ocasion'] ? 'tierno' : null));
        $e['formato'] ??= '16:9';
        $e['tono_frase'] = $accion === 'frase' && $p['tono'] ? $p['tono'] : $e['tono'];
        $e['duracion'] ??= 8;
        $tema = $e['ocasion'] ? $this->c['ocasiones'][$e['ocasion']]['nombre'] . ', ' : ($e['lugar'] === 'entrada' ? '' : $this->c['platos'][$e['plato']]['nombre'] . ', ');
        $this->pasos[] = 'Planeó la escena ' . $e['escena'] . ': ' . $tema . $this->c['lugares'][$e['lugar']]['texto'];
        return $e;
    }

    /** Inventa una escena posible */
    private function imaginar(array $e, string $accion, array $p, array $m): array
    {
        $d    = $this->c['platos'][$e['plato']];
        $tipo = $d['tipo'];
        $pon  = fn(string $s) => str_replace('{el}', $d['el'], $s);
        $al   = fn(array $l) => $l[array_rand($l)];
        $tono = fn(array $lista) => array_values(array_filter($lista, fn($x) => $x[1] === 'todos' || $x[1] === $e['tono'] || ($x[1] === 'comida' && $tipo !== 'bebida' && !$e['ocasion'])));

        $conserva = in_array($accion, ['ajustar', 'frase'], true) && count($m['acciones'] ?? []) >= 2 && !$p['nuevas_acciones']
            && $e['sin_muneco'] === ($m['sin_muneco'] ?? false) && !($accion === 'ajustar' && ($p['lugar'] || $p['tono']));

        if ($conserva) {
            $acciones = $m['acciones'];
            if ($e['duracion'] === 4 && count($acciones) > 2) $acciones = array_slice($acciones, -2);
        } elseif ($e['sin_muneco']) {
            $s = $this->c['sin_muneco'];
            $g = $tipo === 'bebida' ? $s['bebida'] : [$s['inicio'], $s['medio'], $s['final']];
            $acciones = array_map(fn($l) => $pon($al($l)), $g);
        } else {
            if ($e['libre']) $medio = $e['libre'];
            elseif ($e['lugar'] === 'entrada') $medio = $al($this->c['principales_entrada']);
            elseif ($e['ocasion']) $medio = $al($this->c['principales_ocasion']);
            else $medio = $pon($al($this->segunLugar($this->c['principales'][$tipo], $e['lugar'])));
            $comienzos = array_column($tono($this->c['comienzos']), 0);
            $acciones = [$al($this->segunLugar($comienzos, $e['lugar'])), $medio, $al($tono($this->c['remates']))[0]];
            if ($e['duracion'] === 4) array_shift($acciones);   // en 4 segundos solo caben dos
        }

        $camaras = $e['sin_muneco'] ? $this->c['camaras_sin_muneco'] : $this->c['camaras'];
        $camara  = $conserva && !$p['nueva_camara'] && in_array($m['camara'] ?? null, $camaras, true) && mt_rand(0, 9) > 1 ? $m['camara'] : $al($camaras);
        $lugar   = $this->c['lugares'][$e['lugar']];

        // Frase del locutor
        $frase = $accion === 'ajustar' && ($m['frase'] ?? null) && !$p['tono'] && !$p['plato'] && self::contar($m['frase']) <= self::PALABRAS[$e['duracion']] ? $m['frase'] : $this->inventarFrase($e, $d);

        $luz    = $accion === 'frase' && ($m['luz'] ?? null) ? $m['luz'] : $al($this->c['luces'][$e['momento']]);
        $sonido = $accion === 'frase' && ($m['sonido'] ?? null) ? $m['sonido'] : $al($lugar['sonido']);
        if ($accion === 'frase' && ($m['camara'] ?? null)) $camara = $m['camara'];

        // Redactar
        $n = count($acciones);
        $juntas = $n === 3 ? "$acciones[0]; luego $acciones[1]; al final, $acciones[2]" : "$acciones[0]; al final, $acciones[1]";
        $partes = ['camara' => $camara . ($e['formato'] === '9:16' ? ', en formato vertical' : '') . '.'];
        $partes['acciones'] = $e['sin_muneco'] ? 'Sin personajes: ' . $juntas . '.' : self::SUJETO . ' ' . $juntas . '.';
        if ($e['publico'] && !$e['sin_muneco'] && !str_contains(Clasificador::normalizar((string) $e['libre']), $this->c['publicos'][$e['publico']]['busca'][0])) {
            $quien = $this->c['publicos'][$e['publico']]['texto'];
            $partes['publico'] = 'Al fondo, ' . $quien . '.';
            $partes['publico_corto'] = 'Al fondo, ' . implode(' ', array_slice(explode(' ', $quien), 0, 3)) . '.';
        }
        $partes['lugar'] = 'Escenario: ' . $lugar['texto'] . ', ' . $this->c['momentos'][$e['momento']]['texto'] . '.';
        if (!$e['ocasion'] && $e['lugar'] !== 'entrada') $partes['detalle'] = $d['detalle'] . '.';
        $partes['luz']    = $luz . '.';
        $partes['estilo'] = ($e['tono'] ? $this->c['tonos'][$e['tono']]['texto'] : 'Animación 3D detallada y expresiva') . ', en tonos negros y dorados.';
        $partes['sonido'] = 'Sonido de ' . $sonido . '.';

        return ['prompt' => $this->ajustarLargo($partes), 'acciones' => $acciones, 'frase' => $frase, 'camara' => $camara, 'luz' => $luz, 'sonido' => $sonido, 'duracion' => $e['duracion'],
            'formato' => $e['formato'], 'sin_muneco' => $e['sin_muneco']];
    }

    /** Fuera de la parrilla no se usan brasas, humo ni plancha */
    private function segunLugar(array $lista, string $lugar): array
    {
        if ($lugar === 'parrilla') return $lista;
        $sirve = array_values(array_filter($lista, fn($x) => !preg_match('/brasas|parrilla|plancha|humo|chispas|espátula/u', $x)));
        return $sirve ?: $lista;
    }

    /** Quita detalles si el texto es largo, o agrega ambiente si es corto */
    private function ajustarLargo(array $partes): string
    {
        $cabe = function (string $x): int {
            $n = self::contar($x);
            return $n > 80 || mb_strlen($x) > 550 ? 1 : ($n < 50 ? -1 : 0);
        };
        foreach (['detalle', 'publico_fondo', 'sonido', 'luz'] as $quitar) {
            if ($cabe(implode(' ', $partes)) !== 1) break;
            if ($quitar === 'publico_fondo') { if (isset($partes['publico'])) $partes['publico'] = $partes['publico_corto']; }
            else unset($partes[$quitar]);
        }
        unset($partes['publico_corto']);
        foreach (['Fondo desenfocado y vapor suave.', 'Movimientos fluidos y expresivos.', 'Reflejos dorados en copas y cubiertos.', 'Ambiente acogedor y cinematográfico.'] as $i => $agregar) {
            if ($cabe(implode(' ', $partes)) !== -1) break;
            $partes['extra' . $i] = $agregar;
        }
        return implode(' ', $partes);
    }

    private function inventarFrase(array $e, array $d): string
    {
        $para = ['general'];
        if ($e['lugar'] === 'entrada') $para = ['entrada', 'entrada', 'general'];
        elseif ($e['ocasion']) $para = [$e['ocasion']];
        else {
            $para[] = $d['tipo'];
            if (empty($d['plural'])) $para[] = 'singular';
            if ($d['tipo'] !== 'bebida') $para[] = 'comida';
            if ($d['tipo'] === 'carne') $para[] = 'parrilla';
        }
        $lista = array_values(array_filter($this->c['frases'], fn($f) => in_array($f[2], $para, true)));
        $f = $lista[array_rand($lista)];
        $mayus = mb_strtoupper(mb_substr($d['el'], 0, 1)) . mb_substr($d['el'], 1);
        return str_replace(['{el}', '{El}'], [$d['el'], $mayus], $f[0]);
    }

    /** Reglas obligatorias. Lista vacía = la escena es válida. */
    private function faltas(array $s): array
    {
        $f = [];
        $n = self::contar($s['prompt']);
        if ($n < 50 || $n > 80) $f[] = "palabras: $n";
        if (mb_strlen($s['prompt']) > 550) $f[] = 'muy largo';
        if (count($s['acciones']) < 2 || count($s['acciones']) > 3) $f[] = 'acciones';
        if (count(array_unique($s['acciones'])) < count($s['acciones'])) $f[] = 'acciones repetidas';
        if (!$s['sin_muneco'] && !str_contains($s['prompt'], self::SUJETO)) $f[] = 'falta el muñeco';
        $max = self::PALABRAS[$s['duracion']] ?? 0;
        $k = self::contar($s['frase']);
        if ($k < 1 || $k > $max) $f[] = "frase: $k de $max";
        if (preg_match('/\$|%|gratis|promoci|descuento|2x1|\b(el|la) mejor\b|número uno/iu', $s['frase'])) $f[] = 'oferta inventada';
        if (preg_match('/delicios|exquisit/iu', $s['prompt'])) $f[] = 'palabra abstracta';
        return $f;
    }

    /** Qué tan buena es una escena válida: variedad, tono, ritmo y que no se repita */
    private function puntuar(array $s, array $e, array $m): float
    {
        $x = 10.0;
        foreach ($s['acciones'] as $a) if (in_array($a, $m['usadas'] ?? [], true)) $x -= 3;
        if (in_array($s['frase'], $m['frases'] ?? [], true)) $x -= 8;
        foreach ($this->c['comienzos'] as $c) if ($e['tono'] && $c[1] === $e['tono'] && in_array($c[0], $s['acciones'], true)) $x += 1.5;
        foreach ($this->c['remates'] as $r) if ($e['tono'] && $r[1] === $e['tono'] && in_array($r[0], $s['acciones'], true)) $x += 1.5;
        foreach ($this->c['frases'] as $f) {
            $inicio = mb_substr($f[0], -12);
            if (str_ends_with($s['frase'], $inicio)) {
                if ($e['tono_frase'] && $f[1] === $e['tono_frase']) $x += 3;
                elseif ($f[1] !== 'todos') $x -= $e['tono_frase'] ? 3 : 0.5;
                if ($f[2] !== 'general') $x += 1.5;
                break;
            }
        }
        $n = self::contar($s['prompt']);
        $x -= abs($n - 62) / 12;                       // largo ideal
        $x -= abs(self::contar($s['frase']) - self::PALABRAS[$s['duracion']] * 0.65) / 6; // ritmo de la voz
        $verbos = array_map(fn($a) => explode(' ', $a)[0], $s['acciones']);
        $x += count(array_unique($verbos)) * 0.4;       // verbos distintos
        return $x + mt_rand(0, 100) / 100;              // un poco de creatividad
    }

    // ============================ 6. RESPONDER ============================

    private function entregar(string $accion, array $s, array $e, array $p, array $m): array
    {
        $d = $this->c['platos'][$e['plato']];
        $nombre = $e['ocasion'] ? ucfirst($this->c['ocasiones'][$e['ocasion']]['nombre']) : $d['nombre'];
        $mensaje = match ($accion) {
            'ajustar'   => 'Listo, ajusté la escena.',
            'frase'     => 'Listo, cambié la frase y dejé la misma escena.',
            'siguiente' => 'Aquí está la escena ' . $e['escena'] . '. Escribe "siguiente escena" para continuar.',
            default     => 'Aquí está tu escena' . ($e['elegido'] && !$e['ocasion'] && $e['lugar'] !== 'entrada' ? '. Elegí ' . $d['el'] . ' porque no nombraste un plato' : '') . '.',
        };
        if (($p['duracion_pedida'] ?? 0) > 8) $mensaje .= ' Cada video dura máximo 8 segundos; escribe "siguiente escena" para completar el comercial.';
        elseif ($accion === 'crear' && preg_match('/comercial|varias escenas/iu', $p['texto'])) $mensaje .= ' Para el comercial, escribe "siguiente escena".';
        if ($accion === 'ajustar' && $e['sin_muneco'] && !($m['sin_muneco'] ?? false)) $mensaje = 'Listo, quité el muñeco de la escena.';

        $mayus = fn(string $t) => mb_strtoupper(mb_substr($t, 0, 1)) . mb_substr($t, 1);
        $consejos = $this->c['consejos'];
        shuffle($consejos);

        return [
            'mensaje' => $mensaje,
            'titulo' => $nombre . ($e['escena'] > 1 ? ': escena ' . $e['escena'] : ''),
            'prompt_video' => $s['prompt'],
            'acciones' => array_map($mayus, $s['acciones']),
            'frase_locutor' => $s['frase'],
            'prompt_negativo' => $e['sin_muneco'] ? 'personas, texto, logos, imagen borrosa' : 'texto, logos, manos deformes, imagen borrosa, rostro cambiado',
            'duracion_segundos' => $e['duracion'],
            'relacion_aspecto' => $e['formato'],
            'estilo' => $e['tono'] ? $this->c['tonos'][$e['tono']]['estilo'] : 'Animación 3D expresiva',
            'consejos' => array_slice($consejos, 0, 2),
            'sin_muneco' => $e['sin_muneco'],
            'pasos' => $this->pasos,
            'estado' => [
                'plato' => $e['plato'], 'lugar' => $e['lugar'], 'momento' => $e['momento'], 'publico' => $e['publico'], 'ocasion' => $e['ocasion'], 'tono' => $e['tono'],
                'formato' => $e['formato'], 'duracion' => $e['duracion'], 'sin_muneco' => $e['sin_muneco'], 'escena' => $e['escena'],
                'camara' => $s['camara'], 'luz' => $s['luz'], 'sonido' => $s['sonido'], 'acciones' => $s['acciones'], 'frase' => $s['frase'],
                'frases' => array_slice(array_values(array_unique(array_merge($m['frases'] ?? [], [$s['frase']]))), -10),
                'usadas' => array_slice(array_values(array_unique(array_merge($m['usadas'] ?? [], $s['acciones']))), -12),
            ],
        ];
    }

    private function soloMensaje(string $mensaje, array $memoria): array
    {
        return ['mensaje' => $mensaje, 'titulo' => '', 'prompt_video' => '', 'acciones' => [], 'frase_locutor' => '', 'prompt_negativo' => '', 'duracion_segundos' => 0,
            'relacion_aspecto' => '', 'estilo' => '', 'consejos' => [], 'sin_muneco' => false, 'pasos' => $this->pasos, 'estado' => $memoria];
    }

    private static function contar(string $t): int
    {
        return count(preg_split('/\s+/u', trim($t), -1, PREG_SPLIT_NO_EMPTY) ?: []);
    }

    private function listaPlatos(): string
    {
        return implode(', ', array_map(fn($x) => $x['nombre'], array_filter($this->c['platos'], fn($x) => $x['tipo'] !== 'bebida')));
    }

    private function nombreIntencion(string $i): string
    {
        return ['crear' => 'crear un video', 'frase' => 'cambiar la frase', 'siguiente' => 'seguir la historia', 'ajustar' => 'ajustar el video', 'saludo' => 'saludo', 'ayuda' => 'pedir ayuda', 'fuera' => 'otro tema'][$i] ?? $i;
    }
}
