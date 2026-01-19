import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings } from 'lucide-react';
import MovieCard from './components/MovieCard';
import SettingsModal from './components/SettingsModal';
import { movieService } from './services/api';

function App() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState({
    status: 'EMPTY',
    drives_online: 0,
    total_drives: 0,
    details: []
  });

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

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
      console.error("Error cargando datos:", error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (newPaths) => {
    try {
      setLoading(true);
      await axios.post('http://localhost:5000/api/settings', { paths: newPaths });
      setIsSettingsOpen(false);
      setSearchTerm('');
      await fetchData();
    } catch (err) {
      alert("Error al actualizar la biblioteca");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
    <div className="min-vh-100 bg-black text-white font-sans d-flex flex-column">
      {/* --- NAVBAR --- */}
      <nav className="navbar navbar-dark bg-dark bg-opacity-75 sticky-top backdrop-blur border-bottom border-secondary py-2">
        <div className="container-fluid px-4">
          <div className="d-flex align-items-center gap-2">
            <Film className="text-primary" size={28} />
            <span className="fs-4 fw-bold tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
          </div>

          <div className="flex-grow-1 mx-4 d-none d-md-block" style={{ maxWidth: '600px' }}>
            <div className="position-relative">
              <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
              <input
                type="text"
                className="form-control bg-black border-secondary ps-5 text-white"
                placeholder="Buscar en tu colección..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="d-flex align-items-center gap-3">

            {/* --- INDICADOR DE ESTADO CON TOOLTIP --- */}
            <div className="position-relative group-status">
              <div
                className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-opacity-10 border ${status.status === 'OK' ? 'bg-success border-success text-success' :
                    status.status === 'EMPTY' ? 'bg-secondary border-secondary text-muted' :
                      'bg-warning border-warning text-warning'
                  }`}
                style={{ cursor: 'pointer' }}
              >
                <Monitor size={16} />
                <span className="small fw-medium">
                  {status.status === 'EMPTY' ? "Sin bibliotecas" : `Fuentes: ${status.drives_online}/${status.total_drives}`}
                </span>
              </div>

              {/* TOOLTIP DESPLEGABLE AL HOVER */}
              {status.details && status.details.length > 0 && (
                <div className="status-tooltip position-absolute end-0 mt-2 p-2 bg-dark border border-secondary rounded shadow-lg">
                  <h6 className="x-small text-uppercase fw-bold text-muted px-2 mb-2 d-flex justify-content-between">
                    Estado de Rutas
                    {loading && <RefreshCw size={12} className="animate-spin" />}
                  </h6>
                  <div className="d-flex flex-column gap-1 mb-2 overflow-auto" style={{ maxHeight: '250px' }}>
                    {status.details.map((detail, idx) => {
                      // Extraemos el disco (ej: "C:" o "D:")
                      const driveLetter = detail.path.match(/^[a-zA-Z]:/);
                      const diskLabel = driveLetter ? driveLetter[0] : '/';
                      const folderName = detail.path.split(/[\\/]/).pop() || detail.path;

                      return (
                        <div key={idx} className="d-flex align-items-center justify-content-between gap-3 px-2 py-2 rounded hover-bg-black border-bottom border-secondary border-opacity-10">
                          <div className="d-flex align-items-center gap-2 overflow-hidden">
                            {/* Etiqueta del Disco */}
                            <span className="badge bg-secondary bg-opacity-50 text-info font-monospace" style={{ fontSize: '0.6rem' }}>
                              {diskLabel}
                            </span>
                            {/* Nombre de la Carpeta */}
                            <span className="x-small text-truncate text-white" title={detail.path} style={{ maxWidth: '140px' }}>
                              {folderName}
                            </span>
                          </div>

                          {/* Estado Online/Offline */}
                          <span className={`badge rounded-pill ${detail.online ? 'bg-success' : 'bg-danger'} bg-opacity-25 ${detail.online ? 'text-success' : 'text-danger'}`} style={{ fontSize: '0.6rem' }}>
                            {detail.online ? '● Online' : '○ Offline'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-top border-secondary pt-2">
                    <button
                      className="btn btn-sm btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                      onClick={(e) => { e.stopPropagation(); fetchData(); }}
                      disabled={loading}
                    >
                      <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                      <span style={{ fontSize: '0.7rem' }}>Sincronizar Bibliotecas</span>
                    </button>
                  </div>
                </div>
              )}

              {/* {status.details && status.details.length > 0 && (
                <div className="status-tooltip position-absolute end-0 mt-2 p-2 bg-dark border border-secondary rounded shadow-lg">
                  <h6 className="x-small text-uppercase fw-bold text-muted px-2 mb-2 d-flex justify-content-between">
                    Estado de Rutas
                    {loading && <RefreshCw size={12} className="animate-spin" />}
                  </h6>
                  <div className="d-flex flex-column gap-1 mb-2 overflow-auto" style={{maxHeight: '200px'}}>
                    {status.details.map((detail, idx) => (
                      <div key={idx} className="d-flex align-items-center justify-content-between gap-3 px-2 py-1 rounded hover-bg-black">
                        <span className="x-small text-truncate text-white-50" title={detail.path} style={{maxWidth: '160px'}}>
                          {detail.path.split(/[\\/]/).pop() || detail.path}
                        </span>
                        <span className={`badge rounded-pill ${detail.online ? 'bg-success' : 'bg-danger'} bg-opacity-25 ${detail.online ? 'text-success' : 'text-danger'}`} style={{ fontSize: '0.6rem' }}>
                          {detail.online ? 'Online' : 'Offline'}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="border-top border-secondary pt-2">
                    <button 
                      className="btn btn-sm btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                      onClick={(e) => { e.stopPropagation(); fetchData(); }}
                      disabled={loading}
                    >
                      <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                      <span style={{fontSize: '0.7rem'}}>Re-escanear todo</span>
                    </button>
                  </div>
                </div>
              )} */}
            </div>

            {/* BOTÓN CONFIGURACIÓN */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="btn btn-outline-primary btn-sm rounded-circle p-2"
              title="Configurar carpetas"
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="container-fluid p-4 flex-grow-1">
        {loading && movies.length === 0 ? (
          <div className="d-flex flex-column align-items-center justify-content-center mt-5">
            <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
            <p className="text-muted">Analizando archivos...</p>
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
          <div className="text-center mt-5 p-5 bg-dark rounded-4 border border-secondary border-dashed border-opacity-25">
            <AlertCircle size={48} className="text-muted mb-3" />
            <h3 className="text-white-50">No hay contenido disponible</h3>
            <p className="text-muted small">Agrega carpetas con videos desde los ajustes.</p>
            <button className="btn btn-sm btn-outline-primary mt-2" onClick={() => setIsSettingsOpen(true)}>
              Abrir Configuración
            </button>
          </div>
        )}
      </main>

      <footer className="py-3 text-center text-muted border-top border-secondary border-opacity-10 bg-dark bg-opacity-25">
        <small className="x-small">© 2026 Videoteca Local • {movies.length} Títulos detectados</small>
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default App;

// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// // Añadimos Settings a la lista de iconos
// import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings } from 'lucide-react';
// import MovieCard from './components/MovieCard';
// // Importamos el nuevo modal que creamos
// import SettingsModal from './components/SettingsModal';
// import { movieService } from './services/api';

// function App() {
//   const [movies, setMovies] = useState([]);
//   const [filteredMovies, setFilteredMovies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [status, setStatus] = useState({ drives_online: 0, total_drives: 0 });

//   // --- NUEVO ESTADO PARA CONFIGURACIÓN ---
//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       // Pedimos películas y estado de discos al mismo tiempo
//       const [movieData, healthRes] = await Promise.all([
//         movieService.getAll(),
//         axios.get('http://localhost:5000/api/health')
//       ]);

//       setMovies(movieData);
//       setFilteredMovies(movieData);
//       setStatus(healthRes.data); // <--- Aquí se actualiza el Navbar
//     } catch (error) {
//       console.error("Error:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // const fetchData = async () => {
//   //   try {
//   //     setLoading(true);
//   //     const movieData = await movieService.getAll();

//   //     // Si movieData no es un array (ej: viene un error del servidor), usamos []
//   //     const safeData = Array.isArray(movieData) ? movieData : [];

//   //     setMovies(safeData);
//   //     setFilteredMovies(safeData);

//   //     // Cargar health por separado para que no bloquee las películas
//   //     axios.get('http://localhost:5000/api/health')
//   //       .then(res => setStatus(res.data))
//   //       .catch(e => console.error("Error en health:", e));

//   //   } catch (error) {
//   //     console.error("Error al cargar datos:", error);
//   //     setMovies([]); // Resetear a array vacío en caso de error
//   //     setFilteredMovies([]);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };

//   console.log("Tipo de datos en movies:", typeof movies, movies);

//   // --- NUEVA FUNCIÓN PARA GUARDAR RUTAS ---
//   // const handleSaveSettings = async (newPaths) => {
//   //   try {
//   //     await axios.post('http://localhost:5000/api/settings', { paths: newPaths });
//   //     setIsSettingsOpen(false);
//   //     fetchData(); // Refresca la biblioteca tras cambiar las rutas
//   //   } catch (err) {
//   //     alert("Error al guardar rutas");
//   //     console.error(err);
//   //   }
//   // };

//   const handleSaveSettings = async (newPaths) => {
//     try {
//       setLoading(true); // Muestra el spinner de carga
//       // 1. Guardar
//       await axios.post('http://localhost:5000/api/settings', { paths: newPaths });

//       // 2. Cerrar modal
//       setIsSettingsOpen(false);

//       // 3. Limpiar búsqueda para evitar filtros raros
//       setSearchTerm('');

//       // 4. Pedir datos nuevos al servidor
//       // El servidor ejecutará buildIndex() con las nuevas rutas
//       await fetchData();

//     } catch (err) {
//       alert("Error al actualizar la biblioteca");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, []);

//   useEffect(() => {
//     // Verificamos que 'movies' exista y sea realmente un Array
//     if (!Array.isArray(movies)) {
//       setFilteredMovies([]);
//       return;
//     }

//     const results = movies.filter(movie => {
//       // Usamos el encadenamiento opcional ?. por si movie.name es null
//       const cleanMovieName = (movie.name || '').replace(/[._-]/g, ' ').toLowerCase();
//       const cleanSearch = searchTerm.toLowerCase();
//       return cleanMovieName.includes(cleanSearch);
//     });

//     setFilteredMovies(results);
//   }, [searchTerm, movies]);

//   // useEffect(() => {
//   //   const results = movies.filter(movie => {
//   //     const cleanMovieName = movie.name.replace(/[._-]/g, ' ').toLowerCase();
//   //     const cleanSearch = searchTerm.toLowerCase();
//   //     return cleanMovieName.includes(cleanSearch);
//   //   });
//   //   setFilteredMovies(results);
//   // }, [searchTerm, movies]);

//   return (
//     <div className="min-vh-100 bg-black text-white font-sans">
//       {/* --- NAVBAR --- */}
//       <nav className="navbar navbar-dark bg-dark bg-opacity-75 sticky-top backdrop-blur border-bottom border-secondary">
//         <div className="container-fluid px-4">
//           <div className="d-flex align-items-center gap-2">
//             <Film className="text-primary" size={32} />
//             <span className="fs-4 fw-bold tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
//           </div>

//           <div className="flex-grow-1 mx-4 d-none d-md-block" style={{ maxWidth: '600px' }}>
//             <div className="position-relative">
//               <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
//               <input
//                 type="text"
//                 className="form-control bg-black border-secondary ps-5 text-white"
//                 placeholder="Buscar en tu colección..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//               />
//             </div>
//           </div>

//           <div className="d-flex align-items-center gap-3">
//             {/* --- INDICADOR DE ESTADO CON TOOLTIP DE DETALLES --- */}
//             <div className="position-relative group-status">
//               <div
//                 className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-opacity-10 border cursor-help ${status.status === 'OK' ? 'bg-success border-success text-success' :
//                   status.status === 'EMPTY' ? 'bg-secondary border-secondary text-muted' :
//                     'bg-warning border-warning text-warning'
//                   }`}
//                 style={{ cursor: 'pointer' }}
//               >
//                 <Monitor size={16} />
//                 <span className="small fw-medium">
//                   {status.status === 'EMPTY' ? "Sin bibliotecas" : `Fuentes: ${status.drives_online}/${status.total_drives}`}
//                 </span>
//               </div>

//               {/* TOOLTIP / LISTA DESPLEGABLE (Solo se muestra si hay rutas) */}
//               {status.paths && status.paths.length > 0 && (
//                 <div className="status-tooltip position-absolute end-0 mt-2 p-2 bg-dark border 
//                   border-secondary rounded shadow-lg"
//                   style={{ zIndex: 3000, minWidth: '250px', display: 'none' }}>
//                   <h6 className="x-small text-uppercase fw-bold text-muted px-2 mb-2">Estado de Rutas</h6>
//                   <div className="d-flex flex-column gap-1">

//                     {status.details.map((detail, idx) => (
//                       <div key={idx} className="d-flex align-items-center justify-content-between gap-3 px-2 py-1 rounded hover-bg-black">
//                         <span className="x-small text-truncate text-white-50" title={detail.path}>
//                           {detail.path.split(('\\').pop() || detail.path)}
//                         </span>
//                         <span className={`badge rounded-pill ${detail.online ? 'bg-success' : 'bg-danger'} bg-opacity-25 ${detail.online ? 'text-success' : 'text-danger'}`} style={{ fontSize: '0.65rem' }}>
//                           {detail.online ? 'Online' : 'Offline'}
//                         </span>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//             {/* --- INDICADOR DE ESTADO DINÁMICO --- */}
//             {/* <div
//               className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-opacity-10 border ${status.status === 'OK' ? 'bg-success border-success text-success' :
//                   status.status === 'EMPTY' ? 'bg-secondary border-secondary text-muted' :
//                     'bg-warning border-warning text-warning'
//                 }`}
//               title={status.status === 'WARNING' ? "Algunas carpetas no están accesibles" : "Estado de bibliotecas"}
//             >
//               <Monitor size={16} />
//               <span className="small fw-medium">
//                 {status.status === 'EMPTY' ? (
//                   "Sin bibliotecas"
//                 ) : (
//                   `Fuentes: ${status.drives_online}/${status.total_drives}`
//                 )}
//               </span>
//             </div> */}
//             {/* <div className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill ${status.status === 'OK' ? 'bg-success' : 'bg-warning'} bg-opacity-10 border border-${status.status === 'OK' ? 'success' : 'warning'}`}>
//               <Monitor size={16} className={status.status === 'OK' ? 'text-success' : 'text-warning'} />
//               <span className="small fw-medium">
//                 Discos: {status.drives_online}/{status.total_drives}
//               </span>
//             </div> */}

//             {/* BOTÓN DE ACTUALIZAR */}
//             <button
//               onClick={fetchData}
//               className="btn btn-outline-secondary btn-sm rounded-circle p-2"
//               title="Actualizar biblioteca"
//             >
//               <RefreshCw size={18} />
//             </button>

//             {/* --- NUEVO BOTÓN DE CONFIGURACIÓN --- */}
//             <button
//               onClick={() => setIsSettingsOpen(true)}
//               className="btn btn-outline-primary btn-sm rounded-circle p-2 ms-1"
//               title="Configurar carpetas"
//             >
//               <Settings size={18} />
//             </button>
//           </div>
//         </div>
//       </nav>

//       <main className="container-fluid p-4">
//         {loading ? (
//           <div className="d-flex flex-column align-items-center justify-content-center mt-5">
//             <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
//             <p className="text-muted">Escaneando biblioteca de medios...</p>
//           </div>
//         ) : filteredMovies.length > 0 ? (
//           <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4">
//             {filteredMovies.map((movie) => (
//               <div className="col" key={movie.index}>
//                 <MovieCard
//                   movie={movie}
//                   onRefresh={fetchData}
//                 />
//               </div>
//             ))}
//           </div>
//         ) : (
//           <div className="text-center mt-5 p-5 bg-dark rounded-4 border border-secondary border-dashed">
//             <AlertCircle size={48} className="text-muted mb-3" />
//             <h3 className="text-white-50">No se encontraron archivos</h3>
//             <p className="text-muted">Configura las rutas de tus carpetas usando el botón de engranaje.</p>
//           </div>
//         )}
//       </main>

//       <footer className="mt-auto py-4 text-center text-muted border-top border-secondary border-opacity-25">
//         <small>© 2026 Videoteca Local Server • {movies.length} Títulos indexados</small>
//       </footer>

//       {/* --- NUEVO COMPONENTE MODAL DE CONFIGURACIÓN --- */}
//       <SettingsModal
//         isOpen={isSettingsOpen}
//         onClose={() => setIsSettingsOpen(false)}
//         onSave={handleSaveSettings}
//       />
//     </div>
//   );
// }

// export default App;



// // import React, { useState, useEffect } from 'react';
// // import axios from 'axios';
// // import { Search, Film, Monitor, RefreshCw, AlertCircle } from 'lucide-react';
// // import MovieCard from './components/MovieCard';
// // import { movieService } from './services/api';

// // function App() {
// //   const [movies, setMovies] = useState([]);          // Lista maestra (original)
// //   const [filteredMovies, setFilteredMovies] = useState([]); // Lista para mostrar/filtrar
// //   const [loading, setLoading] = useState(true);
// //   const [searchTerm, setSearchTerm] = useState('');
// //   const [status, setStatus] = useState({ drives_online: 0, total_drives: 0 });

// //   // 1. Cargar datos iniciales (Películas y Estado de Discos)
// //   const fetchData = async () => {
// //     try {
// //       setLoading(true);
// //       const [movieData, healthData] = await Promise.all([
// //         movieService.getAll(),
// //         axios.get('http://localhost:5000/api/health').then(res => res.data)
// //       ]);

// //       setMovies(movieData);
// //       setFilteredMovies(movieData);
// //       setStatus(healthData);
// //     } catch (error) {
// //       console.error("Error al cargar datos:", error);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchData();
// //   }, []);

// //   // 2. Lógica de Filtrado (Buscador)
// //   useEffect(() => {
// //     const results = movies.filter(movie => {
// //       // Normalizamos: quitamos puntos/guiones y pasamos a minúsculas
// //       const cleanMovieName = movie.name.replace(/[._-]/g, ' ').toLowerCase();
// //       const cleanSearch = searchTerm.toLowerCase();

// //       return cleanMovieName.includes(cleanSearch);
// //     });
// //     setFilteredMovies(results);
// //   }, [searchTerm, movies]);

// //   // useEffect(() => {
// //   //   const results = movies.filter(movie =>
// //   //     movie.name.toLowerCase().includes(searchTerm.toLowerCase())
// //   //   );
// //   //   setFilteredMovies(results);
// //   // }, [searchTerm, movies]);

// //   return (
// //     <div className="min-vh-100 bg-black text-white font-sans">
// //       {/* --- NAVBAR --- */}
// //       <nav className="navbar navbar-dark bg-dark bg-opacity-75 sticky-top backdrop-blur border-bottom border-secondary">
// //         <div className="container-fluid px-4">
// //           <div className="d-flex align-items-center gap-2">
// //             <Film className="text-primary" size={32} />
// //             <span className="fs-4 fw-bold tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
// //           </div>

// //           <div className="flex-grow-1 mx-4 d-none d-md-block" style={{ maxWidth: '600px' }}>
// //             <div className="position-relative">
// //               <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
// //               <input
// //                 type="text"
// //                 className="form-control bg-black border-secondary ps-5 text-white"
// //                 placeholder="Buscar en tu colección..."
// //                 value={searchTerm}
// //                 onChange={(e) => setSearchTerm(e.target.value)}
// //               />
// //             </div>
// //           </div>

// //           <div className="d-flex align-items-center gap-3">
// //             <div className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill ${status.status === 'OK' ? 'bg-success' : 'bg-warning'} bg-opacity-10 border border-${status.status === 'OK' ? 'success' : 'warning'}`}>
// //               <Monitor size={16} className={status.status === 'OK' ? 'text-success' : 'text-warning'} />
// //               <span className="small fw-medium">
// //                 Discos: {status.drives_online}/{status.total_drives}
// //               </span>
// //             </div>
// //             <button
// //               onClick={fetchData}
// //               className="btn btn-outline-secondary btn-sm rounded-circle p-2"
// //               title="Actualizar biblioteca"
// //             >
// //               <RefreshCw size={18} />
// //             </button>
// //           </div>
// //         </div>
// //       </nav>

// //       {/* --- CONTENIDO PRINCIPAL --- */}
// //       <main className="container-fluid p-4">
// //         {loading ? (
// //           <div className="d-flex flex-column align-items-center justify-content-center mt-5">
// //             <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
// //             <p className="text-muted">Escaneando biblioteca de medios...</p>
// //           </div>
// //         ) : filteredMovies.length > 0 ? (
// //           <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4">
// //             {filteredMovies.map((movie) => (
// //               <div className="col" key={movie.index}>
// //                 <MovieCard
// //                   movie={movie}
// //                   onRefresh={fetchData} // Importante para que el modal refresque App.jsx
// //                 />
// //               </div>
// //             ))}
// //           </div>
// //         ) : (
// //           <div className="text-center mt-5 p-5 bg-dark rounded-4 border border-secondary border-dashed">
// //             <AlertCircle size={48} className="text-muted mb-3" />
// //             <h3 className="text-white-50">No se encontraron archivos</h3>
// //             <p className="text-muted">Asegúrate de que las rutas en el archivo .env sean correctas.</p>
// //           </div>
// //         )}
// //       </main>

// //       {/* --- FOOTER --- */}
// //       <footer className="mt-auto py-4 text-center text-muted border-top border-secondary border-opacity-25">
// //         <small>© 2026 Videoteca Local Server • {movies.length} Títulos indexados</small>
// //       </footer>
// //     </div>
// //   );
// // }

// // export default App;




