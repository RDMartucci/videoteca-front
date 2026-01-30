// // // // videoteca2Front/src/App.jsx
import React, { useCallback, useEffect, useState } from 'react';
import MovieCard from './components/MovieCard';
import MovieInfoModal from './components/MovieInfoModal';
import SettingsModal from './components/SettingsModal';
import { movieService } from './services/api';
import { Search, Film, RefreshCw, Settings, PlusCircle, AlertCircle } from 'lucide-react';

function App() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);

  const [settingsState, setSettingsState] = useState({ paths: [] });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFirstStart, setIsFirstStart] = useState(false);

  const refreshData = useCallback(async (deep = false) => {
    if (deep) {
      setIsScanning(true);
      await movieService.scanLibrary();
    }
    console.log("🔄 Refrescando datos de películas...:(deep:", deep, ")");

    const data = await movieService.getAll();
    console.log("✅ Datos actualizados:", data);

    setMovies(data);
    setFilteredMovies(data);
    setIsScanning(false);
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      const config = await movieService.getSettings();
      setSettingsState(config || { paths: [] });

      const noPaths = !config?.paths || config.paths.length === 0;
      const first = Boolean(config?.isFirstStart) || noPaths;
      setIsFirstStart(first);

      // Primer inicio: mostramos pantalla de bienvenida + botón para configurar.
      // No abrimos el modal automáticamente para que el usuario entienda qué pasa.
      if (!first) {
        await refreshData(false);
      } else {
        setMovies([]);
        setFilteredMovies([]);
      }
    } catch (_e) {
      // Si el server está caído o no responde, mostramos el estado vacío.
      setIsFirstStart(true);
      setSettingsState({ paths: [] });
      setMovies([]);
      setFilteredMovies([]);
    } finally {
      setLoading(false);
    }
  }, [refreshData]);

  const handleSaveSettings = async (paths) => {
    setIsScanning(true);
    try {
      await movieService.saveSettings(paths);
      setSettingsState({ paths, isFirstStart: false });
      setIsFirstStart(false);
      setIsSettingsOpen(false);
      await refreshData(true);
    } finally {
      setIsScanning(false);
    }
  };

  useEffect(() => { loadInitialData(); }, [loadInitialData]);

  useEffect(() => {
    const q = (searchTerm || '').toLowerCase();
    setFilteredMovies(
      movies.filter((m) => ((m?.name || '')).toLowerCase().includes(q))
    );
  }, [searchTerm, movies]);

  const showEmptyState = !loading && filteredMovies.length === 0;

  return (
    <div className="min-vh-100 bg-black text-white">
      <nav className="navbar navbar-dark p-4 border-bottom border-secondary border-opacity-25">
        <div className="container-fluid">
          <div className="d-flex align-items-center gap-3">
            <Film className="text-primary" />
            <span className="fw-bold fs-4">VIDEO<span className="text-primary">TECA</span></span>

            <button
              className={`btn btn-sm rounded-pill ${isScanning ? 'btn-warning' : 'btn-outline-primary'}`}
              onClick={() => refreshData(true)}
              disabled={isScanning || isFirstStart}
              title={isFirstStart ? 'Configura rutas para escanear' : 'Escanear / refrescar'}
            >
              <RefreshCw size={14} className={`me-2 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Escaneando…' : 'Actualizar'}
            </button>

            <button
              className="btn btn-outline-light btn-sm rounded-pill"
              onClick={() => setIsSettingsOpen(true)}
              title="Configurar rutas"
            >
              <Settings size={14} className="me-2" />
              Rutas
            </button>
          </div>

          <div className="flex-grow-1 mx-5 position-relative" style={{ maxWidth: '500px' }}>
            <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 opacity-50" size={16} />
            <input
              className="form-control bg-dark border-secondary rounded-pill ps-5 text-white"
              placeholder="Buscar…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              disabled={isFirstStart || loading}
            />
          </div>
        </div>
      </nav>

      <main className="p-4">
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center animate-fadeIn">
            <div className="spinner-border text-primary mb-3" role="status" />
            <div className="text-white-75">Conectando con tu servidor…</div>
            <div className="text-white-50 x-small mt-2">Si tarda demasiado, verifica que `videoteca3server` esté corriendo.</div>
          </div>
        ) : showEmptyState ? (
          <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
            <div className="text-center animate-fadeIn" style={{ maxWidth: 720 }}>
              <div
                className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-circle border border-white border-opacity-10"
                style={{ width: 96, height: 96, background: 'rgba(255,255,255,0.04)' }}
              >
                {isFirstStart ? <PlusCircle size={44} className="text-primary" /> : <AlertCircle size={44} className="text-warning" />}
              </div>

              <h1 className="fw-bold mb-2" style={{ letterSpacing: '-0.02em' }}>
                {isFirstStart ? 'Tu biblioteca está vacía' : 'No hay títulos para mostrar'}
              </h1>
              <p className="text-white-50 mb-4">
                {isFirstStart
                  ? 'Configura las carpetas donde están tus películas y escaneamos automáticamente para armar tu catálogo.'
                  : 'Prueba agregando rutas nuevas o ejecutando un escaneo. Si ya configuraste rutas, revisa que estén accesibles.'}
              </p>

              <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
                <button className="btn btn-primary btn-lg rounded-pill px-4 fw-bold" onClick={() => setIsSettingsOpen(true)}>
                  <Settings className="me-2" size={18} />
                  Configurar rutas
                </button>
                {!isFirstStart && (
                  <button className="btn btn-outline-light btn-lg rounded-pill px-4" onClick={() => refreshData(true)} disabled={isScanning}>
                    <RefreshCw className={`me-2 ${isScanning ? 'animate-spin' : ''}`} size={18} />
                    Escanear ahora
                  </button>
                )}
              </div>

              <div className="text-white-50 x-small mt-4">
                Rutas configuradas: <b className="text-white">{settingsState?.paths?.length || 0}</b>
              </div>
            </div>
          </div>
        ) : (
          <div className="row row-cols-2 row-cols-md-4 row-cols-lg-6 g-4">
            {filteredMovies.map(movie => (
              <div className="col" key={movie?.index ?? movie?.path ?? movie?.name}>
                <MovieCard
                  movie={movie}
                  onPlay={() => movieService.play(movie.index)}
                  onInfo={() => { setSelectedMovie(movie); setIsInfoOpen(true); }}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settingsState}
        onClose={() => !isFirstStart && setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        isFirstStart={isFirstStart}
      />

      {isInfoOpen && selectedMovie && (
        <MovieInfoModal
          isOpen={isInfoOpen}
          movie={selectedMovie}
          onClose={() => setIsInfoOpen(false)}
          onPlay={() => movieService.play(selectedMovie.index)}
          onRefresh={() => refreshData(false)}
        />
      )}
    </div>
  );
}

export default App;



// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings, PlusCircle } from 'lucide-react';
// import MovieCard from './components/MovieCard';
// import SettingsModal from './components/SettingsModal';
// import MovieInfoModal from './components/MovieInfoModal';
// import FixMatchModal from './components/FixMatchModal'; // Asegúrate que el nombre del archivo sea este
// import { movieService } from './services/api';

// function App() {
//   // --- ESTADOS DE DATOS ---
//   const [movies, setMovies] = useState([]);
//   const [filteredMovies, setFilteredMovies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isScanning, setIsScanning] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
  
//   // --- ESTADOS DE MODALES ---
//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);
//   const [isInfoOpen, setIsInfoOpen] = useState(false);
//   const [isFixMatchOpen, setIsFixMatchOpen] = useState(false);
//   const [selectedMovie, setSelectedMovie] = useState(null);

//   // --- ESTADOS DE CONFIGURACIÓN Y SALUD ---
//   const [settings, setSettings] = useState({ paths: [] });
//   const [isFirstStart, setIsFirstStart] = useState(false);
//   const [status, setStatus] = useState({ status: 'EMPTY', drives_online: 0, total_drives: 0, details: [] });

//   // Carga inicial: Configuración y datos
//   const loadInitialData = async () => {
//     try {
//       setLoading(true);
//       const config = await movieService.getSettings();
//       setSettings(config);

//       if (config.isFirstStart || !config.paths || config.paths.length === 0) {
//         setIsFirstStart(true);
//         setIsSettingsOpen(true);
//       } else {
//         setIsFirstStart(false);
//         await refreshData(false);
//       }
//     } catch (error) {
//       console.error("Error cargando configuración:", error);
//       setIsFirstStart(true);
//       setIsSettingsOpen(true);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Refrescar biblioteca
//   const refreshData = async (deepScan = false) => {
//     if (deepScan) setIsScanning(true);
//     try {
//       if (deepScan) {
//         await movieService.scanLibrary();
//       }
      
//       const movieData = await movieService.getAll();
//       const healthRes = await axios.get('http://localhost:5000/api/health').catch(() => ({ data: status }));

//       setMovies(movieData);
//       setFilteredMovies(movieData);
//       setStatus(healthRes.data);
      
//       if (movieData.length > 0) setIsFirstStart(false);
//     } catch (error) {
//       console.error("Error al refrescar la biblioteca:", error);
//     } finally {
//       setIsScanning(false);
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadInitialData();
//   }, []);

//   // Buscador en tiempo real
//   useEffect(() => {
//     const results = movies.filter(m => 
//       (m.name || '').toLowerCase().includes(searchTerm.toLowerCase())
//     );
//     setFilteredMovies(results);
//   }, [searchTerm, movies]);

//   // --- MANEJADORES DE ACCIONES ---
//   const handleOpenInfo = (movie) => {
//     setSelectedMovie(movie);
//     setIsInfoOpen(true);
//   };

//   const handleOpenFixMatch = (movie) => {
//     setSelectedMovie(movie);
//     setIsFixMatchOpen(true);
//   };

//   const handlePlayMovie = async (index) => {
//     try {
//       await movieService.play(index);
//     } catch (error) {
//       console.error("Error al reproducir:", error);
//     }
//   };

//   const handleSaveSettings = async (newPaths) => {
//     try {
//       setIsScanning(true);
//       await movieService.saveSettings(newPaths);
//       setSettings({ paths: newPaths, isFirstStart: false });
//       setIsFirstStart(false);
//       setIsSettingsOpen(false);
//       await refreshData(true);
//     } catch (error) {
//       console.error("Error al guardar:", error);
//     } finally {
//       setIsScanning(false);
//     }
//   };

//   return (
//     <div className="min-vh-100 bg-black text-white selection-primary">
//       {isFirstStart ? (
//         <div className="d-flex flex-column align-items-center justify-content-center vh-100 text-center animate-fadeIn">
//           <div className="p-5 rounded-5 bg-white bg-opacity-5 border border-white border-opacity-5 shadow-2xl">
//             <Film size={80} className="text-primary mb-4 opacity-40 animate-pulse" />
//             <h1 className="fw-bold mb-3 tracking-tighter">VIDEOTECA</h1>
//             <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '400px' }}>
//               Tu biblioteca está lista para ser configurada. Añade las carpetas que contienen tus películas.
//             </p>
//             <button className="btn btn-primary btn-lg rounded-pill px-5 fw-bold" onClick={() => setIsSettingsOpen(true)}>
//               <PlusCircle className="me-2" /> CONFIGURAR AHORA
//             </button>
//           </div>
//         </div>
//       ) : (
//         <>
//           <nav className="navbar navbar-dark bg-black border-bottom border-white border-opacity-10 sticky-top py-3">
//             <div className="container-fluid px-4">
//               <div className="d-flex align-items-center gap-4">
//                 <div className="d-flex align-items-center gap-2">
//                   <Film className="text-primary" size={28} />
//                   <span className="fw-bold fs-4 tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
//                 </div>
//                 <button 
//                   className={`btn btn-sm ${isScanning ? 'btn-warning' : 'btn-outline-primary'} rounded-pill px-4 fw-bold`}
//                   onClick={() => refreshData(true)}
//                   disabled={isScanning}
//                 >
//                   <RefreshCw size={14} className={`me-2 ${isScanning ? 'animate-spin' : ''}`} />
//                   {isScanning ? 'Escaneando...' : 'Actualizar'}
//                 </button>
//               </div>

//               <div className="flex-grow-1 mx-5 d-none d-lg-block" style={{ maxWidth: '600px' }}>
//                 <div className="position-relative">
//                   <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" size={18} />
//                   <input
//                     type="text"
//                     className="form-control bg-white bg-opacity-5 border-white border-opacity-10 rounded-pill ps-5 py-2 text-white"
//                     placeholder="Buscar por título..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                   />
//                 </div>
//               </div>

//               <div className="group-status">
//                 <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-white bg-opacity-5 border border-white border-opacity-10 cursor-pointer">
//                   <Monitor size={18} className={status.drives_online > 0 ? 'text-success' : 'text-danger'} />
//                   <span className="small font-monospace fw-bold">{status.drives_online}/{status.total_drives}</span>
//                 </div>
//               </div>
//             </div>
//           </nav>

//           <main className="container-fluid p-4">
//             {filteredMovies.length > 0 ? (
//               <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4 animate-fadeIn">
//                 {filteredMovies.map(movie => (
//                   <div className="col" key={movie.index}>
//                     <MovieCard 
//                       movie={movie} 
//                       onPlay={() => handlePlayMovie(movie.index)} 
//                       onInfo={() => handleOpenInfo(movie)}
//                       onFixMatch={() => handleOpenFixMatch(movie)} 
//                     />
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="text-center mt-5 py-5 opacity-40">
//                 <AlertCircle size={64} className="mb-3 mx-auto d-block" />
//                 <h4 className="fw-bold">No hay resultados</h4>
//               </div>
//             )}
//           </main>
//         </>
//       )}

//       {/* MODAL AJUSTES */}
//       <SettingsModal
//         isOpen={isSettingsOpen}
//         settings={settings}
//         onClose={() => !isFirstStart && setIsSettingsOpen(false)}
//         onSave={handleSaveSettings}
//         isFirstStart={isFirstStart}
//       />

//       {/* MODAL INFO */}
//       {isInfoOpen && selectedMovie && (
//         <MovieInfoModal 
//           isOpen={isInfoOpen}
//           movie={selectedMovie}
//           onClose={() => setIsInfoOpen(false)}
//           onPlay={() => handlePlayMovie(selectedMovie.index)}
//         />
//       )}

//       {/* MODAL FIX MATCH (Buscador manual) */}
//       {isFixMatchOpen && selectedMovie && (
//         <FixMatchModal 
//           isOpen={isFixMatchOpen}
//           movie={selectedMovie}
//           onClose={() => {
//             setIsFixMatchOpen(false);
//             refreshData(false); // Refresca para aplicar el nuevo póster
//           }}
//         />
//       )}
//     </div>
//   );
// }

// export default App;




/********************************************************************************* */
// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings, PlusCircle } from 'lucide-react';
// import MovieCard from './components/MovieCard';
// import SettingsModal from './components/SettingsModal';
// import MovieInfoModal from './components/MovieInfoModal'; // 1. Importamos el modal de info
// import { movieService } from './services/api';


// function App() {
//   const [movies, setMovies] = useState([]);
//   const [filteredMovies, setFilteredMovies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isScanning, setIsScanning] = useState(false);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
//   // --- NUEVOS ESTADOS PARA EL MODAL DE INFO ---
//   const [selectedMovie, setSelectedMovie] = useState(null);
//   const [isInfoOpen, setIsInfoOpen] = useState(false);
  
//   const [settings, setSettings] = useState({ paths: [] });
//   const [isFirstStart, setIsFirstStart] = useState(false);
//   const [status, setStatus] = useState({ status: 'EMPTY', drives_online: 0, total_drives: 0, details: [] });
//   const [isFixMatchOpen, setIsFixMatchOpen] = useState(false);
  
//   const loadInitialData = async () => {
//     try {
//       setLoading(true);
//       const config = await movieService.getSettings();
//       setSettings(config);

//       if (config.isFirstStart || !config.paths || config.paths.length === 0) {
//         setIsFirstStart(true);
//         setIsSettingsOpen(true);
//       } else {
//         setIsFirstStart(false);
//         await refreshData(false);
//       }
//     } catch (error) {
//       console.error("Error cargando configuración:", error);
//       setIsFirstStart(true);
//       setIsSettingsOpen(true);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFixMatch = (movie) => {
//   setSelectedMovie(movie);
//   setIsFixMatchOpen(true);
// };

//   const refreshData = async (deepScan = false) => {
//     if (deepScan) setIsScanning(true);
//     try {
//       if (deepScan) {
//         await movieService.scanLibrary();
//       }
      
//       const movieData = await movieService.getAll();
//       const healthRes = await axios.get('http://localhost:5000/api/health').catch(() => ({ data: status }));

//       setMovies(movieData);
//       setFilteredMovies(movieData);
//       setStatus(healthRes.data);
      
//       if (movieData.length > 0) {
//         setIsFirstStart(false);
//       }
//     } catch (error) {
//       console.error("Error al refrescar la biblioteca:", error);
//     } finally {
//       setIsScanning(false);
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadInitialData();
//   }, []);

//   useEffect(() => {
//     const results = movies.filter(m => 
//       (m.name || '').toLowerCase().includes(searchTerm.toLowerCase())
//     );
//     setFilteredMovies(results);
//   }, [searchTerm, movies]);

//   // --- MANEJADORES PARA EL MODAL DE INFO ---
//   const handleOpenInfo = (movie) => {
//     setSelectedMovie(movie);
//     setIsInfoOpen(true);
//   };

//   const handlePlayMovie = async (index) => {
//     try {
//       await movieService.play(index);
//     } catch (error) {
//       console.error("Error al reproducir:", error);
//     }
//   };

//   const handleSaveSettings = async (newPaths) => {
//     try {
//       setIsScanning(true);
//       await movieService.saveSettings(newPaths);
//       setSettings({ paths: newPaths, isFirstStart: false });
//       setIsFirstStart(false);
//       setIsSettingsOpen(false);
//       await refreshData(true);
//     } catch (error) {
//       console.error("Error al guardar:", error);
//       alert("No se pudo guardar la configuración.");
//     } finally {
//       setIsScanning(false);
//     }
//   };

//   return (
//     <div className="min-vh-100 bg-black text-white selection-primary">
//       {isFirstStart ? (
//         <div className="d-flex flex-column align-items-center justify-content-center vh-100 text-center animate-fadeIn">
//           <div className="p-5 rounded-5 bg-white bg-opacity-5 border border-white border-opacity-5 shadow-2xl">
//             <Film size={80} className="text-primary mb-4 opacity-40 animate-pulse" />
//             <h1 className="fw-bold mb-3 tracking-tighter">VIDEOTECA</h1>
//             <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '400px' }}>
//               Tu biblioteca está lista para ser configurada. Añade las carpetas que contienen tus películas para empezar.
//             </p>
//             <button 
//               className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-lg transition-all transform hover-scale" 
//               onClick={() => setIsSettingsOpen(true)}
//             >
//               <PlusCircle className="me-2" /> CONFIGURAR AHORA
//             </button>
//           </div>
//         </div>
//       ) : (
//         <>
//           <nav className="navbar navbar-dark bg-black border-bottom border-white border-opacity-10 sticky-top py-3">
//             <div className="container-fluid px-4">
//               <div className="d-flex align-items-center gap-4">
//                 <div className="d-flex align-items-center gap-2">
//                   <Film className="text-primary" size={28} />
//                   <span className="fw-bold fs-4 tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
//                 </div>
//                 <button 
//                   className={`btn btn-sm ${isScanning ? 'btn-warning' : 'btn-outline-primary'} rounded-pill px-4 fw-bold transition-all`}
//                   onClick={() => refreshData(true)}
//                   disabled={isScanning}
//                 >
//                   <RefreshCw size={14} className={`me-2 ${isScanning ? 'animate-spin' : ''}`} />
//                   {isScanning ? 'Escaneando...' : 'Actualizar Biblioteca'}
//                 </button>
//               </div>

//               <div className="flex-grow-1 mx-5 d-none d-lg-block" style={{ maxWidth: '600px' }}>
//                 <div className="position-relative">
//                   <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" size={18} />
//                   <input
//                     type="text"
//                     className="form-control bg-white bg-opacity-5 border-white border-opacity-10 rounded-pill ps-5 py-2 text-white focus-border-primary"
//                     placeholder="Buscar por título..."
//                     value={searchTerm}
//                     onChange={(e) => setSearchTerm(e.target.value)}
//                   />
//                 </div>
//               </div>

//               <div className="group-status">
//                 <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-white bg-opacity-5 border border-white border-opacity-10 cursor-pointer hover-bg-white-10 transition-all">
//                   <Monitor size={18} className={status.drives_online > 0 ? 'text-success' : 'text-danger'} />
//                   <span className="small font-monospace fw-bold">{status.drives_online}/{status.total_drives} <span className="d-none d-sm-inline">Fuentes</span></span>
//                 </div>
                
//                 <div className="status-tooltip p-3 bg-dark border border-secondary border-opacity-20 rounded-4 shadow-2xl">
//                   <div className="d-flex justify-content-between align-items-center mb-3">
//                     <h6 className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-0">Discos en Red</h6>
//                     <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-2 py-1" style={{fontSize: '0.6rem'}}>ACTIVO</span>
//                   </div>
//                   <div className="d-flex flex-column gap-2 mb-3 overflow-auto custom-scrollbar" style={{maxHeight: '180px'}}>
//                     {status.details?.length > 0 ? status.details.map((d, i) => (
//                       <div key={i} className="d-flex justify-content-between align-items-center p-2 rounded bg-white bg-opacity-5 border border-white border-opacity-5">
//                         <span className="text-truncate opacity-75 x-small pe-3" title={d.path}>{d.path}</span>
//                         <span className={d.online ? 'text-success' : 'text-danger'}>
//                           {d.online ? '●' : '○'}
//                         </span>
//                       </div>
//                     )) : <p className="x-small text-muted italic text-center py-2">No hay rutas configuradas</p>}
//                   </div>
//                   <button className="btn btn-primary btn-sm w-100 fw-bold x-small py-2 rounded-3" onClick={() => setIsSettingsOpen(true)}>
//                     <Settings size={14} className="me-2" /> AJUSTES DE BIBLIOTECA
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </nav>

//           <main className="container-fluid p-4">
//             {isScanning && movies.length === 0 ? (
//               <div className="text-center mt-5 py-5 animate-fadeIn">
//                 <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}></div>
//                 <h5 className="text-primary fw-bold">Escanenando tus películas...</h5>
//                 <p className="text-secondary small">Esto puede tardar unos segundos...</p>
//               </div>
//             ) : filteredMovies.length > 0 ? (
//               <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4 animate-fadeIn">
//                 {filteredMovies.map(movie => (
//                   <div className="col" key={movie.index}>
//                     <MovieCard 
//                       movie={movie} 
//                       onPlay={() => handlePlayMovie(movie.index)} 
//                       onInfo={() => handleOpenInfo(movie)} 
//                     />
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <div className="text-center mt-5 py-5 opacity-40">
//                 <AlertCircle size={64} className="mb-3 mx-auto d-block" />
//                 <h4 className="fw-bold">No encontramos nada</h4>
//                 <p className="mx-auto" style={{maxWidth: '300px'}}>Intenta con otros términos.</p>
//               </div>
//             )}
//           </main>
//         </>
//       )}

//       {/* MODAL DE CONFIGURACIÓN */}
//       <SettingsModal
//         isOpen={isSettingsOpen}
//         settings={settings}
//         onClose={() => !isFirstStart && setIsSettingsOpen(false)}
//         onSave={handleSaveSettings}
//         isFirstStart={isFirstStart}
//       />

//       {/* MODAL DE INFORMACIÓN DE PELÍCULA */}
//       {isInfoOpen && selectedMovie && (
//         <MovieInfoModal 
//           isOpen={isInfoOpen}
//           movie={selectedMovie}
//           onClose={() => setIsInfoOpen(false)}
//           onPlay={() => handlePlayMovie(selectedMovie.index)}
//         />
//       )}
//     </div>
//   );
// }

// export default App;


// /********************************************************************************* */

// // import React, { useState, useEffect } from 'react';
// // import MovieCard from './components/MovieCard';
// // import MovieInfoModal from './components/MovieInfoModal';
// // import { movieService } from './services/api';

// // const App = () => {
// //   const [movies, setMovies] = useState([]);
// //   const [selectedMovie, setSelectedMovie] = useState(null);
// //   const [isModalOpen, setIsModalOpen] = useState(false);

// //   // Cargar películas al inicio
// //   useEffect(() => {
// //     movieService.getAll().then(data => setMovies(data));
// //   }, []);

// //   // FUNCIÓN CLAVE: Abre el modal y guarda la película seleccionada
// //   const handleOpenModal = (movie) => {
// //     console.log("🎥 Abriendo info para:", movie.name);
// //     setSelectedMovie(movie);
// //     setIsModalOpen(true);
// //   };

// //   const handleCloseModal = () => {
// //     setIsModalOpen(false);
// //     setSelectedMovie(null);
// //   };

// //   const handlePlay = (index) => {
// //     movieService.play(index);
// //   };

// //   return (
// //     <div className="bg-black min-vh-100 text-white p-4">
// //       <h1 className="mb-4 fw-bold">Mi Videoteca</h1>
      
// //       {/* GRILLA DE PELÍCULAS */}
// //       <div className="row row-cols-2 row-cols-md-4 row-cols-lg-6 g-4">
// //         {movies.map((movie) => (
// //           <div key={movie.index} className="col">
// //             <MovieCard 
// //               movie={movie} 
// //               onPlay={() => handlePlay(movie.index)} 
// //               onInfo={() => handleOpenModal(movie)} // Asegúrate de pasar el objeto 'movie'
// //             />
// //           </div>
// //         ))}
// //       </div>

// //       {/* MODAL: Debe estar fuera de la grilla */}
// //       {isModalOpen && selectedMovie && (
// //         <MovieInfoModal 
// //           isOpen={isModalOpen}
// //           movie={selectedMovie}
// //           onClose={handleCloseModal}
// //           onPlay={() => handlePlay(selectedMovie.index)}
// //         />
// //       )}
// //     </div>
// //   );
// // };

// // export default App;

// /*************************************************************************************** */
// // // videoteca2Front/src/App.jsx
// // import React, { useState, useEffect } from 'react';
// // import axios from 'axios';
// // import { Search, Film, Monitor, RefreshCw, AlertCircle, Settings, PlusCircle } from 'lucide-react';
// // import MovieCard from './components/MovieCard';
// // import SettingsModal from './components/SettingsModal';
// // import { movieService } from './services/api';

// // function App() {
// //   const [movies, setMovies] = useState([]);
// //   const [filteredMovies, setFilteredMovies] = useState([]);
// //   const [loading, setLoading] = useState(true);
// //   const [isScanning, setIsScanning] = useState(false);
// //   const [searchTerm, setSearchTerm] = useState('');
// //   const [isSettingsOpen, setIsSettingsOpen] = useState(false);
// //   const [settings, setSettings] = useState({ paths: [] });
// //   const [isFirstStart, setIsFirstStart] = useState(false);
// //   const [status, setStatus] = useState({ status: 'EMPTY', drives_online: 0, total_drives: 0, details: [] });

// //   const loadInitialData = async () => {
// //     try {
// //       setLoading(true);
// //       const config = await movieService.getSettings();
// //       setSettings(config);

// //       // Si el backend dice que es el primer inicio o no hay rutas, abrimos modal
// //       if (config.isFirstStart || !config.paths || config.paths.length === 0) {
// //         setIsFirstStart(true);
// //         setIsSettingsOpen(true);
// //       } else {
// //         setIsFirstStart(false);
// //         await refreshData(false);
// //       }
// //     } catch (error) {
// //       console.error("Error cargando configuración:", error);
// //       setIsFirstStart(true);
// //       setIsSettingsOpen(true);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const refreshData = async (deepScan = false) => {
// //     if (deepScan) setIsScanning(true);
// //     try {
// //       // 1. Si se pide escaneo profundo (botón actualizar o tras guardar settings)
// //       if (deepScan) {
// //         await movieService.scanLibrary();
// //       }
      
// //       // 2. Traer los datos actualizados
// //       const movieData = await movieService.getAll();
      
// //       // 3. Traer el estado de salud de los discos
// //       const healthRes = await axios.get('http://localhost:5000/api/health').catch(() => ({ data: status }));

// //       setMovies(movieData);
// //       setFilteredMovies(movieData);
// //       setStatus(healthRes.data);
      
// //       // Si logramos obtener películas, ya no estamos en el estado inicial
// //       if (movieData.length > 0) {
// //         setIsFirstStart(false);
// //       }
// //     } catch (error) {
// //       console.error("Error al refrescar la biblioteca:", error);
// //     } finally {
// //       setIsScanning(false);
// //       setLoading(false);
// //     }
// //   };

// //   useEffect(() => {
// //     loadInitialData();
// //   }, []);

// //   useEffect(() => {
// //     const results = movies.filter(m => 
// //       (m.name || '').toLowerCase().includes(searchTerm.toLowerCase())
// //     );
// //     setFilteredMovies(results);
// //   }, [searchTerm, movies]);

// //   // --- MANEJADOR DE GUARDADO CON ACTUALIZACIÓN INMEDIATA ---
// //   const handleSaveSettings = async (newPaths) => {
// //     try {
// //       setIsScanning(true);
// //       // 1. Guardar en el servidor
// //       await movieService.saveSettings(newPaths);
      
// //       // 2. Actualizar estados locales inmediatamente para que el UI reaccione
// //       setSettings({ paths: newPaths, isFirstStart: false });
// //       setIsFirstStart(false);
// //       setIsSettingsOpen(false); // Cerramos el modal
      
// //       // 3. Forzar el escaneo real de las nuevas rutas
// //       await refreshData(true);
// //     } catch (error) {
// //       console.error("Error al guardar:", error);
// //       alert("No se pudo guardar la configuración.");
// //     } finally {
// //       setIsScanning(false);
// //     }
// //   };

// //   return (
// //     <div className="min-vh-100 bg-black text-white selection-primary">
// //       {isFirstStart ? (
// //         <div className="d-flex flex-column align-items-center justify-content-center vh-100 text-center animate-fadeIn">
// //           <div className="p-5 rounded-5 bg-white bg-opacity-5 border border-white border-opacity-5 shadow-2xl">
// //             <Film size={80} className="text-primary mb-4 opacity-40 animate-pulse" />
// //             <h1 className="fw-bold mb-3 tracking-tighter">VIDEOTECA</h1>
// //             <p className="text-secondary mb-4 mx-auto" style={{ maxWidth: '400px' }}>
// //               Tu biblioteca está lista para ser configurada. Añade las carpetas que contienen tus películas para empezar.
// //             </p>
// //             <button 
// //               className="btn btn-primary btn-lg rounded-pill px-5 fw-bold shadow-lg transition-all transform hover-scale" 
// //               onClick={() => setIsSettingsOpen(true)}
// //             >
// //               <PlusCircle className="me-2" /> CONFIGURAR AHORA
// //             </button>
// //           </div>
// //         </div>
// //       ) : (
// //         <>
// //           <nav className="navbar navbar-dark bg-black border-bottom border-white border-opacity-10 sticky-top py-3">
// //             <div className="container-fluid px-4">
// //               <div className="d-flex align-items-center gap-4">
// //                 <div className="d-flex align-items-center gap-2">
// //                   <Film className="text-primary" size={28} />
// //                   <span className="fw-bold fs-4 tracking-tighter">VIDEO<span className="text-primary">TECA</span></span>
// //                 </div>
// //                 <button 
// //                   className={`btn btn-sm ${isScanning ? 'btn-warning' : 'btn-outline-primary'} rounded-pill px-4 fw-bold transition-all`}
// //                   onClick={() => refreshData(true)}
// //                   disabled={isScanning}
// //                 >
// //                   <RefreshCw size={14} className={`me-2 ${isScanning ? 'animate-spin' : ''}`} />
// //                   {isScanning ? 'Escaneando...' : 'Actualizar Biblioteca'}
// //                 </button>
// //               </div>

// //               <div className="flex-grow-1 mx-5 d-none d-lg-block" style={{ maxWidth: '600px' }}>
// //                 <div className="position-relative">
// //                   <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary" size={18} />
// //                   <input
// //                     type="text"
// //                     className="form-control bg-white bg-opacity-5 border-white border-opacity-10 rounded-pill ps-5 py-2 text-white focus-border-primary"
// //                     placeholder="Buscar por título..."
// //                     value={searchTerm}
// //                     onChange={(e) => setSearchTerm(e.target.value)}
// //                   />
// //                 </div>
// //               </div>

// //               <div className="group-status">
// //                 <div className="d-flex align-items-center gap-2 px-3 py-2 rounded-pill bg-white bg-opacity-5 border border-white border-opacity-10 cursor-pointer hover-bg-white-10 transition-all">
// //                   <Monitor size={18} className={status.drives_online > 0 ? 'text-success' : 'text-danger'} />
// //                   <span className="small font-monospace fw-bold">{status.drives_online}/{status.total_drives} <span className="d-none d-sm-inline">Fuentes</span></span>
// //                 </div>
                
// //                 <div className="status-tooltip p-3 bg-dark border border-secondary border-opacity-20 rounded-4 shadow-2xl">
// //                   <div className="d-flex justify-content-between align-items-center mb-3">
// //                     <h6 className="x-small fw-bold text-secondary text-uppercase tracking-widest mb-0">Discos en Red</h6>
// //                     <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-2 py-1" style={{fontSize: '0.6rem'}}>ACTIVO</span>
// //                   </div>
// //                   <div className="d-flex flex-column gap-2 mb-3 overflow-auto custom-scrollbar" style={{maxHeight: '180px'}}>
// //                     {status.details?.length > 0 ? status.details.map((d, i) => (
// //                       <div key={i} className="d-flex justify-content-between align-items-center p-2 rounded bg-white bg-opacity-5 border border-white border-opacity-5">
// //                         <span className="text-truncate opacity-75 x-small pe-3" title={d.path}>{d.path}</span>
// //                         <span className={d.online ? 'text-success' : 'text-danger'}>
// //                           {d.online ? '●' : '○'}
// //                         </span>
// //                       </div>
// //                     )) : <p className="x-small text-muted italic text-center py-2">No hay rutas configuradas</p>}
// //                   </div>
// //                   <button className="btn btn-primary btn-sm w-100 fw-bold x-small py-2 rounded-3" onClick={() => setIsSettingsOpen(true)}>
// //                     <Settings size={14} className="me-2" /> AJUSTES DE BIBLIOTECA
// //                   </button>
// //                 </div>
// //               </div>
// //             </div>
// //           </nav>

// //           <main className="container-fluid p-4">
// //             {isScanning && movies.length === 0 ? (
// //               <div className="text-center mt-5 py-5 animate-fadeIn">
// //                 <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}></div>
// //                 <h5 className="text-primary fw-bold">Escanenando tus películas...</h5>
// //                 <p className="text-secondary small">Esto puede tardar unos segundos dependiendo del tamaño de tu biblioteca.</p>
// //               </div>
// //             ) : filteredMovies.length > 0 ? (
// //               <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4 animate-fadeIn">
// //                 {filteredMovies.map(movie => (
// //                   <div className="col" key={movie.index}>
// //                     <MovieCard movie={movie} onRefresh={() => refreshData(false)} />
// //                   </div>
// //                 ))}
// //               </div>
// //             ) : (
// //               <div className="text-center mt-5 py-5 opacity-40">
// //                 <AlertCircle size={64} className="mb-3 mx-auto d-block" />
// //                 <h4 className="fw-bold">No encontramos nada</h4>
// //                 <p className="mx-auto" style={{maxWidth: '300px'}}>Intenta con otros términos de búsqueda o verifica tus rutas de biblioteca.</p>
// //               </div>
// //             )}
// //           </main>
// //         </>
// //       )}

// //       <SettingsModal
// //         isOpen={isSettingsOpen}
// //         settings={settings}
// //         onClose={() => !isFirstStart && setIsSettingsOpen(false)}
// //         onSave={handleSaveSettings}
// //         isFirstStart={isFirstStart}
// //       />
// //     </div>
// //   );
// // }

// // export default App;

