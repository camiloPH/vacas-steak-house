/* =====================================================================
   PÁGINA DEL AGENTE IA (agente.html) — solo el dueño
   Chat que le pide a servidor/generar-prompt.php un prompt de video para Google Flow.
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



montarPagina(
    <Plantilla pagina="agente" soloDueno>
        {({ revisarSesion }) => <AgenteIA onSesionVencida={revisarSesion} />}
    </Plantilla>
);
