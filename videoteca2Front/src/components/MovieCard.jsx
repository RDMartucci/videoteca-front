import React, { useState } from 'react';
import { Play, Settings } from 'lucide-react';
import { movieService } from '../services/api';
import FixMatchModal from './FixMatchModal';

const MovieCard = ({ movie, onRefresh }) => {
  const [showModal, setShowModal] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Limpiador de nombre (Lo definimos como función interna para reusar)
  const getCleanName = (rawName) => {
    let name = rawName.replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ');
    const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas)\b/gi;
    return name.replace(technicalJunk, '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
  };

  // 2. Definir todas las funciones ANTES del return
  const handleOpenFix = async (e) => {
    e.stopPropagation();
    const cleanName = getCleanName(movie.name);
    
    setShowModal(true);
    setLoading(true);
    try {
      const data = await movieService.searchTMDB(cleanName);
      setCandidates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSearch = async (query) => {
    if (!query) return;
    setLoading(true);
    try {
      const data = await movieService.searchTMDB(query);
      setCandidates(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPoster = async (posterUrl) => {
    try {
      await movieService.fixMatch(movie.name, posterUrl);
      setShowModal(false);
      if (onRefresh) onRefresh(); 
    } catch (err) {
      alert("Error al actualizar");
    }
  };

  // 3. RECIÉN AQUÍ VA EL RETURN
  return (
    <>
      <div className="movie-card-hover position-relative bg-dark rounded overflow-hidden shadow">
        <div className="ratio ratio-2x3">
          <img 
            src={movie.poster || 'https://via.placeholder.com/500x750?text=No+Poster'} 
            className="object-fit-cover w-100 h-100"
            alt={movie.name}
          />
        </div>

        <div className="hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center">
          <button 
            className="btn btn-primary rounded-circle p-3 mb-2 shadow"
            onClick={() => movieService.play(movie.index)}
          >
            <Play fill="white" size={28} />
          </button>
          
          <button 
            className="btn btn-sm btn-outline-light position-absolute top-0 end-0 m-2 opacity-75"
            onClick={handleOpenFix}
          >
            <Settings size={18} />
          </button>
        </div>

        <div className="p-2 bg-gradient-dark">
          <p className="small text-truncate m-0 fw-light text-white-50">{movie.name}</p>
        </div>
      </div>

      <FixMatchModal 
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        candidates={candidates}
        loading={loading}
        onSelect={handleSelectPoster}
        onSearchManual={handleManualSearch}
        defaultSearch={getCleanName(movie.name)}
      />
    </>
  );
};

export default MovieCard;

// import React, { useState } from 'react';
// import { Play, Settings } from 'lucide-react';
// import { movieService } from '../services/api';
// import FixMatchModal from './FixMatchModal';

// const MovieCard = ({ movie, onRefresh }) => {
//   const [showModal, setShowModal] = useState(false);
//   const [candidates, setCandidates] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const handleManualSearch = async (query) => {
//     if (!query) return;
//     setLoading(true);
//     try {
//         const data = await movieService.searchTMDB(query);
//         setCandidates(data);
//     } catch (err) {
//         console.error("Error en búsqueda manual:", err);
//     } finally {
//         setLoading(false);
//     }
// };

// const handleOpenFix = async (e) => {
//     e.stopPropagation();
    
//     // 1. Tu lógica de limpieza que ya tenemos (la mejorada)
//     let name = movie.name.replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ');
//     const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas)\b/gi;
    
//     let cleanName = name
//         .replace(technicalJunk, '')
//         .replace(/\[.*?\]/g, '')
//         .replace(/\s+/g, ' ')
//         .trim();

//     // 2. Seteamos los candidatos con la búsqueda automática
//     setLoading(true);
//     setShowModal(true);
    
//     try {
//         const data = await movieService.searchTMDB(cleanName);
//         setCandidates(data);
//     } catch (err) {
//         console.error(err);
//     } finally {
//         setLoading(false);
//     }
// };

// return (
//     <>
//         {/* ... */}
//         <FixMatchModal 
//             isOpen={showModal}
//             onClose={() => setShowModal(false)}
//             candidates={candidates}
//             loading={loading}
//             onSelect={handleSelectPoster}
//             onSearchManual={handleManualSearch}
//             defaultSearch={movie.name.replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ')} // <--- PASAMOS EL NOMBRE AQUÍ
//         />
//     </>
// );
// //  
//   const handleSelectPoster = async (posterUrl) => {
//     try {
//       await movieService.fixMatch(movie.name, posterUrl);
//       setShowModal(false);
//       if (onRefresh) onRefresh(); // Recarga la lista en App.jsx para ver el cambio
//     } catch (err) {
//       alert("No se pudo actualizar el póster");
//     }
//   };

//   return (
//     <>
//       <div className="movie-card-hover position-relative bg-dark rounded overflow-hidden shadow">
//         <div className="ratio ratio-2x3">
//           <img 
//             src={movie.poster || 'https://via.placeholder.com/500x750?text=No+Poster'} 
//             className="object-fit-cover w-100 h-100"
//             alt={movie.name}
//           />
//         </div>

//         {/* Overlay con botones */}
//         <div className="hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center">
//           <button 
//             className="btn btn-primary rounded-circle p-3 mb-2 shadow"
//             onClick={() => movieService.play(movie.index)}
//           >
//             <Play fill="white" size={28} />
//           </button>
          
//           <button 
//             className="btn btn-sm btn-outline-light position-absolute top-0 end-0 m-2 opacity-75"
//             onClick={handleOpenFix}
//             title="Corregir carátula"
//           >
//             <Settings size={18} />
//           </button>
//         </div>

//         <div className="p-2 bg-gradient-dark">
//           <p className="small text-truncate m-0 fw-light text-white-50">{movie.name}</p>
//         </div>
//       </div>

//       <FixMatchModal 
//             isOpen={showModal}
//             onClose={() => setShowModal(false)}
//             candidates={candidates}
//             loading={loading}
//             onSelect={handleSelectPoster}
//             onSearchManual={handleManualSearch} // <--- PASAMOS LA FUNCIÓN AQUÍ
//         />
//     </>
//   );
// };

// export default MovieCard;




// // import React, { useState } from 'react';
// // import { Play, Info, Folder } from 'lucide-react';
// // import { getFileUrl, playVideo } from '../services/api.js';
// // import toast from 'react-hot-toast';
// // import { movieService } from '../services/api';


// // const MovieCard = ({ movie }) => {
// //     const [isLoaded, setIsLoaded] = useState(false);

// //     // LÓGICA DE PRIORIDAD DE IMAGEN:
// //     // 1. Poster oficial de TMDB (si el indexador lo encontró)
// //     // 2. Si el archivo es una imagen, mostrarla directamente
// //     // 3. Imagen por defecto si no hay ninguna de las anteriores
// //     const posterUrl = movie.poster 
// //         ? movie.poster 
// //         : (movie.type === 'image' 
// //             ? getFileUrl(movie.fullPath) 
// //             : 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=500&auto=format&fit=crop');

// //             const handlePlay = async () => {
// //         try {
// //             console.log("Intentando reproducir index:", movie.index);
// //             await movieService.play(movie.index);
// //         } catch (error) {
// //             console.error("Error al intentar reproducir:", error);
// //             alert("No se pudo abrir el video");
// //         }
// //     };
// //     // const handlePlay = (e) => {
// //     //     e.stopPropagation(); // Evita conflictos de clics
// //     //     playVideo(movie.fullPath);
// //     //     toast.success(`Reproduciendo: ${movie.name}`, {
// //     //         icon: '🎬',
// //     //         style: { borderRadius: '10px', background: '#333', color: '#fff' }
// //     //     });
// //     // };

// //     return (
// //         <div className="movie-card-hover" onClick={handlePlay}>
// //         <div className="card h-100 shadow-lg border-0 bg-dark text-white overflow-hidden movie-card-hover">
// //             <div className="position-relative ratio ratio-2x3 bg-black">
// //                 {/* Spinner mientras carga la imagen */}
// //                 {!isLoaded && (
// //                     <div className="d-flex align-items-center justify-content-center position-absolute w-100 h-100">
// //                         <div className="spinner-border text-primary spinner-border-sm" role="status"></div>
// //                     </div>
// //                 )}
                
// //                 <img 
// //                     src={posterUrl} 
// //                     className={`card-img-top object-fit-cover transition-all duration-500 ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
// //                     alt={movie.name}
// //                     loading="lazy"
// //                     onLoad={() => setIsLoaded(true)}
// //                 />

// //                 {/* Overlay que aparece al hacer Hover */}
// //                 <div className="card-img-overlay d-flex flex-column justify-content-center align-items-center opacity-0 hover-overlay transition-all duration-300">
// //                     <button 
// //                         onClick={handlePlay}
// //                         className="btn btn-primary rounded-circle p-3 mb-2 shadow-lg transform-hover"
// //                         title="Reproducir en VLC"
// //                     >
// //                         <Play size={32} fill="white" />
// //                     </button>
// //                     <span className="badge bg-primary px-3 py-2 shadow-sm">VER AHORA</span>
// //                 </div>
// //             </div>
            
// //             <div className="card-body p-2 bg-gradient-dark">
// //                 <h6 className="card-title text-truncate mb-1 small fw-bold" title={movie.name}>
// //                     {movie.name}
// //                 </h6>
// //                 <div className="d-flex justify-content-between align-items-center">
// //                     <span className="badge bg-black border border-secondary text-uppercase" style={{ fontSize: '0.6rem' }}>
// //                         {movie.category}
// //                     </span>
// //                     <small className="text-muted" style={{ fontSize: '0.65rem' }}>
// //                         <Folder size={10} className="me-1" />
// //                         Disco {movie.index}
// //                     </small>
// //                 </div>
// //             </div>
// //         </div>
// //         </div>
// //     );
// // };

// // export default MovieCard;


