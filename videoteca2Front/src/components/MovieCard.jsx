// //src/components/MovieCard.jsx
import React, { useState } from 'react';
import { Play, Settings } from 'lucide-react';
import { movieService } from '../services/api';
import FixMatchModal from './FixMatchModal';
import MovieInfoModal from './MovieInfoModal'; // El nuevo componente que creamos

const MovieCard = ({ movie, onRefresh }) => {
  const [showFixModal, setShowFixModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Limpiador de nombre para búsquedas en TMDB
  const getCleanName = (rawName) => {
    let name = rawName.replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ');
    const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas)\b/gi;
    return name.replace(technicalJunk, '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
  };

  // 2. Lógica para el Modal de Corregir Póster (Fix Match)
  const handleOpenFix = async (e) => {
    e.stopPropagation(); // Evita que se abra el modal de información al hacer clic en ajustes
    const cleanName = getCleanName(movie.name);
    
    setShowFixModal(true);
    setLoading(true);
    try {
      const data = await movieService.searchTMDB(cleanName);
      setCandidates(data);
    } catch (err) {
      console.error("Error buscando candidatos:", err);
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
      // Nota: Si el candidato trae ID de TMDB, podrías pasarlo aquí también
      await movieService.fixMatch(movie.name, posterUrl);
      setShowFixModal(false);
      if (onRefresh) onRefresh(); 
    } catch (err) {
      alert("Error al actualizar el póster");
    }
  };

  // 3. Lógica para abrir la ficha de detalles
  const handleCardClick = () => {
    setShowInfoModal(true);
  };

  const handlePlayMovie = (e) => {
    if (e) e.stopPropagation();
    movieService.play(movie.index);
  };

  return (
    <>
      <div 
        className="movie-card-hover position-relative bg-dark rounded overflow-hidden shadow cursor-pointer"
        onClick={handleCardClick}
        style={{ transition: 'transform 0.3s ease' }}
      >
        {/* IMAGEN DEL PÓSTER */}
        <div className="ratio ratio-2x3">
          <img 
            src={movie.poster || 'https://via.placeholder.com/500x750?text=Sin+Poster'} 
            className="object-fit-cover w-100 h-100"
            alt={movie.name}
          />
        </div>

        {/* OVERLAY AL PASAR EL MOUSE (Hover) */}
        <div className="hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center">
          {/* Botón Play Directo */}
          <button 
            className="btn btn-primary rounded-circle p-3 mb-2 shadow-lg"
            onClick={handlePlayMovie}
          >
            <Play fill="white" size={28} />
          </button>
          
          <span className="small fw-bold text-white shadow-sm">Ver detalles</span>

          {/* Botón Ajustes (Esquina superior derecha) */}
          <button 
            className="btn btn-sm btn-outline-light position-absolute top-0 end-0 m-2 opacity-75 border-0"
            onClick={handleOpenFix}
            title="Corregir información"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* PIE DE TARJETA (Nombre del archivo) */}
        <div className="p-2 bg-gradient-dark">
          <p className="small text-truncate m-0 fw-light text-white-50" title={movie.name}>
            {movie.name}
          </p>
        </div>
      </div>

      {/* MODAL 1: INFORMACIÓN ESTILO NETFLIX */}
      <MovieInfoModal 
        isOpen={showInfoModal}
        movie={movie}
        onClose={() => setShowInfoModal(false)}
        onPlay={handlePlayMovie}
      />

      {/* MODAL 2: CORREGIR PÓSTER / BÚSQUEDA TMDB */}
      <FixMatchModal 
        isOpen={showFixModal}
        onClose={() => setShowFixModal(false)}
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



/*************************************************************************************** */
// import React, { useState } from 'react';
// import { Play, Settings } from 'lucide-react';
// import { movieService } from '../services/api';
// import FixMatchModal from './FixMatchModal';
// import MovieInfoModal from './MovieInfoModal';

// const MovieCard = ({ movie, onRefresh }) => {
//   const [showModal, setShowModal] = useState(false);
//   const [candidates, setCandidates] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [showFixModal, setShowFixModal] = useState(false);
//   const [showInfoModal, setShowInfoModal] = useState(false);

//   // 1. Limpiador de nombre (Lo definimos como función interna para reusar)
//   const getCleanName = (rawName) => {
//     let name = rawName.replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ');
//     const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas)\b/gi;
//     return name.replace(technicalJunk, '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
//   };

//   // 2. Definir todas las funciones ANTES del return
//   const handleOpenFix = async (e) => {
//     e.stopPropagation();
//     const cleanName = getCleanName(movie.name);
    
//     setShowModal(true);
//     setLoading(true);
//     try {
//       const data = await movieService.searchTMDB(cleanName);
//       setCandidates(data);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleManualSearch = async (query) => {
//     if (!query) return;
//     setLoading(true);
//     try {
//       const data = await movieService.searchTMDB(query);
//       setCandidates(data);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSelectPoster = async (posterUrl) => {
//     try {
//       await movieService.fixMatch(movie.name, posterUrl);
//       setShowModal(false);
//       if (onRefresh) onRefresh(); 
//     } catch (err) {
//       alert("Error al actualizar");
//     }
//   };

//   // 3. RECIÉN AQUÍ VA EL RETURN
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
//           >
//             <Settings size={18} />
//           </button>
//         </div>

//         <div className="p-2 bg-gradient-dark">
//           <p className="small text-truncate m-0 fw-light text-white-50">{movie.name}</p>
//         </div>
//       </div>

//       <FixMatchModal 
//         isOpen={showModal}
//         onClose={() => setShowModal(false)}
//         candidates={candidates}
//         loading={loading}
//         onSelect={handleSelectPoster}
//         onSearchManual={handleManualSearch}
//         defaultSearch={getCleanName(movie.name)}
//       />
//     </>
//   );
// };

// export default MovieCard;
