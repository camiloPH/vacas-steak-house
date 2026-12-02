/* =====================================================================
   VACAS STEAK HOUSE — CÓDIGO COMPARTIDO POR TODAS LAS PÁGINAS
   Cada página (.html) carga este archivo y después el suyo propio:
     index.html  → js/inicio.jsx      menu.html   → js/menu.jsx
     panel.html  → js/panel.jsx       agente.html → js/agente.jsx
   Aquí está lo que se repite en todas: datos de la base de datos, conexión
   con el PHP, barra de arriba, pie de página, ventana de inicio de sesión
   y la PLANTILLA que arma cada página.
   ===================================================================== */

const { useState, useEffect, useRef, useContext, createContext } = React;


/* =====================================================================
   1. DATOS DE LA BASE DE DATOS
   La Plantilla (sección 6) pide todo a servidor/contenido.php y lo comparte con todas las
   partes de la página por medio de este "contexto".
   ===================================================================== */

const Contenido = createContext(null);
const useContenido = () => useContext(Contenido);

/** 3209921830 → "320 992 1830" */
function formatoTelefono(telefono) {
    return (telefono || '').replace(/^(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3');
}

/** 45000 → "$45.000" (vacío si no tiene precio) */
function formatoPrecio(precio) {
    return precio === null || precio === undefined || precio === '' ? '' : '$' + Number(precio).toLocaleString('es-CO');
}

/** Texto con varias líneas → lista de líneas sin las vacías */
function lineas(texto) {
    return (texto || '').split('\n').map((l) => l.trim()).filter(Boolean);
}

/** Enlace de domicilios: llamada ("tel:") o chat de WhatsApp, según lo que elija el dueño. 57 = Colombia */
function enlaceDomicilios(ajustes) {
    if (!ajustes.telefono) return '';
    return ajustes.domicilios_modo === 'whatsapp'
        ? 'https://wa.me/57' + ajustes.telefono
        : 'tel:+57' + ajustes.telefono;
}

/** Redes que se muestran: solo las que tienen enlace en la base de datos */
function redesSociales(ajustes) {
    const redes = [];
    if (ajustes.instagram) redes.push({ nombre: 'Instagram', icono: '📷', url: ajustes.instagram });
    if (ajustes.facebook) redes.push({ nombre: 'Facebook', icono: '👍', url: ajustes.facebook });
    if (ajustes.tiktok) redes.push({ nombre: 'TikTok', icono: '🎵', url: ajustes.tiktok });
    if (ajustes.telefono) {
        const whatsapp = ajustes.domicilios_modo === 'whatsapp';
        redes.push({
            nombre: whatsapp ? 'WhatsApp' : 'Domicilios',
            icono: whatsapp ? '💬' : '📞',
            url: enlaceDomicilios(ajustes),
            numero: formatoTelefono(ajustes.telefono),
        });
    }
    return redes;
}

// Los enlaces de internet se abren en otra pestaña; el teléfono no
const otraPestana = (url) => (url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {});


/* =====================================================================
   2. CONEXIÓN CON EL PHP (carpeta "servidor")
   ===================================================================== */

async function llamarServidor(archivo, datos) {
    const opciones = { credentials: 'same-origin', headers: {} };
    if (datos instanceof FormData) {          // subir una foto
        opciones.method = 'POST';
        opciones.body = datos;
    } else if (datos !== undefined) {         // enviar datos en JSON
        opciones.method = 'POST';
        opciones.headers['Content-Type'] = 'application/json';
        opciones.body = JSON.stringify(datos);
    }

    let respuesta;
    try {
        respuesta = await fetch('servidor/' + archivo, opciones);
    } catch {
        throw new Error('No se pudo conectar con el servidor. Revisa tu internet.');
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

// Las páginas del sitio. Para agregar una nueva: crea su .html y su js/, y ponla aquí.
const PAGINAS = [
    { id: 'inicio', texto: 'Inicio', archivo: 'index.html' },
    { id: 'menu', texto: 'Nuestro menú', archivo: 'menu.html' },
    { id: 'panel', texto: 'Panel del dueño', archivo: 'panel.html', soloDueno: true },
    { id: 'agente', texto: 'Agente IA', archivo: 'agente.html', soloDueno: true },
];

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

    // Cada enlace abre OTRA página (otro archivo .html)
    const enlaces = PAGINAS.filter((p) => !p.soloDueno || dueno);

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
            <a href="index.html" className="marca">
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
                                    href={e.archivo}
                                    className={pagina === e.id ? 'activo' : ''}
                                    aria-current={pagina === e.id ? 'page' : undefined}
                                >
                                    {e.texto}
                                    {e.soloDueno && <span className="etiqueta-admin">Dueño</span>}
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
   4. PIEZAS QUE USAN VARIAS PÁGINAS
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


/* =====================================================================
   5. VENTANA DE INICIO DE SESIÓN (solo el dueño)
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
   6. PLANTILLA DE CADA PÁGINA
   Todas las páginas tienen lo mismo alrededor: barra arriba, pie abajo,
   ventana de inicio de sesión y botón para subir. La Plantilla pone eso,
   trae el contenido de la base de datos y revisa si el dueño entró.
   En el medio dibuja lo propio de cada página (lo que va en "children").
     pagina     = cuál página es ('inicio', 'menu', 'panel' o 'agente')
     soloDueno  = si es solo para el dueño (panel y agente)
   ===================================================================== */

function Plantilla({ pagina, soloDueno = false, children }) {
    const [contenido, setContenido] = useState(null);  // lo que viene de la base de datos
    const [errorCarga, setErrorCarga] = useState('');
    const [dueno, setDueno] = useState(null);          // nombre del dueño si inició sesión, o null
    const [revisando, setRevisando] = useState(true);  // mientras se pregunta al PHP
    const [verLogin, setVerLogin] = useState(false);

    // Al abrir la página: traer el contenido de la base de datos y revisar si el dueño ya entró
    useEffect(() => { recargarContenido(); revisarSesion(); }, []);

    async function recargarContenido() {
        try {
            setContenido(await llamarServidor('contenido.php'));
            setErrorCarga('');
        } catch (err) {
            setErrorCarga(err.message);
        }
    }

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
        window.location.href = 'index.html';
    }

    function alEntrar(nombre) {
        setDueno(nombre);
        setVerLogin(false);
        if (!soloDueno) window.location.href = 'panel.html'; // al entrar, el dueño va a su panel
    }

    if (!contenido) {
        return (
            <div className="cargando-pagina">
                {errorCarga ? (
                    <>
                        <p>{errorCarga}</p>
                        <button type="button" className="boton boton-chico" onClick={recargarContenido}>Intentar de nuevo</button>
                    </>
                ) : <p>Cargando…</p>}
            </div>
        );
    }

    const { ajustes } = contenido;
    const horario = lineas(ajustes.horario);

    // Lo del medio: la página, o "acceso restringido" si es del dueño y no ha entrado
    let principal;
    if (soloDueno && revisando) {
        principal = <p className="cargando-texto">Cargando…</p>;
    } else if (soloDueno && !dueno) {
        principal = (
            <div className="seccion aviso">
                <h2>ACCESO RESTRINGIDO</h2>
                <p>Esta página es solo para el dueño del restaurante.</p>
                <div className="centrar">
                    <button type="button" className="boton" onClick={() => setVerLogin(true)}>Iniciar sesión</button>
                </div>
            </div>
        );
    } else {
        principal = children({ dueno, setDueno, revisarSesion, recargarContenido });
    }

    return (
        <Contenido.Provider value={contenido}>
            <BarraNavegacion pagina={pagina} dueno={dueno} onCerrarSesion={cerrarSesion} />

            {/* Inicio y Menú ocupan todo el ancho; el Panel y el Agente IA van centrados */}
            <main className={soloDueno ? 'contenedor' : 'contenido-ancho'}>{principal}</main>

            <footer className="pie">
                <div className="pie-columnas">
                    <div className="pie-marca">
                        <img src="logo.jpg" alt="Logo Vacas Steak House" />
                        <p>Parrilla argentina en Bogotá. Carnes y cortes a la brasa para compartir.</p>
                    </div>
                    <div>
                        <h4>Navegación</h4>
                        <a href="index.html">Inicio</a>
                        <a href="menu.html">Nuestro menú</a>
                        <a href={ajustes.url_maps} target="_blank" rel="noopener noreferrer">Cómo llegar</a>
                    </div>
                    {horario.length > 0 && (
                        <div>
                            <h4>Horario</h4>
                            {horario.map((l) => <span key={l} className="pie-linea">{l}</span>)}
                        </div>
                    )}
                    <div>
                        <h4>Síguenos</h4>
                        {redesSociales(ajustes).map((red) => (
                            <a key={red.nombre} href={red.url} {...otraPestana(red.url)}>
                                {red.icono} {red.nombre}{red.numero && ': ' + red.numero}
                            </a>
                        ))}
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
        </Contenido.Provider>
    );
}

/** Dibuja la página dentro de <div id="raiz"> del .html */
function montarPagina(elemento) {
    ReactDOM.createRoot(document.getElementById('raiz')).render(elemento);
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
