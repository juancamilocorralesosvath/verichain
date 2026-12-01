const trazos = {
  marca: 'M12 2 22 7.7v8.6L12 22 2 16.3V7.7L12 2Zm-9.5 6L12 13.5 21.5 8M12 13.5V22M7 5l10 5.7',
  cadena: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  verificar: 'M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Zm-3-10 2 2 4-4',
  personas:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-4-12a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  llave: 'M21 8a5 5 0 0 1-6.4 4.8L7 20H4v-3l7.5-7.5A5 5 0 1 1 21 8Zm-4 0h.01',
  bitacora: 'M6 3h12a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 5h8m-8 4h8m-8 4h5',
  exportar: 'M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4',
  ataques: 'M13 2 4 14h7l-1 8 10-12h-7l1-8Z',
  local: 'M8 3h6l5 5v13H5V3h3Zm6 0v6h5m-10 6 2 2 4-4',
  flecha: 'M5 12h14m-6-6 6 6-6 6',
  salir: 'M10 5H5v14h5m4-11 4 4-4 4m4-4H9',
  firma: 'm13 6 5 5m-13 8 4-1L20 7l-3-3L6 15l-1 4Zm6 1h9',
} as const;

export type NombreIcono = keyof typeof trazos;

export function Icono({ nombre }: { nombre: NombreIcono }) {
  return (
    <svg
      aria-hidden="true"
      className="icono"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={trazos[nombre]} />
    </svg>
  );
}
