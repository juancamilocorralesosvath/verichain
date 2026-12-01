import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Ataques } from './paginas/Ataques';
import { Bitacora } from './paginas/Bitacora';
import { Cadena } from './paginas/Cadena';
import { Exportar } from './paginas/Exportar';
import { Llaves } from './paginas/Llaves';
import { MiLlave } from './paginas/MiLlave';
import { Personas } from './paginas/Personas';
import { Usuarios } from './paginas/Usuarios';
import { Verificar } from './paginas/Verificar';
import { VerificadorLocal } from './paginas/VerificadorLocal';
import { Alerta, Boton, Campo } from './ui';
import { Icono, type NombreIcono } from './ui/Icono';
import { InterruptorPresentacion, PresentacionProvider } from './presentacion';
import { SesionProvider, useSesion, type Rol } from './sesion';

const paginas: Record<string, ReactNode> = {
  '/personas': <Personas />,
  '/cadena': <Cadena />,
  '/mi-llave': <MiLlave />,
  '/verificar': <Verificar />,
  '/bitacora': <Bitacora />,
  '/exportar': <Exportar />,
  '/usuarios': <Usuarios />,
  '/llaves': <Llaves />,
  '/ataques': <Ataques />,
};

const enlaces: { titulo: string; ruta: string; roles: Rol[]; icono: NombreIcono; grupo: string }[] =
  [
    {
      titulo: 'Cadena',
      ruta: '/cadena',
      roles: ['registrador', 'auditor', 'admin'],
      icono: 'cadena',
      grupo: 'LIBRO MAYOR',
    },
    {
      titulo: 'Personas',
      ruta: '/personas',
      roles: ['registrador', 'auditor'],
      icono: 'personas',
      grupo: 'LIBRO MAYOR',
    },
    {
      titulo: 'Verificar',
      ruta: '/verificar',
      roles: ['auditor', 'admin'],
      icono: 'verificar',
      grupo: 'LIBRO MAYOR',
    },
    {
      titulo: 'Bitácora',
      ruta: '/bitacora',
      roles: ['auditor', 'admin'],
      icono: 'bitacora',
      grupo: 'LIBRO MAYOR',
    },
    {
      titulo: 'Exportar',
      ruta: '/exportar',
      roles: ['auditor', 'admin'],
      icono: 'exportar',
      grupo: 'LIBRO MAYOR',
    },
    {
      titulo: 'Mi llave',
      ruta: '/mi-llave',
      roles: ['registrador'],
      icono: 'llave',
      grupo: 'SEGURIDAD',
    },
    {
      titulo: 'Usuarios',
      ruta: '/usuarios',
      roles: ['admin'],
      icono: 'personas',
      grupo: 'SEGURIDAD',
    },
    { titulo: 'Llaves', ruta: '/llaves', roles: ['admin'], icono: 'llave', grupo: 'SEGURIDAD' },
    { titulo: 'Ataques', ruta: '/ataques', roles: ['admin'], icono: 'ataques', grupo: 'SEGURIDAD' },
  ];

const nombresRol: Record<Rol, string> = {
  admin: 'Administrador',
  auditor: 'Auditor',
  registrador: 'Registrador',
};

function Marca() {
  return (
    <Link className="marca" to="/">
      <span className="marca-icono">
        <Icono nombre="marca" />
      </span>
      Verichain
    </Link>
  );
}

function ArteCadena() {
  return (
    <div className="arte-cadena" aria-hidden="true">
      <div className="arte-orbita arte-orbita-exterior" />
      <div className="arte-orbita arte-orbita-interior" />
      <div className="arte-linea" />
      <div className="arte-nodo arte-nodo-primero">
        <Icono nombre="cadena" />
        <span>Génesis</span>
      </div>
      <div className="arte-nodo arte-nodo-centro">
        <Icono nombre="verificar" />
        <span>Sello digital</span>
      </div>
      <div className="arte-nodo arte-nodo-final">
        <Icono nombre="firma" />
        <span>Firma ECDSA</span>
      </div>
    </div>
  );
}

function Login() {
  const { entrar, usuario } = useSesion();
  const navegar = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);
  if (usuario) return <Navigate to="/cadena" replace />;
  async function enviar(evento: FormEvent) {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await entrar(username, password);
      navegar('/cadena');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No fue posible iniciar sesión');
    } finally {
      setEnviando(false);
    }
  }
  return (
    <main className="acceso">
      <div className="acceso-panel">
        <span className="acceso-icono">
          <Icono nombre="llave" />
        </span>
        <h1>Iniciar sesión</h1>
        <p>Accede al libro mayor de Verichain con tu cuenta.</p>
        <form onSubmit={enviar}>
          <Campo
            etiqueta="Usuario"
            autoComplete="username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Campo
            etiqueta="Contraseña"
            required
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Boton disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'} <Icono nombre="flecha" />
          </Boton>
          {error && <Alerta>{error}</Alerta>}
        </form>
      </div>
      <div className="acceso-visual">
        <div className="acceso-relato">
          <p className="sobrelinea">VERICHAIN / LIBRO MAYOR</p>
          <h2>Integridad que puedes comprobar.</h2>
          <p>
            Explora cómo las firmas digitales y los hashes enlazados permiten verificar cada
            registro de la cadena.
          </p>
        </div>
        <ArteCadena />
        <p className="acceso-tecnologia">
          SHA-256 <span>·</span> ECDSA P-256 <span>·</span> AES-256-GCM
        </p>
      </div>
    </main>
  );
}
function Protegida({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const { usuario } = useSesion();
  if (!usuario) return <Navigate to="/login" replace />;
  if (!roles.includes(usuario.rol))
    return (
      <main>
        <h1>Sin permiso</h1>
        <p>Tu rol no tiene acceso a esta página.</p>
      </main>
    );
  return children;
}
function Contenido() {
  const { usuario, cargando, salir } = useSesion();
  const { pathname } = useLocation();
  const pagina =
    enlaces.find((enlace) => enlace.ruta === pathname)?.titulo ??
    (pathname === '/verificador' ? 'Verificador independiente' : 'Cadena');
  if (cargando) return <main className="cargando-sesion">Cargando sesión…</main>;
  const mostrarEnlaces = usuario
    ? enlaces.filter((enlace) => enlace.roles.includes(usuario.rol))
    : [];
  return (
    <div className={usuario ? 'aplicacion' : 'sitio-publico'}>
      {usuario ? (
        <aside className="lateral">
          <Marca />
          <nav aria-label="Navegación principal">
            {['LIBRO MAYOR', 'SEGURIDAD'].map((grupo) => {
              const opciones = mostrarEnlaces.filter((enlace) => enlace.grupo === grupo);
              return (
                opciones.length > 0 && (
                  <div key={grupo} className="lateral-grupo">
                    <span className="sobrelinea">{grupo}</span>
                    {opciones.map((e) => (
                      <NavLink key={e.ruta} to={e.ruta}>
                        <Icono nombre={e.icono} />
                        {e.titulo}
                      </NavLink>
                    ))}
                  </div>
                )
              );
            })}
            <div className="lateral-grupo lateral-herramientas">
              <span className="sobrelinea">HERRAMIENTAS</span>
              <NavLink to="/verificador">
                <Icono nombre="local" /> Verificador independiente
              </NavLink>
            </div>
          </nav>
          <div className="lateral-cuenta">
            <span className="cuenta-avatar" aria-hidden="true">
              {usuario.username.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <strong>{usuario.username}</strong>
              <span>{nombresRol[usuario.rol]}</span>
            </div>
          </div>
        </aside>
      ) : (
        <header className="cabecera-publica">
          <Marca />
          <nav aria-label="Navegación principal">
            <NavLink to="/verificador">
              <Icono nombre="local" /> Verificador independiente
            </NavLink>
          </nav>
          <InterruptorPresentacion />
        </header>
      )}
      <div className="espacio">
        {usuario && (
          <header className="barra-trabajo">
            <span className="ruta-actual">
              <Icono nombre="marca" /> Verichain <span aria-hidden="true">/</span>{' '}
              <strong>{pagina}</strong>
            </span>
            <div className="barra-acciones">
              <InterruptorPresentacion />
              <Boton variante="secundario" onClick={() => void salir()}>
                <Icono nombre="salir" /> Cerrar sesión
              </Boton>
            </div>
          </header>
        )}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/verificador" element={<VerificadorLocal />} />
          {enlaces.map((e) => (
            <Route
              key={e.ruta}
              path={e.ruta}
              element={
                <Protegida roles={e.roles}>
                  {paginas[e.ruta] ?? (
                    <main>
                      <h1>{e.titulo}</h1>
                      <p>Disponible próximamente.</p>
                    </main>
                  )}
                </Protegida>
              }
            />
          ))}
          <Route path="*" element={<Navigate to={usuario ? '/cadena' : '/login'} replace />} />
        </Routes>
      </div>
    </div>
  );
}
export function App() {
  return (
    <PresentacionProvider>
      <SesionProvider>
        <Contenido />
      </SesionProvider>
    </PresentacionProvider>
  );
}
