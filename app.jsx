/* =====================================================================
   VACAS STEAK HOUSE — Página hecha con React
   Este archivo tiene toda la página. Está dividido en secciones:
     1. TEXTOS Y DATOS        ← aquí cambias objetivo, misión, visión, menú, redes
     2. CONEXIÓN CON EL PHP
     3. BARRA CON MENÚ DESPLEGABLE
     4. PÁGINA DE INICIO      (portada, esencia, platos estrella, razones, mapa, redes)
     5. PÁGINA DEL MENÚ
     6. VENTANA DE INICIO DE SESIÓN (solo el dueño)
     7. AGENTE IA (solo el dueño)
     8. APLICACIÓN PRINCIPAL
   ===================================================================== */

const { useState, useEffect, useRef } = React;


/* =====================================================================
   1. TEXTOS Y DATOS — cambia aquí el contenido de la página
   ===================================================================== */

const OBJETIVO =
    'Lograr que nuestros clientes encuentren un lugar para disfrutar de su comida favorita, ' +
    'además de crear un espacio para compartir con familia, amigos o personas cercanas.';

// Texto de ejemplo: reemplázalo por la misión real del restaurante
const MISION =
    'En Vacas Steak House ofrecemos la auténtica experiencia de la parrilla argentina en Bogotá, ' +
    'con productos seleccionados, preparaciones a la brasa y una atención cálida, para que cada visita ' +
    'sea un momento especial para compartir.';

// Texto de ejemplo: reemplázalo por la visión real del restaurante
const VISION =
    'Ser reconocidos como una de las parrillas argentinas preferidas de Bogotá por la calidad de nuestros ' +
    'platos, el servicio a nuestros clientes y un ambiente acogedor que invite a volver.';

const URL_MAPS =
    'https://www.google.com/maps/place/VACAS+STEAK+HOUSE+Parrilla+Argentina/@4.6284277,-74.1399311,1124m/data=!3m2!1e3!4b1!4m6!3m5!1s0x8e3f9f005d9ab133:0xab7a2bd3ef9adfb2!8m2!3d4.6284277!4d-74.1399311!16s%2Fg%2F11z9xnt132?entry=ttu&g_ep=EgoyMDI2MDkyOS4wIKXMDSoASAFQAw%3D%3D';

// Pega el enlace de cada red en "url". Si está vacío, sale como "Próximamente".
const REDES_SOCIALES = [
    { nombre: 'Instagram', icono: '📷', url: 'https://www.instagram.com/vacas.steakhouse/' },
    // Domicilios: "tel:" hace que el celular llame directamente (57 = Colombia)
    { nombre: 'Domicilios', icono: '📞', url: 'tel:+573209921830', numero: '320 992 1830' },
];
const DOMICILIOS = REDES_SOCIALES.find((red) => red.nombre === 'Domicilios');
// Los enlaces de internet se abren en otra pestaña; el teléfono no
const otraPestana = (url) => (url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});

// Platos del menú, en el orden en que aparecen en la página. Cada plato necesita su foto (carpeta "fotos").
//   { nombre: 'Bondiola', foto: 'fotos/Bondiola.png', descripcion: 'Con papas.', precio: '$45.000' }
// La descripción y el precio son opcionales. Para una sección sin fotos se usa "lista" en vez de "platos".
const MENU = [
    {
        categoria: 'Entradas',
        platos: [
            { nombre: 'Empanadas', foto: 'fotos/Empanadas.png', descripcion: 'El inicio perfecto, acompañadas con salsa.' },
            { nombre: 'Choripán', foto: 'fotos/Choripan.png', descripcion: 'Pan artesanal, chorizo a la parrilla y chimichurri.' },
        ],
    },
    {
        categoria: 'Carnes',
        platos: [
            { nombre: 'Asado de tira', foto: 'fotos/Asado de tira.png', descripcion: 'Acompañado con guarniciones de la casa.' },
            { nombre: 'Baby Beef', foto: 'fotos/BabyBeff.png', descripcion: 'Acompañado con papas fritas y arroz.' },
            { nombre: 'Denver', foto: 'fotos/Denver.png', descripcion: 'Nuevo corte de sabor intenso y mantecoso.' },
            { nombre: 'Punta de anca', foto: 'fotos/Punta de anca.png', descripcion: 'Con verduras y tomate gratinado.' },
            { nombre: 'Bondiola', foto: 'fotos/Bondiola.png', descripcion: 'Acompañada con papas fritas y vegetales salteados.' },
            { nombre: 'Milanesa de res', foto: 'fotos/Milanesa de res.png', descripcion: 'Menú infantil, acompañada con papas fritas.' },
        ],
    },
    {
        categoria: 'Pollos',
        platos: [
            { nombre: 'Churrasco de pollo', foto: 'fotos/Churrasco de pollo.png', descripcion: 'Con papas fritas y vegetales gratinados.' },
            { nombre: 'Pechuga', foto: 'fotos/Pechuga.png', descripcion: 'Con verduras y tomate gratinado.' },
        ],
    },
    {
        categoria: 'Pescados',
        platos: [
            { nombre: 'Salmón', foto: 'fotos/Salmon.png', descripcion: 'Con papas fritas y vegetales salteados.' },
            { nombre: 'Trucha a la plancha', foto: 'fotos/Truchas a la plancha.png', descripcion: 'Con papas criollas y guarnición de la casa.' },
        ],
    },
    {
        categoria: 'Hamburguesas',
        platos: [
            { nombre: 'Hamburguesa', foto: 'fotos/Hamburguesa-recortada.jpg', descripcion: 'Doble carne con queso y vegetales.' },
        ],
    },
    {
        categoria: 'Bebidas',
        lista: ['Gaseosa', 'Jugos', 'Limonada', 'Maracuyá', 'Soda'], // solo nombres, sin fotos
    },
];

// Frase grande de la portada
const ESLOGAN = 'El auténtico sabor de la parrilla argentina, a la brasa y para compartir.';

// Tarjetas de "Platos estrella" en la página de inicio
const PLATOS_ESTRELLA = [
    { nombre: 'Asado de tira', icono: '🍖', detalle: 'Acompañado con guarniciones de la casa.' },
    { nombre: 'Bondiola', icono: '🥩', detalle: 'Cerdo a la parrilla, al estilo argentino.' },
    { nombre: 'Churrasco de pollo', icono: '🍗', detalle: 'Tierno y con el toque del carbón.' },
    { nombre: 'Trucha a la plancha', icono: '🐟', detalle: 'Una opción ligera y llena de sabor.' },
    { nombre: 'Empanadas', icono: '🥟', detalle: 'La entrada perfecta para compartir.' },
    { nombre: 'Punta de anca', icono: '🔥', detalle: 'Con verduras y tomate gratinado.' },
];

// Video y tarjetas de "¿Por qué elegirnos?" (los archivos están en la carpeta "fotos")
const VIDEO_INICIO = 'fotos/Inicio 4.mp4';
const VIDEO_YOUTUBE = ''; // si el hosting no acepta el video: pega aquí el código de YouTube (lo que va después de v=)
const RAZONES = [
    { foto: 'fotos/Inicio.png', titulo: 'Para compartir', texto: 'Un lugar para disfrutar en familia, con amigos o en pareja.' },
    {
        foto: 'fotos/Inicio2.png', titulo: 'Ambiente acogedor',
        texto: 'Luz cálida y detalles para una comida especial o un evento especial. ¿Cumpleaños, aniversario o reunión? Cuéntanos tu idea.',
        invitacion: '¿Qué esperas para llamarnos? Domicilios: 320 992 1830', // sale resaltada y llama al número
    },
    { foto: 'fotos/Inicio 3.png', titulo: 'Buen servicio', texto: 'Después de una buena carne, un buen tinto: te atendemos con gusto de principio a fin.' },
];

// Frases que se desplazan en la franja dorada
const FRANJA = ['Parrilla argentina', 'Cortes a la brasa', 'Empanadas', 'Ambiente familiar', 'Bogotá'];

// Mapa que se muestra en la sección "Visítanos" (mismas coordenadas de URL_MAPS)
const MAPA_INCRUSTADO = 'https://www.google.com/maps?q=4.6284277,-74.1399311&z=16&output=embed';


/* =====================================================================
   2. CONEXIÓN CON EL PHP (carpeta "servidor")
   ===================================================================== */

async function llamarServidor(archivo, datos) {
    const opciones = { credentials: 'same-origin', headers: {} };
    if (datos !== undefined) {
        opciones.method = 'POST';
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(datos);
    }

    let respuesta;
    try {
        respuesta = await fetch('servidor/' + archivo, opciones);
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisa tu internet (o Apache, si usas XAMPP).');
    }

    let json;
    try {
        json = await respuesta.json();
    } catch {
        throw new Error('El servidor respondió algo inesperado. Recarga la página e inténtalo de nuevo.');
    }

    if (!respuesta.ok || !json.ok) {
        const error = new Error(json.error || 'Ocurrió un error inesperado.');
        error.status = respuesta.status;
        throw error;
    }
    return json;
}


/* =====================================================================
   3. BARRA CON MENÚ DESPLEGABLE
   ===================================================================== */

function BarraNavegacion({ pagina, dueno, onCerrarSesion }) {
    const [abierto, setAbierto] = useState(false);
    const refDesplegable = useRef(null);

    // Cerrar el desplegable al hacer clic afuera o con Escape
    useEffect(() => {
        if (!abierto) return;
        const clicAfuera = (e) => {
            if (refDesplegable.current && !refDesplegable.current.contains(e.target)) setAbierto(false);
        };
        const tecla = (e) => e.key === 'Escape' && setAbierto(false);
        document.addEventListener('mousedown', clicAfuera);
        document.addEventListener('keydown', tecla);
        return () => {
            document.removeEventListener('mousedown', clicAfuera);
            document.removeEventListener('keydown', tecla);
        };
    }, [abierto]);

    const enlaces = [
        { id: 'inicio', texto: 'Inicio' },
        { id: 'menu', texto: 'Nuestro menú' },
    ];
    if (dueno) enlaces.push({ id: 'agente', texto: 'Agente IA' }); // solo lo ve el dueño

    // La barra se oscurece y gana sombra cuando el usuario baja por la página
    const [bajo, setBajo] = useState(false);
    useEffect(() => {
        const alDeslizar = () => setBajo(window.scrollY > 40);
        alDeslizar();
        window.addEventListener('scroll', alDeslizar, { passive: true });
        return () => window.removeEventListener('scroll', alDeslizar);
    }, []);

    return (
        <nav className={'barra' + (bajo ? ' barra-baja' : '')}>
            <a href="#inicio" className="marca">
                <img src="logo.jpg" alt="" />
                <span>Vacas <b>Steak House</b></span>
            </a>

            <div className="barra-derecha">
            {dueno && (
                <div className="zona-sesion">
                    <span className="saludo">
                        Hola, <strong>{dueno}</strong>
                        <span className="etiqueta-admin">Dueño</span>
                    </span>
                    <button type="button" className="boton-borde boton-chico" onClick={onCerrarSesion}>
                        Cerrar sesión
                    </button>
                </div>
            )}

            <div className="desplegable" ref={refDesplegable}>
                <button
                    type="button"
                    className="btn-desplegable"
                    aria-expanded={abierto}
                    onClick={() => setAbierto(!abierto)}
                >
                    <span className="icono-hamburguesa">☰</span>
                    Menú
                    <span className={'flecha' + (abierto ? ' girada' : '')}>▾</span>
                </button>

                {abierto && (
                    <ul className="lista-desplegable">
                        {enlaces.map((e) => (
                            <li key={e.id}>
                                <a
                                    href={'#' + e.id}
                                    className={pagina === e.id ? 'activo' : ''}
                                    onClick={() => setAbierto(false)}
                                >
                                    {e.texto}
                                    {e.id === 'agente' && <span className="etiqueta-admin">Dueño</span>}
                                </a>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            </div>
        </nav>
    );
}


/* =====================================================================
   4. PÁGINA DE INICIO
   ===================================================================== */

/** Hace que su contenido aparezca suavemente cuando llega a la pantalla al deslizar. */
function Revelar({ children, className = '', retraso = 0 }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el || !('IntersectionObserver' in window)) { setVisible(true); return; }
        const observador = new IntersectionObserver(([entrada]) => {
            if (entrada.isIntersecting) { setVisible(true); observador.disconnect(); }
        }, { threshold: 0.05 });
        observador.observe(el);
        return () => observador.disconnect();
    }, []);

    return (
        <div ref={ref} className={'revelar ' + (visible ? 'visible ' : '') + className}
            style={{ transitionDelay: retraso + 'ms' }}>
            {children}
        </div>
    );
}

/** Título de cada bloque: texto pequeño arriba + título grande */
function Encabezado({ ante, titulo, texto }) {
    return (
        <Revelar className="encabezado-bloque">
            {ante && <p className="antetitulo">{ante}</p>}
            <h2 className="titulo-seccion">{titulo}</h2>
            {texto && <p className="subtitulo">{texto}</p>}
        </Revelar>
    );
}

function Redes() {
    return (
        <div className="redes">
            {REDES_SOCIALES.map((red, i) => (
                <Revelar key={red.nombre} retraso={i * 100}>
                    {red.url ? (
                        <a className="red" href={red.url} {...otraPestana(red.url)}>
                            <span className="red-icono">{red.icono}</span>
                            {red.nombre}
                            {red.numero && <small className="red-numero">{red.numero}</small>}
                        </a>
                    ) : (
                        <div className="red red-pendiente">
                            <span className="red-icono">{red.icono}</span>
                            {red.nombre}
                            <small>Próximamente</small>
                        </div>
                    )}
                </Revelar>
            ))}
        </div>
    );
}

/** Video que se reproduce en silencio al llegar a él y se pausa al salir de la pantalla. */
function VideoInicio() {
    const ref = useRef(null);
    const [sinVideo, setSinVideo] = useState(false);

    useEffect(() => {
        const video = ref.current;
        if (!video) return;
        video.muted = true; // los navegadores solo dejan empezar solo si está en silencio
        const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (menosMovimiento || !('IntersectionObserver' in window)) return;
        const observador = new IntersectionObserver(([entrada]) => {
            if (entrada.isIntersecting) video.play().catch(() => { /* queda el botón de reproducir */ });
            else video.pause();
        }, { threshold: 0.4 });
        observador.observe(video);
        return () => observador.disconnect();
    }, []);

    if (VIDEO_YOUTUBE) {
        return (
            <iframe className="video-inicio" title="Video de Vacas Steak House" loading="lazy" allowFullScreen
                src={'https://www.youtube-nocookie.com/embed/' + VIDEO_YOUTUBE} />
        );
    }
    if (sinVideo) return null; // si el video no carga, no se deja un recuadro negro

    return (
        <video ref={ref} onError={() => setSinVideo(true)} className="video-inicio" src={encodeURI(VIDEO_INICIO)} controls loop playsInline
            preload="metadata" aria-label="Video de Vacas Steak House" />
    );
}

/** Tarjeta con foto. Si la foto todavía no existe, se muestra el logo. */
function Razon({ razon }) {
    const [sinFoto, setSinFoto] = useState(false);
    return (
        <article className="razon">
            <img src={sinFoto ? 'logo.jpg' : encodeURI(razon.foto)} alt={razon.titulo} loading="lazy"
                onError={() => setSinFoto(true)} />
            <div className="razon-texto">
                <h3>{razon.titulo}</h3>
                <p>{razon.texto}</p>
                {razon.invitacion && (
                    <a className="razon-invitacion" href={DOMICILIOS ? DOMICILIOS.url : '#inicio'}>
                        {razon.invitacion}
                    </a>
                )}
            </div>
        </article>
    );
}

function Inicio() {
    const bajarAEsencia = () => document.getElementById('esencia').scrollIntoView({ behavior: 'smooth' });

    return (
        <>
            {/* ---------- Portada (pantalla completa) ---------- */}
            <section className="portada">
                <div className="brasas" aria-hidden="true">
                    {Array.from({ length: 22 }, (_, i) => <span key={i} style={{ '--i': i }} />)}
                </div>

                <div className="portada-contenido">
                    <img className="portada-logo" src="logo.jpg" alt="Logo Vacas Steak House" />
                    <p className="antetitulo">Parrilla argentina · Bogotá</p>
                    <h1 className="portada-titulo">Vacas <span>Steak House</span></h1>
                    <p className="portada-eslogan">{ESLOGAN}</p>
                    <div className="grupo-botones">
                        <a className="boton boton-fuego" href="#menu">Ver nuestro menú</a>
                        <a className="boton-borde" href={URL_MAPS} target="_blank" rel="noopener noreferrer">📍 Cómo llegar</a>
                    </div>
                </div>

                <button type="button" className="portada-bajar" onClick={bajarAEsencia} aria-label="Bajar">
                    <span>Desliza</span>
                    <span className="flecha-bajar">⌄</span>
                </button>
            </section>

            {/* ---------- Franja dorada que se mueve ---------- */}
            <div className="franja" aria-hidden="true">
                <div className="franja-pista">
                    {[...FRANJA, ...FRANJA, ...FRANJA, ...FRANJA].map((t, i) => (
                        <span key={i}>{t} <b>✦</b></span>
                    ))}
                </div>
            </div>

            {/* ---------- Objetivo, misión y visión ---------- */}
            <section className="bloque" id="esencia">
                <Encabezado ante="Quiénes somos" titulo="Nuestra esencia" />

                <Revelar className="cita">
                    <span className="cita-comillas">“</span>
                    <p>{OBJETIVO}</p>
                    <small>Nuestro objetivo</small>
                </Revelar>

                <div className="rejilla rejilla-2">
                    <Revelar className="tarjeta">
                        <div className="tarjeta-icono">🎯</div>
                        <h3>Misión</h3>
                        <p>{MISION}</p>
                    </Revelar>
                    <Revelar className="tarjeta" retraso={150}>
                        <div className="tarjeta-icono">🌟</div>
                        <h3>Visión</h3>
                        <p>{VISION}</p>
                    </Revelar>
                </div>
            </section>

            {/* ---------- Platos estrella ---------- */}
            <section className="bloque bloque-brasa">
                <Encabezado ante="Lo más pedido" titulo="Platos estrella"
                    texto="Una probada de lo que te espera en nuestra parrilla." />

                <div className="rejilla rejilla-3">
                    {PLATOS_ESTRELLA.map((p, i) => (
                        <Revelar key={p.nombre} className="plato-estrella" retraso={(i % 3) * 120}>
                            <span className="plato-estrella-icono">{p.icono}</span>
                            <h3>{p.nombre}</h3>
                            <p>{p.detalle}</p>
                        </Revelar>
                    ))}
                </div>

                <div className="centrar">
                    <a className="boton boton-fuego" href="#menu">Ver el menú completo →</a>
                </div>
            </section>

            {/* ---------- Por qué elegirnos ---------- */}
            <section className="bloque">
                <Encabezado ante="La experiencia" titulo="¿Por qué elegirnos?" />
                <Revelar className="marco-video"><VideoInicio /></Revelar>
                <div className="razones">
                    {RAZONES.map((r, i) => (
                        <Revelar key={r.titulo} retraso={i * 120}><Razon razon={r} /></Revelar>
                    ))}
                </div>
            </section>

            {/* ---------- Ubicación con mapa ---------- */}
            <section className="bloque bloque-oscuro">
                <Encabezado ante="Visítanos" titulo="Dónde estamos" />
                <Revelar className="ubicacion">
                    <div className="mapa">
                        <iframe title="Mapa de Vacas Steak House" src={MAPA_INCRUSTADO}
                            loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                    </div>
                    <div className="ubicacion-texto">
                        <h3>Te esperamos</h3>
                        <p>Vacas Steak House, parrilla argentina en Bogotá, Colombia.</p>
                        <p>Ven con tu familia y amigos a disfrutar de la mejor comida a la brasa.</p>
                        <a className="boton boton-fuego" href={URL_MAPS} target="_blank" rel="noopener noreferrer">
                            Abrir en Google Maps
                        </a>
                    </div>
                </Revelar>
            </section>

            {/* ---------- Redes sociales ---------- */}
            <section className="bloque">
                <Encabezado ante="Síguenos" titulo="Redes sociales"
                    texto="Entérate de nuestras promociones y novedades." />
                <Redes />
            </section>

            {/* ---------- Llamado final ---------- */}
            <section className="llamado">
                <Revelar>
                    <h2>¿Se te antojó?</h2>
                    <p>Ven a vivir la auténtica parrilla argentina en Bogotá.</p>
                    <div className="grupo-botones">
                        <a className="boton boton-oscuro" href="#menu">Ver el menú</a>
                        <a className="boton-borde boton-borde-oscuro" href={URL_MAPS} target="_blank" rel="noopener noreferrer">📍 Cómo llegar</a>
                    </div>
                </Revelar>
            </section>
        </>
    );
}


/* =====================================================================
   5. PÁGINA DEL MENÚ
   ===================================================================== */

/** Un plato: su título, la descripción y la foto debajo. */
function Plato({ plato }) {
    const [sinFoto, setSinFoto] = useState(false);
    return (
        <Revelar className="plato">
            <h3>{plato.nombre}</h3>
            {plato.descripcion && <p>{plato.descripcion}</p>}
            {plato.precio && <span className="precio">{plato.precio}</span>}
            {!sinFoto && (
                <img src={encodeURI(plato.foto)} alt={plato.nombre} width="420" height="420"
                    loading="lazy" onError={() => setSinFoto(true)} />
            )}
        </Revelar>
    );
}

function Menu() {
    return (
        <>
            <section className="cabecera-pagina">
                <div className="brasas" aria-hidden="true">
                    {Array.from({ length: 12 }, (_, i) => <span key={i} style={{ '--i': i * 2 }} />)}
                </div>
                <p className="antetitulo">La carta</p>
                <h1 className="titulo-seccion">Nuestro menú</h1>
                <p className="subtitulo">Platos preparados con dedicación para que disfrutes y compartas.</p>
            </section>

            {MENU.map((c, i) => (
                <section key={c.categoria} className={'seccion-menu' + (i % 2 ? ' seccion-menu-brasa' : '')}>
                    <div className={c.lista ? 'titulo-brochazo' : undefined}>
                        <Encabezado titulo={c.categoria} />
                    </div>
                    {c.platos && c.platos.map((p) => <Plato key={p.nombre} plato={p} />)}
                    {c.lista && (
                        <Revelar>
                            <ul className="lista-bebidas">{c.lista.map((b) => <li key={b}>{b}</li>)}</ul>
                        </Revelar>
                    )}
                </section>
            ))}

            <section className="llamado">
                <Revelar>
                    <h2>Te esperamos en la parrilla</h2>
                    <p>Ven a probar nuestros platos en Bogotá.</p>
                    <div className="grupo-botones">
                        <a className="boton boton-oscuro" href={URL_MAPS} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
                        <a className="boton-borde boton-borde-oscuro" href="#inicio">Volver al inicio</a>
                    </div>
                </Revelar>
            </section>
        </>
    );
}


/* =====================================================================
   6. VENTANA DE INICIO DE SESIÓN (solo el dueño)
   ===================================================================== */

function VentanaLogin({ onCerrar, onExito }) {
    const [correo, setCorreo] = useState('');
    const [clave, setClave] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const refCorreo = useRef(null);
    const refCerrar = useRef(onCerrar);
    refCerrar.current = onCerrar;

    useEffect(() => {
        refCorreo.current && refCorreo.current.focus();
        const tecla = (e) => e.key === 'Escape' && refCerrar.current();
        document.addEventListener('keydown', tecla);
        return () => document.removeEventListener('keydown', tecla);
    }, []);

    async function entrar(e) {
        e.preventDefault();
        setError('');
        setEnviando(true);
        try {
            const { nombre } = await llamarServidor('login.php', { correo, clave });
            onExito(nombre);
        } catch (err) {
            setError(err.message);
        } finally {
            setEnviando(false);
        }
    }

    return (
        <div className="fondo-ventana" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className="ventana" role="dialog" aria-modal="true" aria-labelledby="titulo-login">
                <button type="button" className="cerrar-ventana" onClick={onCerrar} aria-label="Cerrar">×</button>

                <h2 id="titulo-login">ACCESO DEL DUEÑO</h2>

                <form onSubmit={entrar} className="formulario">
                    <label>
                        Correo
                        <input ref={refCorreo} type="email" value={correo} onChange={(e) => setCorreo(e.target.value)}
                            placeholder="correo@gmail.com" autoComplete="email" required />
                    </label>
                    <label>
                        Contraseña
                        <input type="password" value={clave} onChange={(e) => setClave(e.target.value)}
                            autoComplete="current-password" required />
                    </label>

                    {error && <p className="mensaje-error" role="alert">{error}</p>}

                    <button type="submit" className="boton boton-ancho" disabled={enviando}>
                        {enviando ? 'Un momento…' : 'Entrar'}
                    </button>
                </form>
            </div>
        </div>
    );
}


/* =====================================================================
   7. AGENTE IA (solo el dueño) — genera prompts para IAs de video
   ===================================================================== */

const BIENVENIDA =
    '¡Hola! Soy tu Director Creativo. Cuéntame qué video quieres para Vacas Steak House ' +
    'y te doy el prompt para Google Flow: qué hace tu muñeco y qué dice el locutor. ' +
    'Luego puedes pedirme ajustes como "hazlo vertical", "cambia la frase" o "siguiente escena".';

const SUGERENCIAS = [
    'El muñeco prepara un asado de tira y lo sirve',
    'Reel vertical: el muñeco recibe a una familia',
    'Comercial de varias escenas para la página',
    'El muñeco prueba una empanada recién hecha',
];

// Página de Google Flow donde se crean los videos
const URL_FLOW = 'https://flow.google.com/';

/** Arma el texto completo que se pega en Flow: escena + frase del locutor + lo que se debe evitar. */
function promptCompleto(r) {
    const partes = [r.prompt_video];
    if (r.frase_locutor) {
        partes.push('Voz en off de un locutor, en español latino, alegre y cercana, dice: "' + r.frase_locutor +
            '" ' + (r.sin_muneco ? '' : 'El muñeco no habla. ') + 'Sin subtítulos ni texto en pantalla.');
    }
    if (r.prompt_negativo) partes.push('Evitar: ' + r.prompt_negativo);
    return partes.join('\n\n');
}

/** Copia al instante (funciona también fuera de localhost). Devuelve true si se pudo copiar. */
function copiarAlInstante(texto) {
    const area = document.createElement('textarea');
    area.value = texto;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copiado = false;
    try { copiado = document.execCommand('copy'); } catch { /* se informa abajo con false */ }
    area.remove();
    return copiado;
}

function BotonCopiar({ texto }) {
    const [copiado, setCopiado] = useState(false);

    async function copiar() {
        try {
            await navigator.clipboard.writeText(texto);
        } catch {
            if (!copiarAlInstante(texto)) return;
        }
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1500);
    }

    return (
        <button type="button" className="av-btn-copiar" onClick={copiar}>
            {copiado ? '¡Copiado!' : 'Copiar'}
        </button>
    );
}

function Apartado({ titulo, copiar, children }) {
    return (
        <>
            <div className="av-etiqueta">
                <span>{titulo}</span>
                {copiar && <BotonCopiar texto={copiar} />}
            </div>
            {children}
        </>
    );
}

/** Copia el prompt y abre Google Flow en otra pestaña; el dueño solo tiene que pegarlo y generar. */
function CrearEnFlow({ r }) {
    const [estado, setEstado] = useState(''); // '', 'copiado' o 'error'

    return (
        <div className="av-flow">
            <div className="av-flow-cabeza">
                <strong>🎬 Crear el video en Google Flow</strong>
            </div>

            <a className="av-btn-flow" href={URL_FLOW} target="_blank" rel="noopener noreferrer"
                onClick={() => setEstado(copiarAlInstante(promptCompleto(r)) ? 'copiado' : 'error')}>
                Copiar prompt y abrir Google Flow ↗
            </a>

            <p className="av-flow-estado" role="status">
                {estado === 'copiado' && '✅ Prompt copiado. Pégalo en Google Flow con Ctrl + V.'}
                {estado === 'error' && '⚠️ No se pudo copiar. Usa el botón "Copiar" del prompt.'}
            </p>

            <ol className="av-flow-pasos">
                <li>Entra a Google Flow con tu cuenta y abre tu proyecto.</li>
                <li>Agrega la imagen de <b>tu muñeco</b>. Usa siempre la misma.</li>
                <li>
                    Elige el formato{r.relacion_aspecto && <> <b>{r.relacion_aspecto}</b></>}
                    {r.duracion_segundos > 0 && <> y, si puedes, una duración de <b>{r.duracion_segundos} s</b></>}.
                </li>
                <li>Pega el prompt (<b>Ctrl + V</b>) y genera el video.</li>
            </ol>
        </div>
    );
}

/** Diagrama con lo que pensó e hizo la IA, paso a paso. */
function PasosAgente({ pasos }) {
    if (!Array.isArray(pasos) || pasos.length === 0) return null;
    return (
        <details className="av-pasos">
            <summary>🧠 Ver cómo pensó el agente ({pasos.length} pasos)</summary>
            <ol>{pasos.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </details>
    );
}

function TarjetaPrompt({ r }) {
    if (!r.prompt_video) {
        return (
            <div className="av-burbuja av-agente-msg">
                {r.mensaje || 'No pude generar un prompt. Intenta describir el video de otra forma.'}
                <PasosAgente pasos={r.pasos} />
            </div>
        );
    }

    return (
        <article className="av-tarjeta">
            <h3>🎥 {r.titulo || 'Prompt de video'}</h3>
            {r.mensaje && <p className="av-nota">{r.mensaje}</p>}
            <PasosAgente pasos={r.pasos} />

            <div className="av-chips">
                {r.duracion_segundos > 0 && <span className="av-chip">⏱ {r.duracion_segundos} s</span>}
                {r.relacion_aspecto && <span className="av-chip">📐 {r.relacion_aspecto}</span>}
                {r.estilo && <span className="av-chip">🎨 {r.estilo}</span>}
            </div>

            {Array.isArray(r.acciones) && r.acciones.length > 0 && (
                <Apartado titulo={r.sin_muneco ? '🎞️ Qué pasa en el video' : '🕺 Qué hace el muñeco'}>
                    <ol className="av-consejos">
                        {r.acciones.map((a, i) => <li key={i}>{a}</li>)}
                    </ol>
                </Apartado>
            )}

            {r.frase_locutor && (
                <Apartado titulo="🎙️ Qué dice el locutor" copiar={r.frase_locutor}>
                    <p className="av-frase">“{r.frase_locutor}”</p>
                </Apartado>
            )}

            <Apartado titulo="Prompt completo para Google Flow" copiar={promptCompleto(r)}>
                <pre className="av-prompt">{promptCompleto(r)}</pre>
            </Apartado>

            <CrearEnFlow r={r} />

            {Array.isArray(r.consejos) && r.consejos.length > 0 && (
                <Apartado titulo="Consejos" copiar={r.consejos.join('\n')}>
                    <ul className="av-consejos">
                        {r.consejos.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                </Apartado>
            )}
        </article>
    );
}

function AgenteIA({ onSesionVencida }) {
    const [items, setItems] = useState([{ tipo: 'agente', texto: BIENVENIDA }]); // lo que se ve
    const [historial, setHistorial] = useState([]); // lo que se envía para que recuerde la conversación
    const [entrada, setEntrada] = useState('');
    const [cargando, setCargando] = useState(false);
    const refLista = useRef(null);
    const refEntrada = useRef(null);

    useEffect(() => {
        if (refLista.current) refLista.current.scrollTop = refLista.current.scrollHeight;
    }, [items, cargando]);

    async function enviar(texto) {
        texto = texto.trim();
        if (!texto || cargando) return;

        const nuevoHistorial = [...historial, { rol: 'user', texto }];
        setItems((prev) => [...prev, { tipo: 'usuario', texto }]);
        setEntrada('');
        setCargando(true);

        try {
            const datos = await llamarServidor('generar-prompt.php', { mensajes: nuevoHistorial });
            setItems((prev) => [...prev, { tipo: 'tarjeta', resultado: datos.resultado }]);
            setHistorial([...nuevoHistorial, { rol: 'model', texto: JSON.stringify(datos.resultado) }]);
        } catch (err) {
            setItems((prev) => [...prev, { tipo: 'error', texto: '⚠️ ' + err.message }]);
            if (err.status === 403) onSesionVencida();
        } finally {
            setCargando(false);
            setTimeout(() => refEntrada.current && refEntrada.current.focus(), 0);
        }
    }

    function reiniciar() {
        if (cargando) return;
        setHistorial([]);
        setItems([{ tipo: 'agente', texto: BIENVENIDA }]);
    }

    return (
        <section className="av-agente">
            <header className="av-encabezado">
                <div className="av-icono">🎬</div>
                <div>
                    <h2>Director Creativo IA</h2>
                    <p>IA propia de Vacas Steak House: piensa aquí, sin conectarse a otras IA</p>
                </div>
                <button type="button" className="av-btn-nuevo" onClick={reiniciar}>Nuevo</button>
            </header>

            <div className="av-mensajes" ref={refLista}>
                {items.map((item, i) => {
                    if (item.tipo === 'tarjeta') return <TarjetaPrompt key={i} r={item.resultado} />;
                    const clase = { usuario: 'av-usuario', agente: 'av-agente-msg', error: 'av-error' }[item.tipo];
                    return <div key={i} className={'av-burbuja ' + clase}>{item.texto}</div>;
                })}
                {cargando && (
                    <div className="av-burbuja av-agente-msg">
                        <span className="av-cargando"><span /><span /><span /></span>
                    </div>
                )}
            </div>

            {historial.length === 0 && !cargando && (
                <div className="av-sugerencias">
                    {SUGERENCIAS.map((s) => (
                        <button key={s} type="button" className="av-sugerencia" onClick={() => enviar(s)}>{s}</button>
                    ))}
                </div>
            )}

            <form className="av-formulario" onSubmit={(e) => { e.preventDefault(); enviar(entrada); }}>
                <textarea
                    ref={refEntrada}
                    rows={1}
                    maxLength={4000}
                    value={entrada}
                    disabled={cargando}
                    onChange={(e) => setEntrada(e.target.value)}
                    onKeyDown={(e) => {
                        // Enter envía, Shift+Enter hace salto de línea
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(entrada); }
                    }}
                    placeholder="Ej: quiero un video del asado de tira con humo para Instagram…"
                />
                <button type="submit" disabled={cargando || !entrada.trim()}>Enviar</button>
            </form>
        </section>
    );
}


/* =====================================================================
   8. APLICACIÓN PRINCIPAL
   ===================================================================== */

function paginaDesdeUrl() {
    const hash = window.location.hash.replace('#', '');
    return ['inicio', 'menu', 'agente'].includes(hash) ? hash : 'inicio';
}

function App() {
    const [pagina, setPagina] = useState(paginaDesdeUrl);
    const [dueno, setDueno] = useState(null);          // nombre del dueño si inició sesión, o null
    const [revisando, setRevisando] = useState(true);  // mientras se pregunta al PHP
    const [verLogin, setVerLogin] = useState(false);

    // Cambiar de página cuando cambia #inicio, #menu, #agente en la URL
    useEffect(() => {
        const alCambiar = () => {
            setPagina(paginaDesdeUrl());
            window.scrollTo(0, 0);
        };
        window.addEventListener('hashchange', alCambiar);
        return () => window.removeEventListener('hashchange', alCambiar);
    }, []);

    // Al abrir la página, preguntar al PHP si el dueño ya tiene la sesión iniciada
    useEffect(() => { revisarSesion(); }, []);

    async function revisarSesion() {
        try {
            const datos = await llamarServidor('sesion.php');
            setDueno(datos.dueno ? datos.nombre : null);
        } catch {
            setDueno(null);
        } finally {
            setRevisando(false);
        }
    }

    async function cerrarSesion() {
        try { await llamarServidor('logout.php', {}); } catch { /* igual se cierra en pantalla */ }
        setDueno(null);
        window.location.hash = 'inicio';
    }

    function alEntrar(nombre) {
        setDueno(nombre);
        setVerLogin(false);
        window.location.hash = 'agente';
    }

    let contenido;
    if (pagina === 'menu') {
        contenido = <Menu />;
    } else if (pagina === 'agente') {
        if (revisando) contenido = <p className="cargando-texto">Cargando…</p>;
        else if (dueno) contenido = <AgenteIA onSesionVencida={revisarSesion} />;
        else contenido = (
            <div className="seccion aviso">
                <h2>ACCESO RESTRINGIDO</h2>
                <p>El Agente IA es solo para el dueño del restaurante.</p>
                <div className="centrar">
                    <button type="button" className="boton" onClick={() => setVerLogin(true)}>Iniciar sesión</button>
                </div>
            </div>
        );
    } else {
        contenido = <Inicio />;
    }

    // Inicio y Menú ocupan todo el ancho; el Agente IA va centrado en una caja
    const anchoCompleto = pagina === 'inicio' || pagina === 'menu';

    return (
        <>
            <BarraNavegacion pagina={pagina} dueno={dueno} onCerrarSesion={cerrarSesion} />

            <main className={anchoCompleto ? 'contenido-ancho' : 'contenedor'}>{contenido}</main>

            <footer className="pie">
                <div className="pie-columnas">
                    <div className="pie-marca">
                        <img src="logo.jpg" alt="Logo Vacas Steak House" />
                        <p>Parrilla argentina en Bogotá. Carnes y cortes a la brasa para compartir.</p>
                    </div>
                    <div>
                        <h4>Navegación</h4>
                        <a href="#inicio">Inicio</a>
                        <a href="#menu">Nuestro menú</a>
                        <a href={URL_MAPS} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
                    </div>
                    <div>
                        <h4>Síguenos</h4>
                        {REDES_SOCIALES.map((red) => red.url
                            ? <a key={red.nombre} href={red.url} {...otraPestana(red.url)}>{red.icono} {red.nombre}{red.numero && ': ' + red.numero}</a>
                            : <span key={red.nombre} className="pie-pendiente">{red.icono} {red.nombre}</span>)}
                    </div>
                </div>

                <div className="pie-final">
                    © {new Date().getFullYear()} Vacas Steak House · Parrilla Argentina
                    {!dueno && !revisando && (
                        <button type="button" className="acceso-dueno" onClick={() => setVerLogin(true)}>
                            🔒 Acceso del dueño
                        </button>
                    )}
                </div>
            </footer>

            <BotonSubir />

            {verLogin && <VentanaLogin onCerrar={() => setVerLogin(false)} onExito={alEntrar} />}
        </>
    );
}

/** Botón flotante para volver arriba; aparece cuando el usuario ha bajado bastante. */
function BotonSubir() {
    const [mostrar, setMostrar] = useState(false);
    useEffect(() => {
        const alDeslizar = () => setMostrar(window.scrollY > 600);
        window.addEventListener('scroll', alDeslizar, { passive: true });
        return () => window.removeEventListener('scroll', alDeslizar);
    }, []);

    return (
        <button type="button" className={'boton-subir' + (mostrar ? ' mostrar' : '')}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Volver arriba">
            ↑
        </button>
    );
}

ReactDOM.createRoot(document.getElementById('raiz')).render(<App />);
