<?php
/**
 * CONOCIMIENTO DEL AGENTE
 * Todo lo que la IA sabe está aquí. No consulta internet ni otras IA.
 *   - ejemplos:  frases con las que se ENTRENA para reconocer qué le piden
 *   - lo demás:  lo que usa para imaginar escenas y frases
 */
return [

    // ===================== 1. ENTRENAMIENTO: intención => frases de ejemplo =====================
    'ejemplos' => [
        'crear' => [
            'quiero un video', 'hazme un video del asado', 'necesito un comercial para la página', 'crea un reel para instagram',
            'un video de las empanadas', 'haz un anuncio del restaurante', 'genera un prompt de la parrilla', 'video del muñeco cocinando',
            'el muñeco prepara un plato y lo sirve', 'quiero promocionar las hamburguesas', 'un clip del muñeco con la bondiola',
            'haz un video donde el muñeco recibe a una familia', 'comercial de varias escenas', 'un video para una promoción de pollo',
            'muestra el ambiente del restaurante de noche', 'quiero una escena con el choripán', 'haz un tiktok del salmón',
            'prepara un video gracioso con la trucha', 'necesito publicidad para cumpleaños', 'el muñeco prueba una empanada recién hecha',
            'imagina una escena en la parrilla', 'otro video pero de la limonada', 'un nuevo video de la punta de anca',
        ],
        'frase' => [
            'cambia la frase', 'otra frase', 'cambia lo que dice el locutor', 'una frase más graciosa', 'no me gusta la frase',
            'pon otra frase más elegante', 'que el locutor diga algo diferente', 'mejora la frase del locutor', 'dame otra frase',
            'la voz debe decir otra cosa', 'cambia el texto del locutor', 'una frase más corta', 'quiero un eslogan distinto',
        ],
        'siguiente' => [
            'siguiente escena', 'continúa la historia', 'sigue', 'otra escena', 'la escena que sigue', 'continuar', 'próxima escena',
            'ahora la segunda escena', 'qué pasa después', 'continúa el comercial', 'dame la siguiente', 'sigue con la historia', 'escena final',
        ],
        'ajustar' => [
            'hazlo vertical', 'ahora horizontal', 'más corto', 'más largo', 'de cuatro segundos', 'que sea de noche', 'que sea de día',
            'cambia el lugar', 'hazlo más gracioso', 'más elegante', 'más romántico', 'ponlo en la entrada', 'sin el muñeco', 'con una familia',
            'que dure 6 segundos', 'cambia las acciones', 'otras acciones', 'que haga otra cosa', 'cambia la cámara', 'en formato vertical', 'cámbialo a la barra',
        ],
        'saludo' => [
            'hola', 'buenas', 'buenos días', 'buenas tardes', 'hola cómo estás', 'qué tal', 'gracias', 'muchas gracias', 'hola director', 'chao', 'adiós',
        ],
        'ayuda' => [
            'ayuda', 'qué puedes hacer', 'cómo funcionas', 'cómo te uso', 'qué haces', 'quién eres', 'explícame cómo usar esto', 'no sé qué pedir',
            'dame ideas', 'qué me recomiendas',
        ],
        'fuera' => [
            'cuánto es dos más dos', 'quién ganó el partido', 'cuál es la capital de francia', 'cuéntame un chiste', 'qué hora es', 'cómo está el clima',
            'hazme la tarea', 'escribe un poema', 'traduce este texto', 'quién es el presidente', 'cuánto cuesta un carro', 'resuelve esta ecuación',
            'recomiéndame una película', 'qué es la fotosíntesis', 'programa una calculadora', 'noticias de hoy',
        ],
    ],

    // Palabras que muestran que sí se habla de un video
    'palabras_video' => ['video', 'reel', 'comercial', 'anuncio', 'clip', 'tiktok', 'prompt', 'publicidad', 'promocionar'],

    // ===================== 2. PLATOS Y BEBIDAS (los del menú) =====================
    // el: con artículo | tipo: define las acciones | detalle: lo que se ve
    'platos' => [
        'empanadas'   => ['nombre' => 'Empanadas', 'el' => 'las empanadas', 'plural' => true, 'tipo' => 'empanada', 'busca' => ['empanada'], 'detalle' => 'Empanadas doradas con salsa roja'],
        'choripan'    => ['nombre' => 'Choripán', 'el' => 'el choripán', 'tipo' => 'choripan', 'busca' => ['choripan', 'chorizo'], 'detalle' => 'Pan dorado, chorizo humeante y chimichurri'],
        'asado'       => ['nombre' => 'Asado de tira', 'el' => 'el asado de tira', 'tipo' => 'carne', 'busca' => ['asado', 'tira'], 'detalle' => 'Carne dorada con marcas de parrilla y vapor'],
        'babybeef'    => ['nombre' => 'Baby Beef', 'el' => 'el baby beef', 'tipo' => 'carne', 'busca' => ['baby', 'beef', 'babybeef'], 'detalle' => 'Corte grueso con papas fritas al lado'],
        'denver'      => ['nombre' => 'Denver', 'el' => 'el corte Denver', 'tipo' => 'carne', 'busca' => ['denver'], 'detalle' => 'Corte marmoleado con brillo y vapor'],
        'puntaanca'   => ['nombre' => 'Punta de anca', 'el' => 'la punta de anca', 'tipo' => 'carne', 'busca' => ['anca', 'punta'], 'detalle' => 'Carne con marcas de parrilla y tomate gratinado'],
        'bondiola'    => ['nombre' => 'Bondiola', 'el' => 'la bondiola', 'tipo' => 'carne', 'busca' => ['bondiola', 'cerdo'], 'detalle' => 'Bondiola dorada con vapor y papas fritas'],
        'milanesa'    => ['nombre' => 'Milanesa de res', 'el' => 'la milanesa', 'tipo' => 'plancha', 'busca' => ['milanesa'], 'detalle' => 'Milanesa dorada con papas fritas crocantes'],
        'churrasco'   => ['nombre' => 'Churrasco de pollo', 'el' => 'el churrasco de pollo', 'tipo' => 'plancha', 'busca' => ['churrasco', 'pollo'], 'detalle' => 'Pollo dorado con papas y vegetales gratinados'],
        'pechuga'     => ['nombre' => 'Pechuga', 'el' => 'la pechuga', 'tipo' => 'plancha', 'busca' => ['pechuga'], 'detalle' => 'Pechuga dorada con verduras de colores'],
        'salmon'      => ['nombre' => 'Salmón', 'el' => 'el salmón', 'tipo' => 'plancha', 'busca' => ['salmon'], 'detalle' => 'Salmón dorado con hierbas y vapor suave'],
        'trucha'      => ['nombre' => 'Trucha a la plancha', 'el' => 'la trucha', 'tipo' => 'plancha', 'busca' => ['trucha', 'pescado'], 'detalle' => 'Trucha dorada con papas criollas'],
        'hamburguesa' => ['nombre' => 'Hamburguesa', 'el' => 'la hamburguesa', 'tipo' => 'hamburguesa', 'busca' => ['hamburguesa', 'burger'], 'detalle' => 'Doble carne con queso fundido y pan brillante'],
        'gaseosa'     => ['nombre' => 'Gaseosa', 'el' => 'la gaseosa', 'tipo' => 'bebida', 'busca' => ['gaseosa'], 'detalle' => 'Vaso frío con burbujas y hielo'],
        'jugo'        => ['nombre' => 'Jugo', 'el' => 'el jugo', 'tipo' => 'bebida', 'busca' => ['jugo'], 'detalle' => 'Vaso frío con gotas y hielo'],
        'limonada'    => ['nombre' => 'Limonada', 'el' => 'la limonada', 'tipo' => 'bebida', 'busca' => ['limonada', 'limon'], 'detalle' => 'Vaso frío con rodajas de limón y hielo'],
        'maracuya'    => ['nombre' => 'Maracuyá', 'el' => 'la bebida de maracuyá', 'tipo' => 'bebida', 'busca' => ['maracuya'], 'detalle' => 'Vaso amarillo intenso con hielo'],
        'soda'        => ['nombre' => 'Soda', 'el' => 'la soda', 'tipo' => 'bebida', 'busca' => ['soda'], 'detalle' => 'Vaso frío con burbujas brillantes'],
    ],
    // Pedidos generales => platos entre los que puede elegir
    'grupos' => [
        'carne' => ['asado', 'babybeef', 'denver', 'puntaanca', 'bondiola'], 'parrilla' => ['asado', 'puntaanca', 'bondiola'],
        'bebida' => ['limonada', 'maracuya', 'jugo'], 'entrada' => ['empanadas', 'choripan'], 'infantil' => ['milanesa'],
    ],

    // ===================== 3. ACCIONES =====================
    // Comienzo: llama la atención. {el} = plato. tono: todos | gracioso | elegante | tierno | epico
    'comienzos' => [
        ['olfatea el humo con los ojos bien abiertos', 'todos'],
        ['hace girar unas pinzas en el aire y las atrapa', 'todos'],
        ['se frota las manos y da un salto corto', 'todos'],
        ['levanta una campana plateada y sale una nube de humo', 'todos'],
        ['se desliza por el piso y frena de golpe', 'gracioso'],
        ['asoma la cabeza entre el humo y estornuda', 'gracioso'],
        ['tropieza con su delantal y se endereza rápido', 'gracioso'],
        ['se acomoda el delantal y hace una reverencia', 'elegante'],
        ['enciende una vela con un movimiento suave', 'elegante'],
        ['abre los brazos y saluda con una gran sonrisa', 'tierno'],
        ['aplaude dos veces y llama a todos con la mano', 'tierno'],
        ['camina entre chispas que vuelan a su alrededor', 'epico'],
        ['golpea la parrilla y saltan chispas doradas', 'epico'],
    ],
    // Acción principal según el tipo de plato
    'principales' => [
        'carne'       => ['voltea {el} sobre las brasas', 'corta {el} en rodajas con un cuchillo', 'sirve {el} en un plato negro', 'levanta {el} entre el humo de la parrilla', 'espolvorea sal desde lo alto sobre {el}'],
        'plancha'     => ['voltea {el} con una espátula', 'sirve {el} en un plato negro', 'espolvorea sal desde lo alto sobre {el}', 'desliza {el} de la plancha al plato', 'corta {el} y sale vapor'],
        'empanada'    => ['lanza una empanada al aire y la atrapa en un plato', 'parte una empanada y sale vapor', 'moja una empanada en salsa roja', 'apila tres empanadas en una torre'],
        'choripan'    => ['abre el pan y acomoda el chorizo humeante', 'cubre el choripán con chimichurri', 'cierra el choripán con las dos manos', 'levanta el choripán como un trofeo'],
        'hamburguesa' => ['apila la carne, el queso fundido y el pan', 'deja caer el pan sobre la carne', 'levanta la hamburguesa con las dos manos', 'estira el queso fundido con los dedos'],
        'bebida'      => ['sirve {el} en un vaso con hielo', 'lanza un hielo y lo atrapa con el vaso', 'desliza el vaso por la barra', 'levanta el vaso y brinda'],
    ],
    'principales_ocasion' => ['sopla las velas de una mesa decorada', 'lanza confeti dorado sobre la mesa', 'suelta un globo dorado que sube despacio', 'coloca un letrero de reservado sobre la mesa'],
    'principales_entrada' => ['abre la puerta e invita a entrar con la mano', 'corre hasta la puerta y la abre', 'señala el interior iluminado del restaurante'],
    // Remate: termina mirando a la cámara
    'remates' => [
        ['guiña un ojo a la cámara', 'todos'],
        ['levanta el pulgar mirando a la cámara', 'todos'],
        ['lanza un beso de chef a la cámara', 'todos'],
        ['señala a la cámara e invita con la mano', 'todos'],
        ['muerde un bocado y abre los ojos de sorpresa', 'comida'],
        ['baila un paso corto frente a la cámara', 'gracioso'],
        ['se limpia el bigote imaginario y sonríe a la cámara', 'gracioso'],
        ['hace una reverencia hacia la cámara', 'elegante'],
        ['dibuja un corazón con las manos a la cámara', 'tierno'],
        ['cruza los brazos con orgullo ante la cámara', 'epico'],
    ],
    // Video sin muñeco
    'sin_muneco' => [
        'inicio' => ['el humo sube en espiral sobre {el}', 'unas chispas doradas cruzan la pantalla', 'el vapor se abre y deja ver {el}'],
        'medio'  => ['unas pinzas levantan {el} despacio', 'una lluvia de sal cae sobre {el}', 'el plato gira lentamente'],
        'final'  => ['las brasas brillan con fuerza al fondo', 'el plato queda quieto bajo una luz dorada', 'una nube de vapor cubre la pantalla'],
        'bebida' => [['el hielo cae en cámara lenta', 'las gotas resbalan por el vaso'], ['el vaso se llena despacio', 'las burbujas suben brillando'], ['el vaso queda quieto bajo una luz dorada', 'una rodaja de fruta cae en el vaso']],
    ],

    // ===================== 4. LUGARES, MOMENTOS, CÁMARAS =====================
    'lugares' => [
        'parrilla' => ['texto' => 'parrilla argentina con brasas encendidas', 'busca' => ['parrilla', 'brasa', 'cocina', 'fuego', 'asador'], 'sonido' => ['brasas chisporroteando', 'carne sobre la parrilla caliente']],
        'salon'    => ['texto' => 'salón elegante de madera oscura con detalles dorados', 'busca' => ['salon', 'restaurante', 'ambiente', 'comedor', 'adentro'], 'sonido' => ['murmullo suave y copas', 'cubiertos y música suave']],
        'barra'    => ['texto' => 'barra de madera con lámparas doradas', 'busca' => ['barra', 'bar'], 'sonido' => ['hielo cayendo en un vaso', 'copas chocando']],
        'entrada'  => ['texto' => 'entrada del restaurante con luces doradas', 'busca' => ['puerta', 'fachada', 'afuera', 'recibe', 'bienvenida', 'llegada'], 'sonido' => ['puerta abriéndose y murmullo', 'pasos y música suave']],
        'mesa'     => ['texto' => 'mesa decorada con globos dorados y velas', 'busca' => ['mesa', 'decoracion', 'decorada'], 'sonido' => ['risas y copas', 'aplausos suaves']],
    ],
    'momentos' => [
        'noche'     => ['texto' => 'de noche', 'busca' => ['noche', 'nocturno', 'cena']],
        'dia'       => ['texto' => 'de día', 'busca' => ['dia', 'almuerzo', 'manana']],
        'atardecer' => ['texto' => 'al atardecer', 'busca' => ['atardecer', 'tarde']],
    ],
    'luces' => [
        'noche'     => ['Luz cálida de velas y reflejos dorados', 'Luz ámbar de las brasas y sombras suaves', 'Lámparas doradas y fondo oscuro'],
        'dia'       => ['Luz natural cálida que entra por la ventana', 'Luz clara y reflejos dorados'],
        'atardecer' => ['Luz naranja del atardecer y reflejos dorados', 'Luz dorada lateral y sombras largas'],
    ],
    'camaras' => [
        'Plano medio que se acerca lentamente', 'Plano detalle que se abre hasta un plano medio', 'La cámara gira alrededor y termina de frente',
        'Travelling lateral que sigue el movimiento', 'Plano bajo que sube hasta el rostro', 'Cámara lenta que acompaña la acción',
    ],
    'camaras_sin_muneco' => ['Primer plano que se acerca lentamente', 'Plano detalle que gira alrededor', 'Cámara lenta con fondo desenfocado', 'Plano desde arriba que baja despacio'],
    'publicos' => [
        'familia' => ['texto' => 'una familia animada aplaude alrededor', 'busca' => ['familia', 'papa', 'mama', 'abuelo']],
        'amigos'  => ['texto' => 'unos amigos animados celebran alrededor', 'busca' => ['amigo', 'grupo', 'parche']],
        'pareja'  => ['texto' => 'una pareja animada sonríe en la mesa', 'busca' => ['pareja', 'novio', 'novia', 'esposo', 'esposa', 'enamorado']],
        'ninos'   => ['texto' => 'unos niños animados ríen alrededor', 'busca' => ['nino', 'nina', 'hijo']],
    ],
    'ocasiones' => [
        'cumpleanos'  => ['nombre' => 'cumpleaños', 'busca' => ['cumpleano', 'cumple', 'torta', 'globo']],
        'celebracion' => ['nombre' => 'celebración', 'busca' => ['aniversario', 'celebracion', 'fiesta', 'evento', 'reunion', 'grado']],
    ],
    'tonos' => [
        'gracioso' => ['estilo' => 'Animación 3D divertida', 'texto' => 'Animación 3D divertida y expresiva', 'busca' => ['gracioso', 'graciosa', 'chistoso', 'divertido', 'divertida', 'humor', 'risa']],
        'elegante' => ['estilo' => 'Animación 3D elegante', 'texto' => 'Animación 3D elegante y cinematográfica', 'busca' => ['elegante', 'fino', 'lujoso', 'sofisticado', 'romantico', 'romantica', 'premium']],
        'tierno'   => ['estilo' => 'Animación 3D familiar', 'texto' => 'Animación 3D cálida y familiar', 'busca' => ['tierno', 'tierna', 'familiar', 'acogedor', 'infantil']],
        'epico'    => ['estilo' => 'Animación 3D épica', 'texto' => 'Animación 3D épica y dinámica', 'busca' => ['epico', 'epica', 'accion', 'impactante', 'emocionante', 'intenso', 'fuerte']],
    ],

    // Verbos que el dueño puede pedir: formas => presente
    'verbos' => [
        'baila' => ['bailar', 'baila', 'baile', 'bailando'], 'canta' => ['cantar', 'canta', 'cante', 'cantando'], 'corre' => ['correr', 'corre', 'corra', 'corriendo'],
        'salta' => ['saltar', 'salta', 'salte', 'saltando'], 'lanza' => ['lanzar', 'lanza', 'lance', 'lanzando'], 'atrapa' => ['atrapar', 'atrapa', 'atrape', 'atrapando'],
        'corta' => ['cortar', 'corta', 'corte', 'cortando'], 'sirve' => ['servir', 'sirve', 'sirva', 'sirviendo'], 'cocina' => ['cocinar', 'cocine', 'cocinando'],
        'prepara' => ['preparar', 'prepara', 'prepare', 'preparando'], 'prueba' => ['probar', 'prueba', 'pruebe', 'probando'], 'come' => ['comer', 'come', 'coma', 'comiendo'],
        'saluda' => ['saludar', 'saluda', 'salude', 'saludando'], 'recibe' => ['recibir', 'recibe', 'reciba', 'recibiendo'], 'brinda' => ['brindar', 'brinda', 'brinde', 'brindando'],
        'celebra' => ['celebrar', 'celebra', 'celebre', 'celebrando'], 'juega' => ['jugar', 'juega', 'juegue', 'jugando'], 'abraza' => ['abrazar', 'abraza', 'abrace', 'abrazando'],
        'voltea' => ['voltear', 'voltea', 'voltee', 'volteando'], 'asa' => ['asar', 'asa', 'ase', 'asando'], 'vuela' => ['volar', 'vuela', 'vuele', 'volando'],
        'toca' => ['tocar', 'toca', 'toque', 'tocando'], 'invita' => ['invitar', 'invita', 'invite', 'invitando'], 'muerde' => ['morder', 'muerde', 'muerda', 'mordiendo'],
        'sopla' => ['soplar', 'sopla', 'sople', 'soplando'], 'camina' => ['caminar', 'camina', 'camine', 'caminando'], 'conduce' => ['conducir', 'conduce', 'conduzca', 'manejando'],
    ],

    // ===================== 5. FRASES DEL LOCUTOR =====================
    // {el} = plato con artículo. [frase, tono, para]   para: plato | general | cumpleanos | celebracion | entrada
    'frases' => [
        ['¿Antojo de parrilla? Tu mesa está lista en Vacas Steak House.', 'todos', 'general'],
        ['El fuego está listo. Solo faltas tú.', 'todos', 'general'],
        ['Huele a brasa, huele a Vacas Steak House.', 'todos', 'general'],
        ['Ven con hambre y vete con una historia.', 'todos', 'general'],
        ['Aquí la brasa manda y el hambre obedece.', 'gracioso', 'general'],
        ['Tu dieta no tiene por qué enterarse.', 'gracioso', 'general'],
        ['Cuidado: este humo enamora a primera vista.', 'gracioso', 'general'],
        ['Si tu estómago ruge, aquí sabemos domarlo.', 'gracioso', 'general'],
        ['Una noche, una brasa y un buen momento.', 'elegante', 'general'],
        ['Donde el fuego se convierte en un gran momento.', 'elegante', 'general'],
        ['Vacas Steak House: el arte de la brasa.', 'elegante', 'general'],
        ['Los mejores recuerdos empiezan alrededor de una mesa.', 'tierno', 'general'],
        ['Trae a los tuyos, nosotros ponemos el fuego.', 'tierno', 'general'],
        ['Aquí siempre hay un puesto para tu familia.', 'tierno', 'general'],
        ['Que arda el fuego. Que empiece el festín.', 'epico', 'general'],
        ['Cuando el fuego ruge, el hambre responde.', 'epico', 'general'],
        ['Hoy {el} te está llamando. ¿Vas a contestar?', 'gracioso', 'singular'],
        ['{El} ya te espera. No llegues tarde.', 'todos', 'singular'],
        ['Dale una mordida y cuéntanos qué sentiste.', 'todos', 'comida'],
        ['{El} recién de la brasa, directo a tu mesa.', 'todos', 'parrilla'],
        ['Hasta el tenedor quiere probar {el}.', 'gracioso', 'carne'],
        ['{El} merece una mesa y buena compañía.', 'elegante', 'singular'],
        ['Para compartir en familia, nada como {el}.', 'tierno', 'comida'],
        ['Fuego, humo y {el}. Así se hace.', 'epico', 'carne'],
        ['Una empanada llama a otra. ¿Cuántas te comes tú?', 'gracioso', 'empanada'],
        ['Primero una empanada, después ya no hay reversa.', 'gracioso', 'empanada'],
        ['Empanadas doradas para empezar con ganas.', 'todos', 'empanada'],
        ['Pan, chorizo y chimichurri: un trío que enamora.', 'todos', 'choripan'],
        ['Dos manos, un choripán y cero arrepentimientos.', 'gracioso', 'choripan'],
        ['Tan grande que necesita las dos manos.', 'gracioso', 'hamburguesa'],
        ['Doble carne, queso fundido y mucha hambre.', 'todos', 'hamburguesa'],
        ['Refresca la noche y brinda con nosotros.', 'todos', 'bebida'],
        ['Hielo, sabor y un brindis contigo.', 'elegante', 'bebida'],
        ['La sed también tiene mesa reservada.', 'gracioso', 'bebida'],
        ['¿Cumpleaños? Nosotros ponemos la brasa, tú pides el deseo.', 'todos', 'cumpleanos'],
        ['Sopla las velas, que la parrilla ya está encendida.', 'gracioso', 'cumpleanos'],
        ['Tu cumpleaños merece una mesa llena de alegría.', 'tierno', 'cumpleanos'],
        ['Celebra tu día en Vacas Steak House.', 'todos', 'cumpleanos'],
        ['Hay momentos que merecen fuego, mesa y brindis.', 'elegante', 'celebracion'],
        ['Tú traes la celebración, nosotros encendemos la parrilla.', 'todos', 'celebracion'],
        ['Brindemos por lo que viene en Vacas Steak House.', 'todos', 'celebracion'],
        ['Pasa, la parrilla ya está encendida.', 'todos', 'entrada'],
        ['La puerta está abierta y el fuego listo.', 'todos', 'entrada'],
        ['Entra por el aroma y quédate por el momento.', 'elegante', 'entrada'],
        ['Entra con hambre. De lo demás nos encargamos.', 'gracioso', 'entrada'],
        ['Ven a Vacas Steak House.', 'todos', 'general'],
        ['Tu mesa te está esperando.', 'todos', 'general'],
        ['El hambre termina aquí.', 'epico', 'general'],
        ['Prepara las dos manos.', 'gracioso', 'comida'],
        ['Sabor para compartir.', 'tierno', 'general'],
        ['Fuego lento, momentos largos.', 'elegante', 'general'],
    ],

    'consejos' => [
        'Usa siempre la misma imagen del muñeco en Google Flow.',
        'Agrega el logo y el texto después, en CapCut o Canva.',
        'Si el muñeco cambia de aspecto, vuelve a generar con la imagen de referencia.',
        'Genera dos versiones y quédate con la que tenga el movimiento más natural.',
        'Escribe "cambia la frase" si quieres otra voz para la misma escena.',
    ],
];
