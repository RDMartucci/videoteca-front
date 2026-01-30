// // src/components/MovieInfoModal.jsx

import React, { useEffect, useState } from 'react';
import { X, Play, Star, Search, Check } from 'lucide-react';
import { movieService } from '../services/api';
import { getCleanName } from '../utils/cleaner';

const MovieInfoModal = ({ isOpen, movie, onClose, onPlay, onRefresh }) => {
  const [details, setDetails] = useState(null);
  const [isSearchingPoster, setIsSearchingPoster] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (isOpen && movie) {
      setIsSearchingPoster(false);
      movieService.getDetails(getCleanName(movie.name))
        .then(data => { setDetails(data); })
        .catch(() => {});
    }
  }, [isOpen, movie]);

  const handleManualSearch = async () => {
    const query = searchQuery || getCleanName(movie.name);
    const results = await movieService.searchTMDB(query);
    setSearchResults(results);
    setIsSearchingPoster(true);
  };

  const handleSelectPoster = async (posterCandidate) => {
    // El backend puede devolver `poster` (URL completa) o `poster_path` (ruta TMDB).
    const fullUrl =
      typeof posterCandidate === 'string' && posterCandidate.startsWith('http')
        ? posterCandidate
        : `https://image.tmdb.org/t/p/w500${posterCandidate}`;

    await movieService.fixMatch(movie.name, fullUrl);
    setIsSearchingPoster(false);
    onRefresh(); // Para que el Front se actualice
    onClose();   // Cerramos para aplicar cambios
  };

  if (!isOpen) return null;

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.95)', zIndex: 3000 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content bg-dark text-white border-0 shadow-lg overflow-hidden" style={{ borderRadius: '20px' }}>
          
          <div className="position-relative" style={{ height: '400px' }}>
            <img src={details?.backdrop || movie.poster} className="w-100 h-100 object-fit-cover opacity-50" alt="backdrop" />
            <div className="position-absolute bottom-0 start-0 w-100 h-100" style={{ background: 'linear-gradient(to top, #121212, transparent)' }}></div>
            
            <button className="btn btn-link text-white position-absolute top-0 end-0 m-3" onClick={onClose}><X /></button>

            <div className="position-absolute bottom-0 start-0 p-5 w-100">
              <div className="d-flex align-items-end gap-4">
                {/* PÓSTER CON BOTÓN DE BÚSQUEDA */}
                <div className="position-relative d-none d-md-block" style={{ width: '160px', marginBottom: '-60px', zIndex: 10 }}>
                  <img src={movie.poster} className="w-100 rounded shadow-lg border border-secondary" alt="poster" />
                  <button 
                    className="btn btn-warning btn-sm position-absolute top-0 end-0 m-1 rounded-circle shadow"
                    onClick={() => { setSearchQuery(getCleanName(movie.name)); setIsSearchingPoster(!isSearchingPoster); }}
                    title="Cambiar Póster"
                  >
                    <Search size={14} />
                  </button>
                </div>
                
                <div className="flex-grow-1">
                  <h1 className="display-5 fw-bold mb-3">{details?.title || getCleanName(movie.name)}</h1>
                  <button className="btn btn-primary btn-lg rounded-pill px-5 fw-bold" onClick={onPlay}>
                    <Play fill="white" className="me-2" /> Reproducir
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-body p-5 pt-4">
            {isSearchingPoster ? (
              <div className="animate-fadeIn">
                <div className="d-flex gap-2 mb-4">
                  <input 
                    className="form-control bg-secondary bg-opacity-25 border-0 text-white" 
                    value={searchQuery} 
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar película..."
                  />
                  <button className="btn btn-warning" onClick={handleManualSearch}>Buscar</button>
                </div>
                <div className="row g-3 overflow-auto" style={{ maxHeight: '300px' }}>
                  {searchResults.map((r, i) => (
                    <div key={i} className="col-3 col-md-2">
                      <div
                        className="position-relative cursor-pointer hover-scale"
                        onClick={() => handleSelectPoster(r.poster ?? r.poster_path)}
                      >
                        <img
                          src={
                            r.poster
                              ? r.poster
                              : `https://image.tmdb.org/t/p/w200${r.poster_path}`
                          }
                          className="w-100 rounded"
                          alt={r.title || 'poster'}
                        />
                        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-primary bg-opacity-0 hover-bg-opacity-50">
                          <Check className="text-white opacity-0 hover-opacity-100" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="row mt-4">
                <div className="col-lg-8">
                  <div className="d-flex gap-3 mb-3 text-secondary small">
                    <span className="text-success fw-bold"><Star size={14} fill="currentColor" /> {details?.rating ? `${(details.rating * 10).toFixed(0)}%` : 'Nuevo'}</span>
                    <span>{details?.year}</span>
                    <span>{details?.runtime} min</span>
                  </div>
                  <p className="fs-5 opacity-75">{details?.overview || "Sin descripción."}</p>
                </div>
                <div className="col-lg-4 border-start border-secondary border-opacity-25">
                  <p className="small"><b className="text-secondary">Elenco:</b> {details?.cast?.slice(0, 5).join(', ')}</p>
                  <p className="small"><b className="text-secondary">Géneros:</b> {details?.genres?.join(', ')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieInfoModal;

/************************************************************************************* */
// import React, { useEffect, useState } from 'react';
// import { X, Play, Clock, Film, Calendar, Info, Star } from 'lucide-react';
// import { movieService } from '../services/api';
// import { getCleanName } from '../utils/cleaner';

// const MovieInfoModal = ({ isOpen, movie, onClose, onPlay }) => {
//   const [details, setDetails] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [showTrailer, setShowTrailer] = useState(false);

//   // Variables de estilo modernas
//   const theme = {
//     '--accent': '#3b82f6',
//     '--bg-card': '#0f172a',
//     '--text-dim': '#94a3b8'
//   };

//   useEffect(() => {
//     if (isOpen && movie) {
//       setDetails(null);
//       setLoading(true);
//       setShowTrailer(false);

//       const query = getCleanName(movie.name);

//       movieService.getDetails(query)
//         .then(data => {
//           setDetails(data);
//           setLoading(false);
//         })
//         .catch(err => {
//           console.error("❌ Error al obtener detalles:", err);
//           setLoading(false);
//         });
//     }
//   }, [isOpen, movie]);

//   if (!isOpen) return null;

//   return (
//     <div className="modal d-block animate-fadeIn" style={{ ...theme, backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 3000 }}>
//       <div className="modal-dialog modal-xl modal-dialog-centered">
//         <div className="modal-content border-0 shadow-2xl overflow-hidden" 
//              style={{ borderRadius: '1.2rem', backgroundColor: 'var(--bg-card)', color: '#fff' }}>

//           {/* Sección Superior: Backdrop o Trailer */}
//           <div className="position-relative" style={{ height: '420px', backgroundColor: '#000' }}>
//             {showTrailer && details?.trailerId ? (
//               <iframe 
//                 className="w-100 h-100" 
//                 src={`https://www.youtube.com/embed/${details.trailerId}?autoplay=1`} 
//                 frameBorder="0" 
//                 allow="autoplay; encrypted-media" 
//                 allowFullScreen
//               ></iframe>
//             ) : (
//               <>
//                 <img 
//                   src={details?.backdrop || movie.poster} 
//                   className="w-100 h-100 object-fit-cover opacity-50" 
//                   alt="backdrop" 
//                 />
//                 <div className="position-absolute bottom-0 start-0 w-100 h-75" 
//                      style={{ background: 'linear-gradient(to top, var(--bg-card) 5%, transparent 100%)' }}></div>
//               </>
//             )}

//             <button 
//               className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-3 border-secondary opacity-75 hover-opacity-100" 
//               onClick={onClose} 
//               style={{ zIndex: 10 }}
//             >
//               <X size={20} />
//             </button>

//             <div className="position-absolute bottom-0 start-0 p-4 p-md-5 w-100">
//               <h1 className="display-4 fw-bold mb-3 tracking-tight">{details?.title || getCleanName(movie.name)}</h1>
//               <div className="d-flex gap-2">
//                 <button className="btn btn-primary btn-lg rounded-pill px-5 fw-bold d-flex align-items-center gap-2 shadow" onClick={onPlay}>
//                   <Play fill="white" size={20} /> Reproducir
//                 </button>
//                 {details?.trailerId && !showTrailer && (
//                   <button className="btn btn-outline-light btn-lg rounded-pill px-4" onClick={() => setShowTrailer(true)}>
//                     <Film size={20} /> Ver Trailer
//                   </button>
//                 )}
//                 {showTrailer && (
//                   <button className="btn btn-outline-warning btn-lg rounded-pill px-4" onClick={() => setShowTrailer(false)}>
//                     Cerrar Trailer
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Sección Inferior: Detalles */}
//           <div className="modal-body p-4 p-md-5">
//             {loading ? (
//               <div className="text-center py-5">
//                 <div className="spinner-border text-primary" role="status"></div>
//                 <p className="mt-3" style={{ color: 'var(--text-dim)' }}>Cargando información...</p>
//               </div>
//             ) : (
//               <div className="row g-4">
//                 <div className="col-lg-8">
//                   <div className="d-flex align-items-center gap-3 mb-4 small" style={{ color: 'var(--text-dim)' }}>
//                     <span className="text-success fw-bold d-flex align-items-center gap-1">
//                       <Star size={14} fill="currentColor" /> 
//                       {details?.rating ? `${(details.rating * 10).toFixed(0)}% Coincidencia` : 'Nuevo'}
//                     </span>
//                     <span>{details?.year || 'S/A'}</span>
//                     {details?.runtime && (
//                       <span className="d-flex align-items-center gap-1">
//                         <Clock size={14} /> {details.runtime} min
//                       </span>
//                     )}
//                     <span className="badge border border-secondary text-uppercase" style={{ fontSize: '0.6rem' }}>4K HDR</span>
//                   </div>

//                   <p className="fs-5 lh-base mb-4" style={{ color: '#cbd5e1' }}>
//                     {details?.overview || "No hay una descripción disponible para este título."}
//                   </p>

//                   <div className="d-flex flex-wrap gap-2">
//                     {details?.genres?.map((g, i) => (
//                       <span key={i} className="badge rounded-pill border border-secondary fw-normal px-3 py-2" 
//                             style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#94a3b8' }}>
//                         {g}
//                       </span>
//                     ))}
//                   </div>
//                 </div>

//                 <div className="col-lg-4">
//                   <div className="mb-4">
//                     <label className="d-block x-small fw-bold text-uppercase mb-2" 
//                            style={{ color: 'var(--text-dim)', letterSpacing: '1px' }}>Elenco</label>
//                     <p className="small text-light opacity-75">{details?.cast?.join(', ') || 'Información no disponible'}</p>
//                   </div>
                  
//                   <div className="mb-4">
//                     <label className="d-block x-small fw-bold text-uppercase mb-2" 
//                            style={{ color: 'var(--text-dim)', letterSpacing: '1px' }}>Dirección</label>
//                     <p className="small text-light opacity-75">{details?.director || 'Desconocido'}</p>
//                   </div>

//                   <div className="p-3 rounded-3" style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
//                     <div className="d-flex align-items-center gap-2 mb-2" style={{ color: 'var(--accent)' }}>
//                       <Info size={14} /> 
//                       <span className="x-small fw-bold text-uppercase">Ubicación</span>
//                     </div>
//                     <p className="x-small font-monospace text-truncate mb-0 opacity-50" title={movie.path}>
//                       {movie.path}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MovieInfoModal;