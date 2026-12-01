import type { ReporteCadena } from '@bc/core';
import { useState } from 'react';
import { verificarCadena } from '../api/cadena';
import { ReporteVerificacion } from '../componentes/ReporteVerificacion';
import { Alerta, Boton } from '../ui';
import { Icono } from '../ui/Icono';

export function Verificar() {
  const [reporte, setReporte] = useState<ReporteCadena | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function verificar() {
    setCargando(true);
    setError('');
    try {
      setReporte(await verificarCadena());
    } catch (e) {
      setReporte(null);
      setError(e instanceof Error ? e.message : 'No fue posible verificar');
    } finally {
      setCargando(false);
    }
  }

  return (
    <main>
      <div className="pagina-portada">
        <div>
          <h1>Verificar</h1>
          <p>Comprueba los hashes, los enlaces, las firmas y el sello del servidor.</p>
        </div>
        <Boton onClick={() => void verificar()} disabled={cargando}>
          <Icono nombre="verificar" /> Verificar integridad
        </Boton>
      </div>
      {cargando && <p>Verificando la cadena…</p>}
      {error && <Alerta>{error}</Alerta>}
      {reporte ? (
        <ReporteVerificacion reporte={reporte} />
      ) : (
        !cargando &&
        !error && (
          <div className="estado-vacio">
            <span className="metrica-icono">
              <Icono nombre="verificar" />
            </span>
            <p>Aún no se ha verificado la cadena.</p>
          </div>
        )
      )}
    </main>
  );
}
