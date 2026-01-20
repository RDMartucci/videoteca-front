//app.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings } from 'lucide-react';
import MovieCard from './components/MovieCard';
import SettingsModal from './components/SettingsModal';
import { movieService } from './services/api';

function App() {
  // --- ESTADOS ---
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({ paths: [] });
  const [isFirstStart, setIsFirstStart] = useState(false);
  const [status, setStatus] = useState({
    status: 'EMPTY',
    drives_online: 0,
    total_drives: 0,
    details: []
  });

  // --- CARGA DE DATOS ---

  // 1. Carga inicial: Verifica si es la primera vez o ya hay rutas
  const loadInitialData = async () => {
    try {
      setLoading(true);
      const config = await movieService.getSettings();
      setSettings(config);

      if (config.isFirstStart) {
        setIsFirstStart(true);
        setIsSettingsOpen(true); // Bloqueo visual inicial
      } else {
        setIsFirstStart(false);
        await fetchData(); // Solo escanea si ya existen rutas
      }
    } catch (error) {
      console.error("Error en carga inicial:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Obtener películas y estado de salud del servidor
  const fetchData = async () => {
    try {
      setLoading(true);
      const [movieData, healthRes] = await Promise.all([
        movieService.getAll(),
        axios.get('http://localhost:5000/api/health')
      ]);

      const safeMovieData = Array.isArray(movieData) ? movieData : [];
      setMovies(safeMovieData);
      setFilteredMovies(safeMovieData);
      setStatus(healthRes.data);
    } catch (error) {
      console.error("Error cargando películas:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  // --- MANEJADORES ---

  const handleSaveSettings = async (newPaths) => {
    try {
      setLoading(true);
      await movieService.saveSettings(newPaths);
      setSettings({ paths: newPaths });
      setIsFirstStart(false); // Si guardó con éxito, ya no es el primer inicio
      await fetchData(); // Escaneo tras guardar
    } catch (error) {
      console.error("Error al guardar rutas:", error);
      alert("No se pudieron guardar las rutas. Verifica el servidor.");
    } finally {
      setLoading(false);
    }
  };

  // --- EFECTOS ---

  // Solo un useEffect de montaje
  useEffect(() => {
    loadInitialData();
  }, []);

  // Filtrado de búsqueda
  useEffect(() => {
    if (!Array.isArray(movies)) return;

    const results = movies.filter(movie => {
      const cleanMovieName = (movie.name || '').replace(/[._-]/g, ' ').toLowerCase();
      const cleanSearch = searchTerm.toLowerCase();
      return cleanMovieName.includes(cleanSearch);
    });

    setFilteredMovies(results);
  }, [searchTerm, movies]);

  return (
    <div className="app">
      <div className="min-vh-100 bg-black text-white font-sans d-flex flex-column">

        {/* --- PANTALLA DE BIENVENIDA (Solo si es FirstStart) --- */}
        {isFirstStart ? (
          <div className="d-flex flex-column align-items-center justify-content-center vh-100 text-center animate-fadeIn px-4">
            <div className="mb-4 text-primary opacity-75">
              <Film size={80} strokeWidth={1} />
            </div>
            <h1 className="display-5 fw-bold mb-3 tracking-tighter">BIENVENIDO A VIDEOTECA</h1>
            <p className="text-white-50 mb-4 fs-5" style={{ maxWidth: '600px' }}>
              Tu colección está lista para ser organizada. Para comenzar, indica las carpetas o discos donde guardas tus videos.
            </p>
            <button
              className="btn btn-primary btn-lg px-5 fw-bold shadow-lg rounded-pill"
              onClick={() => setIsSettingsOpen(true)}
            >
              CONFIGURAR BIBLIOTECA
            </button>
          </div>
        ) : (
          /* --- APP NORMAL --- */
          <>
            {/* --- NAVBAR --- */}
            <nav className="navbar navbar-dark bg-black bg-opacity-90 sticky-top border-bottom border-white border-opacity-10 py-2">
              <div className="container-fluid px-4">
                <div className="d-flex align-items-center gap-2">
                  <Film className="text-primary" size={28} />
                  <span className="fs-4 fw-bold tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
                </div>

                <div className="flex-grow-1 mx-4 d-none d-md-block" style={{ maxWidth: '600px' }}>
                  <div className="position-relative">
                    <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-white-50" size={18} />
                    <input
                      type="text"
                      className="form-control bg-white bg-opacity-10 border-0 rounded-pill ps-5 text-white focus-none py-2"
                      placeholder="Buscar en tu colección..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <div className="position-relative group-status">
                    <div
                      className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-opacity-10 border ${status.status === 'OK' ? 'bg-success border-success text-success' :
                        status.status === 'EMPTY' ? 'bg-secondary border-secondary text-white-50' :
                          'bg-warning border-warning text-warning'
                        }`}
                      style={{ cursor: 'pointer' }}
                    >
                      <Monitor size={16} />
                      <span className="small fw-medium">
                        {status.status === 'EMPTY' ? "Sin bibliotecas" : `Fuentes: ${status.drives_online}/${status.total_drives}`}
                      </span>
                    </div>

                    {/* TOOLTIP DESPLEGABLE */}
                    {status.details && status.details.length > 0 && (
                      <div className="status-tooltip position-absolute end-0 mt-2 p-2 bg-dark border border-white border-opacity-10 rounded-3 shadow-lg" style={{ zIndex: 1050, width: '280px' }}>
                        <h6 className="x-small text-uppercase fw-bold text-white-50 px-2 mb-3 tracking-wider d-flex justify-content-between align-items-center">
                          Estado de Rutas
                          {loading && <RefreshCw size={12} className="animate-spin text-primary" />}
                        </h6>

                        <div className="d-flex flex-column gap-1 mb-3 overflow-auto" style={{ maxHeight: '250px' }}>
                          {status.details.map((detail, idx) => {
                            const driveLetter = detail.path.match(/^[a-zA-Z]:/);
                            const diskLabel = driveLetter ? driveLetter[0] : '/';
                            const folderName = detail.path.split(/[\\/]/).pop() || detail.path;

                            return (
                              <div key={idx} className="d-flex align-items-center justify-content-between gap-3 px-2 py-2 rounded hover-bg-white-5 border-bottom border-white border-opacity-5">
                                <div className="d-flex align-items-center gap-2 overflow-hidden">
                                  <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 font-monospace px-1" style={{ fontSize: '0.65rem' }}>
                                    {diskLabel}
                                  </span>
                                  <span className="x-small text-white text-opacity-75 text-truncate" title={detail.path} style={{ maxWidth: '140px' }}>
                                    {folderName}
                                  </span>
                                </div>
                                <span className={`x-small fw-bold ${detail.online ? 'text-success' : 'text-danger'} opacity-75`}>
                                  {detail.online ? '● Online' : '○ Offline'}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        <div className="border-top border-white border-opacity-10 pt-2 d-flex flex-column gap-2">
                          <button
                            className="btn btn-sm btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                            onClick={(e) => { e.stopPropagation(); fetchData(); }}
                            disabled={loading}
                          >
                            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                            <span className="fw-bold x-small tracking-wider">SINCRONIZAR</span>
                          </button>

                          <button
                            className="btn btn-sm btn-dark border border-white border-opacity-10 w-100 d-flex align-items-center justify-content-center gap-2 py-2"
                            onClick={(e) => { e.stopPropagation(); setIsSettingsOpen(true); }}
                          >
                            <Settings size={12} className="text-white-50" />
                            <span className="text-white-75 x-small tracking-wider">AJUSTES</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </nav>

            {/* --- CONTENIDO PRINCIPAL --- */}
            <main className="container-fluid p-4 flex-grow-1">
              {loading && movies.length === 0 ? (
                <div className="d-flex flex-column align-items-center justify-content-center mt-5">
                  <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
                  <p className="text-white-50">Escaneando bibliotecas...</p>
                </div>
              ) : filteredMovies.length > 0 ? (
                <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4">
                  {filteredMovies.map((movie) => (
                    <div className="col" key={movie.index}>
                      <MovieCard movie={movie} onRefresh={fetchData} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center mt-5 p-5 bg-white bg-opacity-5 rounded-4 border border-white border-opacity-10 border-dashed animate-fadeIn">
                  <AlertCircle size={48} className="text-white text-opacity-20 mb-3" />
                  <h3 className="text-black text-opacity-75 fw-bold tracking-tight">
                    No se encontró contenido
                  </h3>
                  <p className="text-black text-opacity-50 small mb-4 mx-auto" style={{ maxWidth: '300px' }}>
                    Tu biblioteca está vacía. Intenta con otro término de búsqueda o agrega nuevas carpetas en los ajustes.
                  </p>

                  <button
                    className="btn btn-primary px-4 py-2 rounded-pill fw-bold x-small shadow-sm d-inline-flex align-items-center gap-2"
                    onClick={() => setIsSettingsOpen(true)}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        ESCANEANDO...
                      </>
                    ) : (
                      <>
                        <Settings size={14} />
                        GESTIONAR RUTAS
                      </>
                    )}
                  </button>
                </div>

              )}
            </main>

            {/* --- FOOTER --- */}
            <footer className="py-3 text-center border-top border-white border-opacity-5 bg-black">
              <small className="x-small text-white-50 tracking-wider text-uppercase opacity-50">
                © 2026 Videoteca Local • {movies.length} Títulos detectados
              </small>
            </footer>
          </>
        )}

        {/* --- MODAL DE CONFIGURACIÓN --- */}
        <SettingsModal
          isOpen={isSettingsOpen}
          settings={settings}
          onClose={() => !isFirstStart && setIsSettingsOpen(false)} // Bloquea el cierre si es inicio inicial
          onSave={handleSaveSettings}
          isFirstStart={isFirstStart}
        />
      </div>
    </div >
  );
}

export default App;

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings } from 'lucide-react';
// import MovieCard from './components/MovieCard';
// import SettingsModal from './components/SettingsModal';
// import { movieService } from './services/api';

// function App() {
//   const [movies, setMovies] = useState([]);// Estado para todas las películas.
//   const [filteredMovies, setFilteredMovies] = useState([]);// Estado para las películas filtradas según búsqueda..
//   const [loading, setLoading] = useState(true);// Estado de carga.
//   const [searchTerm, setSearchTerm] = useState('');// Estado para el término de búsqueda.
//   const [status, setStatus] = useState({
//     status: 'EMPTY',
//     drives_online: 0,
//     total_drives: 0,
//     details: []
//   });

//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);// Estado para controlar el modal de configuración
//   const [settings, setSettings] = useState({ paths: [] });// Estado para las rutas configuradas
//   const [isFirstStart, setIsFirstStart] = useState(false);// Nuevo estado para detectar primera configuración

//   const loadInitialData = async () => {
//     const config = await movieService.getSettings();
//     setSettings(config);
//     if (config.isFirstStart) {
//       setIsFirstStart(true);
//       setIsSettingsOpen(true); // Abrimos el modal automáticamente
//     } else {
//       setIsFirstStart(false);
//       fetchData(); // Solo buscamos películas si ya hay rutas
//     }
//   };

//   const loadSettings = async () => {
//     const data = await movieService.getSettings();
//     setSettings(data);
//   };

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       const [movieData, healthRes] = await Promise.all([
//         movieService.getAll(),
//         axios.get('http://localhost:5000/api/health')
//       ]);

//       const safeMovieData = Array.isArray(movieData) ? movieData : [];
//       setMovies(safeMovieData);
//       setFilteredMovies(safeMovieData);
//       setStatus(healthRes.data);
//     } catch (error) {
//       console.error("Error cargando datos:", error);
//       setMovies([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSaveSettings = async (newPaths) => {
//     try {
//       // Aquí llamas a tu API para guardar
//       await movieService.saveSettings({ paths: newPaths });
//       setSettings({ paths: newPaths });
//       fetchData(); // Volvemos a escanear las carpetas con las nuevas rutas
//     } catch (error) {
//       console.error("Error al guardar rutas", error);
//     }
//   };

//   useEffect(() => {
//     loadInitialData();
//   }, []);

//   useEffect(() => {
//     loadSettings();
//     fetchData();
//   }, []);

//   useEffect(() => {
//     const loadSettings = async () => {
//       try {
//         // Asumiendo que tienes un endpoint para obtener las rutas configuradas
//         const response = await movieService.getSettings();
//         setSettings(response);
//       } catch (error) {
//         console.error("Error cargando configuración:", error);
//       }
//     };

//     fetchData(); // Carga películas
//     loadSettings(); // Carga rutas
//   }, []);

//   useEffect(() => {
//     if (!Array.isArray(movies)) return;

//     const results = movies.filter(movie => {
//       const cleanMovieName = (movie.name || '').replace(/[._-]/g, ' ').toLowerCase();
//       const cleanSearch = searchTerm.toLowerCase();
//       return cleanMovieName.includes(cleanSearch);
//     });

//     setFilteredMovies(results);
//   }, [searchTerm, movies]);

//   return (
//     <div className="app">
//       <div className="min-vh-100 bg-black text-white font-sans d-flex flex-column">
//         {/* --- NAVBAR --- */}
//         <nav className="navbar navbar-dark bg-dark bg-opacity-75 sticky-top backdrop-blur border-bottom border-secondary py-2">
//           <div className="container-fluid px-4">
//             <div className="d-flex align-items-center gap-2">
//               <Film className="text-primary" size={28} />
//               <span className="fs-4 fw-bold tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
//             </div>
//             <div className="flex-grow-1 mx-4 d-none d-md-block" style={{ maxWidth: '600px' }}>
//               <div className="position-relative">
//                 <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
//                 <input
//                   type="text"
//                   className="form-control bg-black border-secondary ps-5 text-white"
//                   placeholder="Buscar en tu colección..."
//                   value={searchTerm}
//                   onChange={(e) => setSearchTerm(e.target.value)}
//                 />
//               </div>
//             </div>
//             <div className="d-flex align-items-center gap-3">
//               {/* --- INDICADOR DE ESTADO CON TOOLTIP --- */}
//               <div className="position-relative group-status">
//                 <div
//                   className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-opacity-10 border ${status.status === 'OK' ? 'bg-success border-success text-success' :
//                     status.status === 'EMPTY' ? 'bg-secondary border-secondary text-muted' :
//                       'bg-warning border-warning text-warning'
//                     }`}
//                   style={{ cursor: 'pointer' }}
//                 >
//                   <Monitor size={16} />
//                   <span className="small fw-medium">
//                     {status.status === 'EMPTY' ? "Sin bibliotecas" : `Fuentes: ${status.drives_online}/${status.total_drives}`}
//                   </span>
//                 </div>
//                 {/* TOOLTIP DESPLEGABLE AL HOVER */}
//                 {status.details && status.details.length > 0 && (
//                   <div className="status-tooltip position-absolute end-0 mt-2 p-2 bg-dark border border-white border-opacity-10 rounded-3 shadow-lg">
//                     <h6 className="x-small text-uppercase fw-bold text-white text-opacity-50 px-2 mb-3 tracking-wider d-flex justify-content-between align-items-center">
//                       Estado de Rutas
//                       {loading && <RefreshCw size={12} className="animate-spin text-primary" />}
//                     </h6>

//                     <div className="d-flex flex-column gap-1 mb-3 overflow-auto" style={{ maxHeight: '250px' }}>
//                       {status.details.map((detail, idx) => {
//                         const driveLetter = detail.path.match(/^[a-zA-Z]:/);
//                         const diskLabel = driveLetter ? driveLetter[0] : '/';
//                         const folderName = detail.path.split(/[\\/]/).pop() || detail.path;

//                         return (
//                           <div key={idx} className="d-flex align-items-center justify-content-between gap-3 px-2 py-2 rounded hover-bg-white-5 border-bottom border-white border-opacity-10">
//                             <div className="d-flex align-items-center gap-2 overflow-hidden">
//                               <span className="badge bg-info bg-opacity-10 text-info border border-info border-opacity-25 font-monospace px-1" style={{ fontSize: '0.65rem' }}>
//                                 {diskLabel}
//                               </span>
//                               <span className="x-small text-white text-opacity-75 text-truncate" title={detail.path} style={{ maxWidth: '140px' }}>
//                                 {folderName}
//                               </span>
//                             </div>
//                             <span className={`x-small fw-bold ${detail.online ? 'text-success' : 'text-danger'} opacity-75`}>
//                               {detail.online ? '● Online' : '○ Offline'}
//                             </span>
//                           </div>
//                         );
//                       })}
//                     </div>

//                     <div className="border-top border-white border-opacity-10 pt-2 d-flex flex-column gap-2">
//                       <button
//                         className="btn btn-sm btn-primary w-100 d-flex align-items-center justify-content-center gap-2 py-2"
//                         onClick={(e) => { e.stopPropagation(); fetchData(); }}
//                         disabled={loading}
//                       >
//                         <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
//                         <span className="fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>SINCRONIZAR CONTENIDO</span>
//                       </button>

//                       <button
//                         className="btn btn-sm btn-dark border-white border-opacity-25 w-100 d-flex align-items-center justify-content-center gap-2 py-2"
//                         onClick={(e) => { e.stopPropagation(); setIsSettingsOpen(true); }}
//                       >
//                         <Settings size={12} className="text-white text-opacity-50" />
//                         <span className="text-white text-opacity-75" style={{ fontSize: '0.7rem', letterSpacing: '0.5px' }}>GESTIONAR BIBLIOTECAS</span>
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </nav>
//         {/* --- CONTENIDO PRINCIPAL --- */}
//         <main className="container-fluid p-4 flex-grow-1">
//           {loading && movies.length === 0 ? (
//             <div className="d-flex flex-column align-items-center justify-content-center mt-5">
//               <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
//               <p className="text-muted">Analizando archivos...</p>
//             </div>
//           ) : filteredMovies.length > 0 ? (
//             <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4">
//               {filteredMovies.map((movie) => (
//                 <div className="col" key={movie.index}>
//                   <MovieCard movie={movie} onRefresh={fetchData} />
//                 </div>
//               ))}
//             </div>
//           ) : (
//             <div className="text-center mt-5 p-5 bg-dark rounded-4 border border-secondary border-dashed border-opacity-25">
//               <AlertCircle size={48} className="text-muted mb-3" />
//               <h3 className="text-white-50">No hay contenido disponible</h3>
//               <p className="text-muted small">Agrega carpetas con videos desde los ajustes.</p>
//               <button className="btn btn-sm btn-outline-primary mt-2" onClick={() => setIsSettingsOpen(true)}>
//                 Abrir Configuración
//               </button>
//             </div>
//           )}
//         </main>

//         <footer className="py-3 text-center text-muted border-top border-secondary border-opacity-10 bg-dark bg-opacity-25">
//           <small className="x-small">© 2026 Videoteca Local • {movies.length} Títulos detectados</small>
//         </footer>

//         <SettingsModal
//           isOpen={isSettingsOpen}
//           settings={settings} // El estado que ya tenías con las rutas
//           onClose={() => setIsSettingsOpen(false)}
//           onSave={handleSaveSettings}
//         />
//       </div>
//     </div>
//   );
// }

// export default App;
