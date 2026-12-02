/* =====================================================================
   PÁGINA DE INICIO (index.html)
   Portada, nuestra esencia, platos estrella, ¿por qué elegirnos?, mapa y redes.
   Usa lo compartido de js/comun.jsx.
   ===================================================================== */

function Redes() {
    const { ajustes } = useContenido();
    return (
        <div className="redes">
            {redesSociales(ajustes).map((red, i) => (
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
    const { ajustes } = useContenido();
    const VIDEO_INICIO = ajustes.video_archivo;
    const VIDEO_YOUTUBE = ajustes.video_youtube;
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
    if (sinVideo || !VIDEO_INICIO) return null; // si el video no carga, no se deja un recuadro negro

    return (
        <video ref={ref} onError={() => setSinVideo(true)} className="video-inicio" src={encodeURI(VIDEO_INICIO)} controls loop playsInline
            preload="metadata" aria-label="Video de Vacas Steak House" />
    );
}

/** Tarjeta con foto. Si la foto todavía no existe, se muestra el logo. */
function Razon({ razon }) {
    const { ajustes } = useContenido();
    const [sinFoto, setSinFoto] = useState(false);
    useEffect(() => setSinFoto(false), [razon.foto]); // si el dueño cambia la foto, se vuelve a intentar
    return (
        <article className="razon">
            <img src={sinFoto || !razon.foto ? 'logo.jpg' : encodeURI(razon.foto)} alt={razon.titulo} loading="lazy"
                onError={() => setSinFoto(true)} />
            <div className="razon-texto">
                <h3>{razon.titulo}</h3>
                <p>{razon.texto}</p>
                {razon.invitacion && (
                    <a className="razon-invitacion" href={enlaceDomicilios(ajustes) || '#inicio'}
                        {...otraPestana(enlaceDomicilios(ajustes) || '#')}>
                        {razon.invitacion}
                    </a>
                )}
            </div>
        </article>
    );
}

function Inicio() {
    const { ajustes, estrella, razones } = useContenido();
    const URL_MAPS = ajustes.url_maps;
    const FRANJA = lineas(ajustes.franja);
    const horario = lineas(ajustes.horario);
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
                    <p className="portada-eslogan">{ajustes.eslogan}</p>
                    <div className="grupo-botones">
                        <a className="boton boton-fuego" href="menu.html">Ver nuestro menú</a>
                        <a className="boton-borde" href={URL_MAPS} target="_blank" rel="noopener noreferrer">📍 Cómo llegar</a>
                    </div>
                </div>

                <button type="button" className="portada-bajar" onClick={bajarAEsencia} aria-label="Bajar">
                    <span>Desliza</span>
                    <span className="flecha-bajar">⌄</span>
                </button>
            </section>

            {/* ---------- Franja dorada que se mueve ---------- */}
            {FRANJA.length > 0 && <div className="franja" aria-hidden="true">
                <div className="franja-pista">
                    {[...FRANJA, ...FRANJA, ...FRANJA, ...FRANJA].map((t, i) => (
                        <span key={i}>{t} <b>✦</b></span>
                    ))}
                </div>
            </div>}

            {/* ---------- Objetivo, misión y visión ---------- */}
            <section className="bloque" id="esencia">
                <Encabezado ante="Quiénes somos" titulo="Nuestra esencia" />

                <Revelar className="cita">
                    <span className="cita-comillas">“</span>
                    <p>{ajustes.objetivo}</p>
                    <small>Nuestro objetivo</small>
                </Revelar>

                <div className="rejilla rejilla-2">
                    <Revelar className="tarjeta">
                        <div className="tarjeta-icono">🎯</div>
                        <h3>Misión</h3>
                        <p>{ajustes.mision}</p>
                    </Revelar>
                    <Revelar className="tarjeta" retraso={150}>
                        <div className="tarjeta-icono">🌟</div>
                        <h3>Visión</h3>
                        <p>{ajustes.vision}</p>
                    </Revelar>
                </div>
            </section>

            {/* ---------- Platos estrella ---------- */}
            <section className="bloque bloque-brasa">
                <Encabezado ante="Lo más pedido" titulo="Platos estrella"
                    texto="Una probada de lo que te espera en nuestra parrilla." />

                <div className="rejilla rejilla-3">
                    {estrella.map((p, i) => (
                        <Revelar key={p.id} className="plato-estrella" retraso={(i % 3) * 120}>
                            <span className="plato-estrella-icono">{p.icono}</span>
                            <h3>{p.nombre}</h3>
                            <p>{p.detalle}</p>
                        </Revelar>
                    ))}
                </div>

                <div className="centrar">
                    <a className="boton boton-fuego" href="menu.html">Ver el menú completo →</a>
                </div>
            </section>

            {/* ---------- Por qué elegirnos ---------- */}
            <section className="bloque">
                <Encabezado ante="La experiencia" titulo="¿Por qué elegirnos?" />
                {ajustes.video_mostrar === '1' && <Revelar className="marco-video"><VideoInicio /></Revelar>}
                <div className="razones">
                    {razones.map((r, i) => (
                        <Revelar key={r.id} retraso={i * 120}><Razon razon={r} /></Revelar>
                    ))}
                </div>
            </section>

            {/* ---------- Ubicación con mapa ---------- */}
            <section className="bloque bloque-oscuro">
                <Encabezado ante="Visítanos" titulo="Dónde estamos" />
                <Revelar className="ubicacion">
                    <div className="mapa">
                        <iframe title="Mapa de Vacas Steak House" src={ajustes.mapa_incrustado}
                            loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                    </div>
                    <div className="ubicacion-texto">
                        <h3>Te esperamos</h3>
                        <p>📍 {ajustes.direccion || 'Bogotá, Colombia'}</p>
                        {horario.length > 0 && (
                            <div className="horario">
                                <h4>🕒 Horario</h4>
                                {horario.map((l) => <p key={l}>{l}</p>)}
                            </div>
                        )}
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
                        <a className="boton boton-oscuro" href="menu.html">Ver el menú</a>
                        <a className="boton-borde boton-borde-oscuro" href={URL_MAPS} target="_blank" rel="noopener noreferrer">📍 Cómo llegar</a>
                    </div>
                </Revelar>
            </section>
        </>
    );
}



montarPagina(<Plantilla pagina="inicio">{() => <Inicio />}</Plantilla>);
