/* =====================================================================
   PANEL DEL DUEÑO (panel.html) — administrador
   Aquí el dueño cambia con clics lo que se ve en la página. Cada cambio se
   envía a un PHP de servidor/admin, que lo guarda en la base de datos.
   ===================================================================== */


// Qué se puede llenar en cada formulario del panel
//   tipo: texto | area (varias líneas) | numero | foto | si_no | opciones
const CAMPOS = {
    categorias: [
        { campo: 'nombre', etiqueta: 'Nombre de la categoría', tipo: 'texto', max: 60 },
        { campo: 'tipo', etiqueta: 'Cómo se muestra', tipo: 'opciones',
            opciones: [['fotos', 'Cada plato con su foto'], ['lista', 'Solo una lista de nombres (como Bebidas)']] },
        { campo: 'visible', etiqueta: 'Mostrar en la página', tipo: 'si_no' },
    ],
    platos: [
        { campo: 'nombre', etiqueta: 'Nombre del plato', tipo: 'texto', max: 80 },
        { campo: 'categoria_id', etiqueta: 'Categoría', tipo: 'opciones', opciones: [] }, // se llena con las categorías
        { campo: 'descripcion', etiqueta: 'Descripción', tipo: 'area', max: 255 },
        { campo: 'precio', etiqueta: 'Precio en pesos, sin puntos (vacío = no se muestra)', tipo: 'numero' },
        { campo: 'foto', etiqueta: 'Foto', tipo: 'foto', soloConFotos: true },
        { campo: 'agotado', etiqueta: 'Agotado por hoy', tipo: 'si_no' },
        { campo: 'visible', etiqueta: 'Mostrar en la página', tipo: 'si_no' },
    ],
    platos_estrella: [
        { campo: 'nombre', etiqueta: 'Nombre', tipo: 'texto', max: 80 },
        { campo: 'icono', etiqueta: 'Ícono (un emoji, ej. 🍖 🥩 🔥)', tipo: 'texto', max: 16 },
        { campo: 'detalle', etiqueta: 'Frase corta', tipo: 'area', max: 255 },
        { campo: 'visible', etiqueta: 'Mostrar en la página', tipo: 'si_no' },
    ],
    razones: [
        { campo: 'titulo', etiqueta: 'Título', tipo: 'texto', max: 80 },
        { campo: 'texto', etiqueta: 'Texto', tipo: 'area', max: 400 },
        { campo: 'foto', etiqueta: 'Foto', tipo: 'foto' },
        { campo: 'invitacion', etiqueta: 'Frase resaltada que lleva a domicilios (opcional)', tipo: 'texto', max: 160 },
        { campo: 'visible', etiqueta: 'Mostrar en la página', tipo: 'si_no' },
    ],
};

const AJUSTES_INICIO = [
    { campo: 'eslogan', etiqueta: 'Frase grande de la portada', tipo: 'area', max: 200 },
    { campo: 'objetivo', etiqueta: 'Nuestro objetivo', tipo: 'area', max: 600 },
    { campo: 'mision', etiqueta: 'Misión', tipo: 'area', max: 800 },
    { campo: 'vision', etiqueta: 'Visión', tipo: 'area', max: 800 },
    { campo: 'franja', etiqueta: 'Frases de la franja dorada (una por línea)', tipo: 'area', max: 400 },
    { campo: 'video_mostrar', etiqueta: 'Mostrar el video en "¿Por qué elegirnos?"', tipo: 'si_no' },
    { campo: 'video_youtube', etiqueta: 'Video de YouTube en vez del archivo (código después de v=, opcional)', tipo: 'texto', max: 20 },
];

const AJUSTES_CONTACTO = [
    { campo: 'telefono', etiqueta: 'Número de domicilios (10 números)', tipo: 'texto', max: 15 },
    { campo: 'domicilios_modo', etiqueta: 'Al tocar el número…', tipo: 'opciones',
        opciones: [['llamada', '📞 Llamar'], ['whatsapp', '💬 Abrir WhatsApp']] },
    { campo: 'direccion', etiqueta: 'Dirección', tipo: 'texto', max: 200 },
    { campo: 'horario', etiqueta: 'Horario (una línea por día o rango, ej. "Lunes a viernes: 12 m. – 9 p. m.")', tipo: 'area', max: 400 },
    { campo: 'instagram', etiqueta: 'Enlace de Instagram (vacío = no se muestra)', tipo: 'texto', max: 255 },
    { campo: 'facebook', etiqueta: 'Enlace de Facebook (vacío = no se muestra)', tipo: 'texto', max: 255 },
    { campo: 'tiktok', etiqueta: 'Enlace de TikTok (vacío = no se muestra)', tipo: 'texto', max: 255 },
    { campo: 'url_maps', etiqueta: 'Enlace de Google Maps ("Cómo llegar")', tipo: 'texto', max: 600 },
];

const esSi = (valor) => valor === true || valor === 1 || valor === '1';

/** Botón que sube una foto a servidor/admin/subir-foto.php y devuelve su ruta. */
function SelectorFoto({ valor, onCambio }) {
    const [subiendo, setSubiendo] = useState(false);
    const [error, setError] = useState('');

    async function elegir(e) {
        const archivo = e.target.files[0];
        e.target.value = '';
        if (!archivo) return;
        if (archivo.size > 5 * 1024 * 1024) { setError('La foto pesa más de 5 MB.'); return; }
        setError('');
        setSubiendo(true);
        try {
            const datos = new FormData();
            datos.append('foto', archivo);
            const { ruta } = await llamarServidor('admin/subir-foto.php', datos);
            onCambio(ruta);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubiendo(false);
        }
    }

    return (
        <div className="selector-foto">
            {valor ? <img src={encodeURI(valor)} alt="" /> : <div className="sin-foto">Sin foto</div>}
            <div className="selector-foto-botones">
                <label className={'boton-borde boton-chico' + (subiendo ? ' desactivado' : '')}>
                    {subiendo ? 'Subiendo…' : '📷 ' + (valor ? 'Cambiar foto' : 'Subir foto')}
                    <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={subiendo} onChange={elegir} />
                </label>
                {valor && <button type="button" className="boton-texto" onClick={() => onCambio('')}>Quitar</button>}
            </div>
            {error && <p className="mensaje-error">{error}</p>}
        </div>
    );
}

/** Un campo del formulario según su tipo. */
function Campo({ def, valor, onCambio }) {
    if (def.tipo === 'si_no') {
        return (
            <label className="campo-si-no">
                <input type="checkbox" checked={esSi(valor)} onChange={(e) => onCambio(e.target.checked)} />
                <span className="interruptor" aria-hidden="true" />
                {def.etiqueta}
            </label>
        );
    }
    if (def.tipo === 'foto') {
        return <div className="campo"><span>{def.etiqueta}</span><SelectorFoto valor={valor} onCambio={onCambio} /></div>;
    }
    let control;
    if (def.tipo === 'area') {
        control = <textarea rows={3} maxLength={def.max} value={valor ?? ''} onChange={(e) => onCambio(e.target.value)} />;
    } else if (def.tipo === 'opciones') {
        control = (
            <select value={valor ?? ''} onChange={(e) => onCambio(e.target.value)}>
                {def.opciones.map(([v, texto]) => <option key={v} value={v}>{texto}</option>)}
            </select>
        );
    } else if (def.tipo === 'numero') {
        control = <input type="number" min="0" step="100" value={valor ?? ''} onChange={(e) => onCambio(e.target.value)} />;
    } else {
        control = <input type="text" maxLength={def.max} value={valor ?? ''} onChange={(e) => onCambio(e.target.value)} />;
    }
    return <label className="campo"><span>{def.etiqueta}</span>{control}</label>;
}

/** Ventana para agregar o editar una fila (un plato, una tarjeta…). */
function VentanaEditar({ titulo, campos, inicial, onGuardar, onCerrar }) {
    const [valores, setValores] = useState(inicial);
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);

    async function guardar(e) {
        e.preventDefault();
        setError('');
        setGuardando(true);
        try {
            await onGuardar(valores);
        } catch (err) {
            setError(err.message);
            setGuardando(false);
        }
    }

    return (
        <div className="fondo-ventana" onMouseDown={(e) => e.target === e.currentTarget && onCerrar()}>
            <div className="ventana ventana-panel" role="dialog" aria-modal="true">
                <button type="button" className="cerrar-ventana" onClick={onCerrar} aria-label="Cerrar">×</button>
                <h2>{titulo}</h2>
                <form className="formulario" onSubmit={guardar}>
                    {campos.map((def) => (
                        <Campo key={def.campo} def={def} valor={valores[def.campo]}
                            onCambio={(v) => setValores((antes) => ({ ...antes, [def.campo]: v }))} />
                    ))}
                    {error && <p className="mensaje-error" role="alert">{error}</p>}
                    <button type="submit" className="boton boton-ancho" disabled={guardando}>
                        {guardando ? 'Guardando…' : 'Guardar'}
                    </button>
                </form>
            </div>
        </div>
    );
}

/** Lista con botones para mover, ocultar, editar y borrar cada fila. */
function ListaEditable({ titulo, tabla, filas, campos, resumen, nuevo, accion, editar, extra }) {
    async function borrar(fila) {
        const nombre = fila.nombre || fila.titulo;
        if (!window.confirm('¿Borrar "' + nombre + '"? Esto no se puede deshacer.')) return;
        await accion({ tabla, accion: 'borrar', id: fila.id }, 'Se borró "' + nombre + '".');
    }

    return (
        <div className="lista-editable">
            <div className="lista-editable-cabeza">
                {titulo && <h3>{titulo}</h3>}
                <button type="button" className="boton boton-chico" onClick={() => editar({ tabla, titulo: 'Agregar', campos, inicial: nuevo })}>
                    ＋ Agregar
                </button>
            </div>
            {filas.length === 0 && <p className="lista-vacia">Todavía no hay nada aquí.</p>}
            <ul>
                {filas.map((fila, i) => (
                    <li key={fila.id} className={'fila' + (esSi(fila.visible) ? '' : ' fila-oculta')}>
                        {fila.foto !== undefined && (
                            fila.foto ? <img src={encodeURI(fila.foto)} alt="" /> : <div className="fila-sin-foto">📷</div>
                        )}
                        <div className="fila-texto">
                            <strong>{resumen(fila)[0]}</strong>
                            {resumen(fila)[1] && <small>{resumen(fila)[1]}</small>}
                            <span className="fila-etiquetas">
                                {!esSi(fila.visible) && <em className="etiqueta-oculto">Oculto</em>}
                                {esSi(fila.agotado) && <em className="etiqueta-agotado">Agotado</em>}
                            </span>
                        </div>
                        <div className="fila-botones">
                            {extra && extra(fila)}
                            <button type="button" title="Subir" disabled={i === 0}
                                onClick={() => accion({ tabla, accion: 'mover', id: fila.id, direccion: 'arriba' })}>▲</button>
                            <button type="button" title="Bajar" disabled={i === filas.length - 1}
                                onClick={() => accion({ tabla, accion: 'mover', id: fila.id, direccion: 'abajo' })}>▼</button>
                            <button type="button" title={esSi(fila.visible) ? 'Ocultar de la página' : 'Mostrar en la página'}
                                onClick={() => accion({ tabla, accion: 'guardar', datos: { id: fila.id, visible: !esSi(fila.visible) } },
                                    esSi(fila.visible) ? 'Oculto de la página.' : 'Visible en la página.')}>
                                {esSi(fila.visible) ? '👁' : '🚫'}
                            </button>
                            <button type="button" title="Editar"
                                onClick={() => editar({ tabla, titulo: 'Editar', campos, inicial: fila })}>✏️</button>
                            <button type="button" title="Borrar" className="boton-peligro" onClick={() => borrar(fila)}>🗑</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** Casilla para cambiar el precio de un plato sin abrir la ventana: se escribe y se pulsa Enter. */
function PrecioRapido({ plato, accion }) {
    const actual = plato.precio === null || plato.precio === undefined ? '' : String(plato.precio);
    const [valor, setValor] = useState(actual);
    const [guardando, setGuardando] = useState(false);
    useEffect(() => { setValor(actual); }, [actual]);

    async function guardar() {
        const limpio = valor.replace(/\D/g, '');        // "45.000" → "45000"
        if (limpio === actual) { setValor(actual); return; }
        setGuardando(true);
        try {
            await accion({ tabla: 'platos', accion: 'guardar', datos: { id: plato.id, precio: limpio } },
                limpio ? plato.nombre + ': ' + formatoPrecio(limpio) : plato.nombre + ': sin precio.');
        } catch { setValor(actual); }
        setGuardando(false);
    }

    return (
        <label className="precio-rapido" title="Escribe el precio y pulsa Enter">
            <span>$</span>
            <input inputMode="numeric" placeholder="Precio" value={valor} disabled={guardando}
                aria-label={'Precio de ' + plato.nombre}
                onChange={(e) => setValor(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }}
                onBlur={guardar} />
        </label>
    );
}

/** Formulario de textos sueltos (tabla "ajustes"). */
function FormularioAjustes({ campos, ajustes, accion }) {
    const inicial = () => Object.fromEntries(campos.map((c) => [c.campo, ajustes[c.campo] ?? '']));
    const [valores, setValores] = useState(inicial);
    const [guardando, setGuardando] = useState(false);

    async function guardar(e) {
        e.preventDefault();
        setGuardando(true);
        const datos = {};
        campos.forEach((c) => { datos[c.campo] = c.tipo === 'si_no' ? (esSi(valores[c.campo]) ? '1' : '0') : valores[c.campo]; });
        try { await accion({ ajustes: datos }, 'Cambios guardados.', 'admin/ajustes.php'); } catch { /* el aviso ya muestra el error */ }
        setGuardando(false);
    }

    return (
        <form className="formulario formulario-panel" onSubmit={guardar}>
            {campos.map((def) => (
                <Campo key={def.campo} def={def} valor={valores[def.campo]}
                    onCambio={(v) => setValores((antes) => ({ ...antes, [def.campo]: v }))} />
            ))}
            <button type="submit" className="boton" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
        </form>
    );
}

/** "Mi cuenta": cambiar nombre, correo o contraseña del dueño. */
function MiCuenta({ onNombre }) {
    const [valores, setValores] = useState({ nombre: '', correo: '', clave_nueva: '', clave_nueva2: '', clave_actual: '' });
    const [mensaje, setMensaje] = useState(null);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        llamarServidor('admin/cuenta.php', { accion: 'ver' })
            .then((d) => setValores((v) => ({ ...v, nombre: d.nombre, correo: d.correo })))
            .catch((err) => setMensaje({ error: true, texto: err.message }));
    }, []);

    const cambiar = (campo) => (e) => setValores({ ...valores, [campo]: e.target.value });

    async function guardar(e) {
        e.preventDefault();
        setMensaje(null);
        if (valores.clave_nueva !== valores.clave_nueva2) {
            setMensaje({ error: true, texto: 'Las dos contraseñas nuevas no son iguales.' });
            return;
        }
        setGuardando(true);
        try {
            const { nombre } = await llamarServidor('admin/cuenta.php', {
                nombre: valores.nombre, correo: valores.correo,
                clave_nueva: valores.clave_nueva, clave_actual: valores.clave_actual,
            });
            onNombre(nombre);
            setValores({ ...valores, clave_nueva: '', clave_nueva2: '', clave_actual: '' });
            setMensaje({ texto: '✓ Datos actualizados. La próxima vez entra con este correo y contraseña.' });
        } catch (err) {
            setMensaje({ error: true, texto: err.message });
        } finally {
            setGuardando(false);
        }
    }

    return (
        <form className="formulario formulario-panel" onSubmit={guardar}>
            <label className="campo"><span>Tu nombre</span>
                <input value={valores.nombre} onChange={cambiar('nombre')} maxLength={60} required /></label>
            <label className="campo"><span>Correo para entrar</span>
                <input type="email" value={valores.correo} onChange={cambiar('correo')} maxLength={120} required autoComplete="email" /></label>
            <label className="campo"><span>Contraseña nueva (déjala vacía para no cambiarla)</span>
                <input type="password" value={valores.clave_nueva} onChange={cambiar('clave_nueva')} minLength={8} autoComplete="new-password" /></label>
            <label className="campo"><span>Repite la contraseña nueva</span>
                <input type="password" value={valores.clave_nueva2} onChange={cambiar('clave_nueva2')} autoComplete="new-password" /></label>
            <label className="campo"><span>Contraseña actual (obligatoria para guardar)</span>
                <input type="password" value={valores.clave_actual} onChange={cambiar('clave_actual')} required autoComplete="current-password" /></label>
            {mensaje && <p className={mensaje.error ? 'mensaje-error' : 'mensaje-ok'} role="alert">{mensaje.texto}</p>}
            <button type="submit" className="boton" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </form>
    );
}

const PESTANAS = [
    { id: 'menu', texto: '🍽️ Menú y precios' },
    { id: 'inicio', texto: '🏠 Fotos y textos del inicio' },
    { id: 'contacto', texto: '📞 Horario y contacto' },
    { id: 'cuenta', texto: '👤 Mi cuenta' },
];

function PanelDueno({ onCambio, onSesionVencida, onNombre }) {
    const [datos, setDatos] = useState(null);          // todo el contenido, también lo oculto
    const [pestana, setPestana] = useState('menu');
    const [edicion, setEdicion] = useState(null);      // ventana abierta para agregar/editar
    const [aviso, setAviso] = useState(null);
    const refAviso = useRef(null);

    async function cargar() {
        try {
            setDatos(await llamarServidor('contenido.php?todo=1'));
        } catch (err) {
            mostrarAviso(err.message, true);
            if (err.status === 403) onSesionVencida();
        }
    }
    useEffect(() => { cargar(); }, []);

    function mostrarAviso(texto, error = false) {
        setAviso({ texto, error });
        clearTimeout(refAviso.current);
        refAviso.current = setTimeout(() => setAviso(null), 3500);
    }

    /** Envía un cambio al PHP, recarga los datos y avisa. */
    async function accion(cuerpo, textoOk, archivo = 'admin/lista.php') {
        try {
            const respuesta = await llamarServidor(archivo, cuerpo);
            await cargar();
            onCambio();
            if (textoOk) mostrarAviso(textoOk);
            return respuesta;
        } catch (err) {
            mostrarAviso(err.message, true);
            if (err.status === 403) onSesionVencida();
            throw err;
        }
    }

    async function guardarEdicion(valores) {
        const datosEnviar = {};
        edicion.campos.forEach((c) => { datosEnviar[c.campo] = valores[c.campo]; });
        if (valores.id) datosEnviar.id = valores.id;
        await accion({ tabla: edicion.tabla, accion: 'guardar', datos: datosEnviar }, 'Guardado ✓');
        setEdicion(null);
    }

    if (!datos) return <p className="cargando-texto">Cargando el panel…</p>;

    const opcionesCategorias = datos.categorias.map((c) => [String(c.id), c.nombre]);
    const camposPlato = (categoria) => CAMPOS.platos
        .filter((c) => !(c.soloConFotos && categoria.tipo === 'lista'))
        .map((c) => (c.campo === 'categoria_id' ? { ...c, opciones: opcionesCategorias } : c));

    return (
        <section className="panel">
            <header className="panel-cabeza">
                <h1>Panel del dueño</h1>
                <p>Lo que cambies aquí se ve de inmediato en la página. 👁 = visible, 🚫 = oculto.</p>
            </header>

            <nav className="panel-pestanas">
                {PESTANAS.map((p) => (
                    <button key={p.id} type="button" className={pestana === p.id ? 'activa' : ''} onClick={() => setPestana(p.id)}>
                        {p.texto}
                    </button>
                ))}
            </nav>

            {pestana === 'menu' && (
                <div className="panel-contenido">
                    <ListaEditable titulo="Categorías del menú" tabla="categorias" filas={datos.categorias}
                        campos={CAMPOS.categorias} nuevo={{ nombre: '', tipo: 'fotos', visible: true }}
                        resumen={(c) => [c.nombre, c.platos.length + (c.platos.length === 1 ? ' plato · ' : ' platos · ') + (c.tipo === 'lista' ? 'solo nombres' : 'con fotos')]}
                        accion={accion} editar={setEdicion} />

                    {datos.categorias.map((categoria) => (
                        <ListaEditable key={categoria.id} titulo={categoria.nombre} tabla="platos" filas={categoria.platos}
                            campos={camposPlato(categoria)}
                            nuevo={{ nombre: '', categoria_id: String(categoria.id), descripcion: '', precio: '', foto: '', agotado: false, visible: true }}
                            resumen={(p) => [p.nombre + (formatoPrecio(p.precio) ? ' · ' + formatoPrecio(p.precio) : ''), p.descripcion]}
                            accion={accion} editar={(e) => setEdicion({ ...e, inicial: { ...e.inicial, categoria_id: String(e.inicial.categoria_id) } })}
                            extra={(p) => (<>
                                <PrecioRapido plato={p} accion={accion} />
                                <button type="button" title={esSi(p.agotado) ? 'Marcar disponible' : 'Marcar agotado'}
                                    className={esSi(p.agotado) ? 'boton-agotado activo' : 'boton-agotado'}
                                    onClick={() => accion({ tabla: 'platos', accion: 'guardar', datos: { id: p.id, agotado: !esSi(p.agotado) } },
                                        esSi(p.agotado) ? p.nombre + ' está disponible.' : p.nombre + ' quedó agotado.')}>
                                    {esSi(p.agotado) ? 'Agotado' : 'Disponible'}
                                </button>
                            </>)} />
                    ))}
                </div>
            )}

            {pestana === 'inicio' && (
                <div className="panel-contenido">
                    <ListaEditable titulo="Platos estrella" tabla="platos_estrella" filas={datos.estrella}
                        campos={CAMPOS.platos_estrella} nuevo={{ nombre: '', icono: '🔥', detalle: '', visible: true }}
                        resumen={(p) => [p.icono + ' ' + p.nombre, p.detalle]} accion={accion} editar={setEdicion} />
                    <ListaEditable titulo="Tarjetas de “¿Por qué elegirnos?”" tabla="razones" filas={datos.razones}
                        campos={CAMPOS.razones} nuevo={{ titulo: '', texto: '', foto: '', invitacion: '', visible: true }}
                        resumen={(r) => [r.titulo, r.texto]} accion={accion} editar={setEdicion} />
                    <div className="lista-editable">
                        <h3>Textos del inicio</h3>
                        <FormularioAjustes campos={AJUSTES_INICIO} ajustes={datos.ajustes} accion={accion} />
                    </div>
                </div>
            )}

            {pestana === 'contacto' && (
                <div className="panel-contenido">
                    <div className="lista-editable">
                        <h3>Horario y contacto</h3>
                        <FormularioAjustes campos={AJUSTES_CONTACTO} ajustes={datos.ajustes} accion={accion} />
                    </div>
                </div>
            )}

            {pestana === 'cuenta' && (
                <div className="panel-contenido">
                    <div className="lista-editable">
                        <h3>Mi cuenta</h3>
                        <MiCuenta onNombre={onNombre} />
                    </div>
                </div>
            )}

            {edicion && (
                <VentanaEditar titulo={edicion.titulo} campos={edicion.campos} inicial={edicion.inicial}
                    onGuardar={guardarEdicion} onCerrar={() => setEdicion(null)} />
            )}

            {aviso && <div className={'aviso-flotante' + (aviso.error ? ' aviso-error' : '')} role="status">{aviso.texto}</div>}
        </section>
    );
}



montarPagina(
    <Plantilla pagina="panel" soloDueno>
        {({ recargarContenido, revisarSesion, setDueno }) => (
            <PanelDueno onCambio={recargarContenido} onSesionVencida={revisarSesion} onNombre={setDueno} />
        )}
    </Plantilla>
);
