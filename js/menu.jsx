/* =====================================================================
   PÁGINA DEL MENÚ (menu.html)
   La carta: cada categoría con sus platos, leídos de la base de datos.
   ===================================================================== */

/** Un plato: su título, la descripción y la foto debajo. */
function Plato({ plato }) {
    const [sinFoto, setSinFoto] = useState(false);
    useEffect(() => setSinFoto(false), [plato.foto]);
    return (
        <Revelar className={'plato' + (plato.agotado ? ' plato-agotado' : '')}>
            <h3>{plato.nombre}</h3>
            {plato.descripcion && <p>{plato.descripcion}</p>}
            {formatoPrecio(plato.precio) && <span className="precio">{formatoPrecio(plato.precio)}</span>}
            {plato.agotado ? <span className="sello-agotado">Agotado por hoy</span> : null}
            {!sinFoto && plato.foto && (
                <img src={encodeURI(plato.foto)} alt={plato.nombre} width="420" height="420"
                    loading="lazy" onError={() => setSinFoto(true)} />
            )}
        </Revelar>
    );
}

function Menu() {
    const { ajustes, categorias } = useContenido();
    const URL_MAPS = ajustes.url_maps;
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

            {categorias.filter((c) => c.platos.length > 0).map((c, i) => (
                <section key={c.id} className={'seccion-menu' + (i % 2 ? ' seccion-menu-brasa' : '')}>
                    <div className={c.tipo === 'lista' ? 'titulo-brochazo' : undefined}>
                        <Encabezado titulo={c.nombre} />
                    </div>
                    {c.tipo === 'fotos' && c.platos.map((p) => <Plato key={p.id} plato={p} />)}
                    {c.tipo === 'lista' && (
                        <Revelar>
                            <ul className="lista-bebidas">
                                {c.platos.map((b) => (
                                    <li key={b.id} className={b.agotado ? 'agotado' : undefined}>
                                        {b.nombre}
                                        {formatoPrecio(b.precio) && <small className="precio-lista">{formatoPrecio(b.precio)}</small>}
                                        {b.agotado ? <small className="precio-lista">(agotado)</small> : null}
                                    </li>
                                ))}
                            </ul>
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
                        <a className="boton-borde boton-borde-oscuro" href="index.html">Volver al inicio</a>
                    </div>
                </Revelar>
            </section>
        </>
    );
}



montarPagina(<Plantilla pagina="menu">{() => <Menu />}</Plantilla>);
