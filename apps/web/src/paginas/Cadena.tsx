import type { ReporteCadena } from '@bc/core';
import { useEffect, useState } from 'react';
import { listarCadena, verificarCadena, type BloqueApi } from '../api/cadena';
import { listarPersonas } from '../api/personas';
import { useSesion } from '../sesion';
import { Alerta, Boton, Hash, Insignia } from '../ui';
import { Icono } from '../ui/Icono';

export { abreviarHash } from '../ui';

type EstadoBloque = 'sin-verificar' | 'ok' | 'falla';

const mensajeDe = (e: unknown): string => (e instanceof Error ? e.message : 'Error');

/** Un bloque está en falla si cualquiera de sus chequeos falla; "no aplica" no cuenta. */
function estadoDe(reporte: ReporteCadena | null, indice: number): EstadoBloque {
  if (!reporte) return 'sin-verificar';
  const b = reporte.bloques.find((x) => x.indice === indice);
  if (!b) return 'sin-verificar';
  return Object.values(b.chequeos).includes('falla') ? 'falla' : 'ok';
}

export function Cadena() {
  const { usuario } = useSesion();
  const [bloques, setBloques] = useState<BloqueApi[] | null>(null);
  const [firmantes, setFirmantes] = useState<Map<number, string>>(new Map());
  const [error, setError] = useState('');
  const [reporte, setReporte] = useState<ReporteCadena | null>(null);
  const [verificando, setVerificando] = useState(false);
  const [errorVerificar, setErrorVerificar] = useState('');
  // El admin recibe 403 en /personas: no se pide y su firmante sale "—".
  const puedeLeerPersonas = usuario?.rol === 'registrador' || usuario?.rol === 'auditor';
  const puedeVerificar = usuario?.rol === 'admin' || usuario?.rol === 'auditor';

  useEffect(() => {
    let activo = true;
    listarCadena()
      .then((lista) => activo && setBloques(lista))
      .catch((e: unknown) => activo && setError(mensajeDe(e)));
    if (puedeLeerPersonas) {
      listarPersonas()
        .then((lista) => activo && setFirmantes(new Map(lista.map((p) => [p.id, p.creado_por]))))
        .catch(() => undefined); // sin firmantes la cadena se sigue mostrando
    }
    return () => {
      activo = false;
    };
  }, [puedeLeerPersonas]);

  async function verificar() {
    setVerificando(true);
    setErrorVerificar('');
    try {
      setReporte(await verificarCadena());
    } catch (e) {
      setReporte(null);
      setErrorVerificar(mensajeDe(e));
    } finally {
      setVerificando(false);
    }
  }

  const ordenados = bloques ? [...bloques].sort((a, b) => a.indice - b.indice) : [];

  return (
    <main className="pagina-cadena">
      <div className="cadena-portada">
        <div>
          <p className="sobrelinea">
            <Icono nombre="cadena" /> LIBRO MAYOR
          </p>
          <h1>Cadena</h1>
          <p>Explora los bloques enlazados y comprueba la integridad de los registros.</p>
        </div>
        {puedeVerificar && bloques !== null && bloques.length > 0 && !error && (
          <Boton onClick={() => void verificar()} disabled={verificando}>
            <Icono nombre="verificar" /> Verificar cadena
          </Boton>
        )}
      </div>
      {error ? (
        <Alerta>{error}</Alerta>
      ) : bloques === null ? (
        <p>Cargando la cadena…</p>
      ) : bloques.length === 0 ? (
        <p>No hay bloques.</p>
      ) : (
        <>
          <dl className="cadena-resumen">
            <div>
              <span className="metrica-icono" aria-hidden="true">
                <Icono nombre="cadena" />
              </span>
              <dt>Total de bloques</dt>
              <dd>{ordenados.length}</dd>
            </div>
            <div>
              <span className="metrica-icono" aria-hidden="true">
                <Icono nombre="firma" />
              </span>
              <dt>Bloques con firma</dt>
              <dd>{ordenados.filter((bloque) => bloque.firma_usuario).length}</dd>
            </div>
            <div data-estado={reporte ? (reporte.valida ? 'ok' : 'falla') : undefined}>
              <span className="metrica-icono" aria-hidden="true">
                <Icono nombre="verificar" />
              </span>
              <dt>Integridad</dt>
              <dd>{reporte ? (reporte.valida ? 'Íntegra' : 'Con fallas') : 'Sin verificar'}</dd>
            </div>
          </dl>
          {verificando && <p>Verificando la cadena…</p>}
          {errorVerificar && <Alerta>{errorVerificar}</Alerta>}
          {reporte && (
            <Alerta tipo={reporte.valida ? 'info' : 'error'}>
              {reporte.valida
                ? '✅ Cadena íntegra.'
                : reporte.primerBloqueRoto !== null
                  ? `❌ Cadena comprometida: el primer bloque roto es el ${reporte.primerBloqueRoto}.`
                  : '❌ Cadena comprometida: ningún bloque falla por sí solo, pero el sello del servidor no es válido.'}
            </Alerta>
          )}
          <section className="recorrido" aria-labelledby="titulo-recorrido">
            <div className="recorrido-encabezado">
              <h2 id="titulo-recorrido">Recorrido de bloques</h2>
              <p>Del génesis al bloque más reciente</p>
            </div>
            <div
              className="cadena-scroll"
              role="region"
              aria-label="Recorrido de la cadena"
              tabIndex={0}
            >
              <ol className="cadena" aria-label="Bloques de la cadena">
                {ordenados.map((b, i) => {
                  const estado = estadoDe(reporte, b.indice);
                  const enlaceRoto =
                    i > 0 &&
                    reporte?.bloques.find((x) => x.indice === b.indice)?.chequeos.enlace ===
                      'falla';
                  // una conexión toca a un bloque en falla si es la de entrada o la de salida de ese bloque
                  const afectada =
                    i > 0 &&
                    (estado === 'falla' ||
                      estadoDe(reporte, ordenados[i - 1]?.indice ?? -1) === 'falla');
                  return (
                    <li key={b.indice}>
                      {i > 0 && (
                        <div
                          className="conexion"
                          data-conexion={b.indice}
                          data-roto={enlaceRoto ? 'true' : undefined}
                          data-afectada={afectada ? 'true' : undefined}
                        >
                          <span aria-hidden="true">↓</span>
                          <span className="conexion-texto">
                            {enlaceRoto
                              ? `Enlace roto: el hash anterior del bloque ${b.indice} no coincide`
                              : `hash anterior del bloque ${b.indice} = hash de cadena del bloque ${ordenados[i - 1]?.indice}`}
                          </span>
                        </div>
                      )}
                      <article
                        className="bloque"
                        data-bloque={b.indice}
                        data-estado={estado}
                        data-genesis={b.indice === 0 ? 'true' : undefined}
                        aria-label={`Bloque ${b.indice}`}
                      >
                        <header>
                          <div className="bloque-titulo">
                            <span className="metrica-icono">
                              <Icono nombre={b.indice === 0 ? 'marca' : 'cadena'} />
                            </span>
                            <h3>Bloque {b.indice}</h3>
                            {b.indice === 0 && <span className="etiqueta-genesis">Génesis</span>}
                          </div>
                          {estado !== 'sin-verificar' && <Insignia estado={estado} />}
                        </header>
                        <div className="bloque-detalles">
                          <dl className="bloque-huellas">
                            <dt>Hash anterior</dt>
                            <dd>
                              <Hash valor={b.hash_anterior} />
                            </dd>
                            <dt>Hash de datos</dt>
                            <dd>
                              <Hash valor={b.hash_datos} />
                            </dd>
                            <dt>Hash de cadena</dt>
                            <dd>
                              <Hash valor={b.hash_cadena} />
                            </dd>
                          </dl>
                          <dl className="bloque-metadatos">
                            <dt>Nonce</dt>
                            <dd>{b.nonce}</dd>
                            <dt>Firmante</dt>
                            <dd>{(b.persona_id !== null && firmantes.get(b.persona_id)) || '—'}</dd>
                            <dt>Llave</dt>
                            <dd>{b.llave_id ?? '—'}</dd>
                            <dt>Fecha</dt>
                            <dd>
                              <time dateTime={b.creado_en}>{b.creado_en}</time>
                            </dd>
                          </dl>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
