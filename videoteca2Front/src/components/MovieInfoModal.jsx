// src/components/MovieInfoModal.jsx
import React, { useEffect, useState } from 'react';
import { X, Play, Star, Clock, Users, Film, Calendar, Info } from 'lucide-react';
import { movieService } from '../services/api';

const MovieInfoModal = ({ isOpen, movie, onClose, onPlay }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);


  const getCleanName = (rawName) => {
    if (!rawName) return "";
    let name = rawName.replace(/\.[^/.]+$/, ""); // Quitar extensión
    
    // Quitar TODO lo que esté entre paréntesis o corchetes: (2024), [1080p], etc.
    name = name.replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '');
    
    // Reemplazar puntos y guiones por espacios
    name = name.replace(/[._-]/g, ' ');

    // Palabras técnicas prohibidas
    const junk = /\b(1080p|720p|4k|bluray|x264|x265|hevc|h264|dual|latino|spanish|web-dl|brrip)\b/gi;
    name = name.replace(junk, '');

    // Eliminar números sueltos al final (como ese "1" de tu log)
    name = name.replace(/\s\d+$/g, '');

    return name.replace(/\s+/g, ' ').trim();
};

/************************************************************************************* */
// const getCleanName = (rawName) => {
    //     if (!rawName) return "";
    //     // Eliminar extensión
    //     let name = rawName.replace(/\.[^/.]+$/, "");
    //     // Reemplazar puntos, guiones y bajos por espacios
    //     name = name.replace(/[._-]/g, ' ');
    //     // Eliminar basura técnica común
    //     const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas|1080p|720p|4k)\b/gi;
    //     return name.replace(technicalJunk, '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
    // };
/************************************************************************************* */
    
useEffect(() => {
  if (isOpen && movie) {
    setDetails(null); // Limpiar datos anteriores
    setLoading(true);
    setShowTrailer(false);
    
    const query = getCleanName(movie.name);
    
    // LOG DE DIAGNÓSTICO
    console.log("📡 Intentando conectar a:", `http://localhost:5000/api/movie-details?id=${query}`);

    movieService.getDetails(query)
      .then(data => {
        setDetails(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("❌ Falló la conexión:", err);
        setLoading(false);
      });
  }
}, [isOpen, movie]);

  if (!isOpen) return null;

  return (
    <div className="modal d-block animate-fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 3000 }}>
      <div className="modal-dialog modal-xl modal-dialog-centered">
        <div className="modal-content bg-black text-white border-secondary border-opacity-25 shadow-lg overflow-hidden" style={{ borderRadius: '15px' }}>
          
          {/* CABECERA: IMAGEN O TRAILER */}
          <div className="position-relative" style={{ height: '450px', backgroundColor: '#111' }}>
            {showTrailer && details?.trailerId ? (
              <iframe
                className="w-100 h-100"
                src={`https://www.youtube.com/embed/${details.trailerId}?autoplay=1&rel=0`}
                title="Movie Trailer"
                frameBorder="0"
                allow="autoplay; encrypted-media"
                allowFullScreen
              ></iframe>
            ) : (
              <>
                <img 
                  src={details?.backdrop || movie.poster} 
                  className="w-100 h-100 object-fit-cover opacity-75"
                  alt="backdrop"
                />
                <div className="position-absolute bottom-0 start-0 w-100 h-100" 
                     style={{ background: 'linear-gradient(to top, #000 5%, transparent 60%)' }}></div>
              </>
            )}

            {/* BOTÓN CERRAR */}
            <button 
              className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-3 opacity-75 hover-opacity-100 transition-all" 
              onClick={onClose}
              style={{ zIndex: 10 }}
            >
              <X size={24} />
            </button>

            {/* TÍTULO Y BOTONES DE ACCIÓN */}
            <div className="position-absolute bottom-0 start-0 p-4 p-md-5 w-100">
              <h1 className="display-4 fw-bold mb-3 tracking-tighter">{details?.title || movie.name.replace(/\.[^/.]+$/, "")}</h1>
              <div className="d-flex gap-2 flex-wrap">
                <button className="btn btn-white btn-lg d-flex align-items-center gap-2 px-4 fw-bold" onClick={onPlay}>
                  <Play fill="black" size={20} /> Reproducir
                </button>
                
                {details?.trailerId && !showTrailer && (
                  <button className="btn btn-outline-light btn-lg d-flex align-items-center gap-2 px-4" onClick={() => setShowTrailer(true)}>
                    <Film size={20} /> Trailer
                  </button>
                )}
                
                {showTrailer && (
                  <button className="btn btn-outline-warning btn-lg px-4" onClick={() => setShowTrailer(false)}>
                    Volver a Info
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* CUERPO: INFORMACIÓN DETALLADA */}
          <div className="modal-body p-4 p-md-5">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3 text-muted">Obteniendo detalles de la obra...</p>
              </div>
            ) : (
              <div className="row g-4">
                <div className="col-lg-8">
                  {/* METADATOS RÁPIDOS */}
                  <div className="d-flex align-items-center gap-3 mb-4 text-white-50 small">
                    <span className="text-success fw-bold">{details?.rating ? `${(details.rating * 10).toFixed(0)}% coincidencia` : 'Nuevo'}</span>
                    <span>{details?.year}</span>
                    <span className="border border-secondary px-1 py-0 rounded" style={{fontSize: '0.65rem'}}>4K Ultra HD</span>
                    {details?.runtime && (
                      <div className="d-flex align-items-center gap-1">
                        <Clock size={14} /> {details.runtime} min
                      </div>
                    )}
                  </div>

                  {/* SINOPSIS */}
                  <p className="lead fs-5 mb-4 lh-base" style={{ color: '#e5e5e5' }}>
                    {details?.overview || "No hay una descripción disponible para este título actualmente."}
                  </p>

                  {/* GÉNEROS */}
                  <div className="d-flex flex-wrap gap-2">
                    {details?.genres?.map((g, i) => (
                      <span key={i} className="badge bg-dark border border-secondary border-opacity-50 fw-normal px-3 py-2 text-white-50">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                {/* COLUMNA LATERAL: REPARTO */}
                <div className="col-lg-4">
                  <div className="mb-4">
                    <span className="text-muted small d-block mb-1">Elenco:</span>
                    <p className="small text-white-50 lh-sm">
                      {details?.cast?.length > 0 ? details.cast.join(', ') : 'No disponible'}
                    </p>
                  </div>
                  <div className="mb-4">
                    <span className="text-muted small d-block mb-1">Dirección:</span>
                    <p className="small text-white-50">
                      {details?.director || 'Desconocido'}
                    </p>
                  </div>
                  <div className="p-3 bg-dark bg-opacity-50 rounded border border-secondary border-opacity-10">
                    <div className="d-flex align-items-center gap-2 text-primary mb-1">
                      <Info size={14} />
                      <span className="x-small fw-bold text-uppercase">Ubicación local</span>
                    </div>
                    <p className="x-small text-muted text-truncate mb-0" title={movie.path}>
                      {movie.path}
                    </p>
                  </div>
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


/*************************************************************************************** */
// import React, { useEffect, useState } from 'react';
// import { X, Play, Star, Clock, Users } from 'lucide-react';
// import { movieService } from '../services/api';

// const MovieInfoModal = ({ isOpen, movie, onClose, onPlay }) => {
//   const [details, setDetails] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (isOpen && movie?.tmdbId) {
//       setLoading(true);
//       movieService.getDetails(movie.tmdbId, movie.type)
//         .then(data => {
//             setDetails(data);
//             setLoading(false);
//         })
//         .catch(() => setLoading(false));
//     }
//   }, [isOpen, movie]);

//   if (!isOpen) return null;

//   return (
//     <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 2050 }}>
//       <div className="modal-dialog modal-lg modal-dialog-centered">
//         <div className="modal-content bg-black text-white border-secondary overflow-hidden">
          
//           {/* Hero Section con Backdrop */}
//           <div className="position-relative" style={{ height: '400px' }}>
//             <img 
//               src={details?.backdrop || movie.poster} 
//               className="w-100 h-100 object-fit-cover opacity-50"
//               alt="backdrop"
//             />
//             <div className="position-absolute bottom-0 start-0 w-100 h-100 bg-gradient-to-t"></div>
            
//             <button className="btn btn-dark rounded-circle position-absolute top-0 end-0 m-3 opacity-75" onClick={onClose}>
//               <X size={24} />
//             </button>

//             <div className="position-absolute bottom-0 start-0 p-4 w-100">
//               <h2 className="display-5 fw-bold mb-3">{movie.name.replace(/\.[^/.]+$/, "")}</h2>
//               <div className="d-flex gap-3">
//                 <button className="btn btn-primary btn-lg d-flex align-items-center gap-2 px-4" onClick={onPlay}>
//                   <Play fill="white" /> Reproducir
//                 </button>
//                 {details?.trailerId && (
//                   <a 
//                     href={`https://www.youtube.com/watch?v=${details.trailerId}`} 
//                     target="_blank" 
//                     className="btn btn-outline-light btn-lg"
//                   >
//                     Ver Trailer
//                   </a>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="modal-body p-4">
//             <div className="row">
//               <div className="col-md-8">
//                 <div className="d-flex align-items-center gap-3 mb-3 text-success fw-bold">
//                   <span>{details?.rating ? `${(details.rating * 10).toFixed(0)}% para ti` : ''}</span>
//                   <span className="text-white-50 border border-secondary px-2 py-0 small">HD</span>
//                   <div className="d-flex align-items-center gap-1 text-white">
//                     <Clock size={16} /> {details?.runtime} min
//                   </div>
//                 </div>
//                 <p className="lead fs-6 mb-4">{details?.overview || 'Sin descripción disponible.'}</p>
//                 <div className="d-flex flex-wrap gap-2">
//                   {details?.genres?.map(g => (
//                     <span key={g} className="badge bg-secondary bg-opacity-25 border border-secondary fw-normal">{g}</span>
//                   ))}
//                 </div>
//               </div>

//               <div className="col-md-4 border-start border-secondary border-opacity-25">
//                 <div className="mb-3">
//                   <span className="text-muted small d-block">Elenco:</span>
//                   <p className="small">{details?.cast?.join(', ')}</p>
//                 </div>
//                 <div className="mb-3">
//                   <span className="text-muted small d-block">Dirección:</span>
//                   <p className="small">{details?.director}</p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MovieInfoModal;