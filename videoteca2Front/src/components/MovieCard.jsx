// // // // // // // //src/components/MovieCard.jsx
// src/components/MovieCard.jsx
import React, { useState } from 'react';
import { Play, Info } from 'lucide-react';

const MovieCard = ({ movie, onPlay, onInfo }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="movie-card position-relative overflow-hidden bg-dark shadow"
      style={{ borderRadius: '12px', aspectRatio: '2/3', cursor: 'pointer', transition: '0.3s' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <img 
        src={movie.poster || 'https://via.placeholder.com/500x750?text=Sin+Poster'} 
        className="w-100 h-100 object-fit-cover"
        style={{ transition: '0.3s', filter: isHovered ? 'brightness(0.3)' : 'brightness(1)' }}
      />
      {isHovered && (
        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-3">
          <button className="btn btn-primary rounded-circle p-3 shadow" onClick={(e) => { e.stopPropagation(); onPlay(); }}>
            <Play fill="white" size={24} />
          </button>
          <button className="btn btn-light rounded-circle p-2 shadow" onClick={(e) => { e.stopPropagation(); onInfo(); }}>
            <Info size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default MovieCard;




// import React, { useState } from 'react';
// import { Play, Info, Search } from 'lucide-react';

// const MovieCard = ({ movie, onPlay, onInfo, onFixMatch }) => {
//   const [isHovered, setIsHovered] = useState(false);

//   return (
//     <div 
//       className="movie-card position-relative overflow-hidden shadow-sm bg-dark"
//       style={{ 
//         borderRadius: '12px',
//         aspectRatio: '2/3',
//         cursor: 'pointer',
//         transition: 'transform 0.3s ease'
//       }}
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       <img 
//         src={movie.poster || 'https://via.placeholder.com/500x750?text=Sin+Poster'} 
//         alt={movie.name}
//         className="w-100 h-100 object-fit-cover"
//         style={{
//           transition: 'all 0.3s ease',
//           filter: isHovered ? 'brightness(0.3) blur(2px)' : 'brightness(1)',
//           transform: isHovered ? 'scale(1.05)' : 'scale(1)'
//         }}
//       />

//       {isHovered && (
//         <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-2">
//           {/* Botón de Reproducir */}
//           <button 
//             className="btn btn-primary rounded-circle p-3 shadow hover-scale"
//             onClick={(e) => { e.stopPropagation(); onPlay(); }}
//           >
//             <Play fill="white" size={24} />
//           </button>
          
//           <div className="d-flex gap-2">
//             {/* Botón de Información */}
//             <button 
//               className="btn btn-light rounded-circle p-2 shadow hover-scale"
//               onClick={(e) => { e.stopPropagation(); onInfo(); }}
//               title="Información"
//             >
//               <Info size={18} />
//             </button>

//             {/* BOTÓN VOLVER A BUSCAR PÓSTER (FIX MATCH) */}
//             <button 
//               className="btn btn-warning rounded-circle p-2 shadow hover-scale"
//               onClick={(e) => { e.stopPropagation(); onFixMatch(); }}
//               title="Corregir Póster"
//             >
//               <Search size={18} />
//             </button>
//           </div>
//         </div>
//       )}

//       {!movie.poster && (
//         <div className="position-absolute bottom-0 start-0 w-100 p-2 bg-black bg-opacity-75">
//           <p className="small text-white text-truncate m-0 text-center" style={{fontSize: '0.7rem'}}>
//             {movie.name}
//           </p>
//         </div>
//       )}
      
//       <style>{`
//         .movie-card:hover { transform: translateY(-8px); }
//         .hover-scale:hover { transform: scale(1.15); transition: 0.2s; }
//       `}</style>
//     </div>
//   );
// };

// export default MovieCard;




// import React, { useState } from 'react';
// import { Play, Info } from 'lucide-react';

// const MovieCard = ({ movie, onPlay, onInfo }) => {
//   const [isHovered, setIsHovered] = useState(false);

//   // Variables CSS modernas para la tarjeta
//   const cardStyle = {
//     '--card-radius': '12px',
//     '--accent-color': '#3b82f6',
//     '--transition-speed': '0.3s'
//   };

//   return (
//     <div 
//       className="movie-card position-relative overflow-hidden shadow-sm"
//       style={{ 
//         ...cardStyle,
//         borderRadius: 'var(--card-radius)',
//         aspectRatio: '2/3',
//         cursor: 'pointer',
//         backgroundColor: '#1a1d21', // Fondo oscuro mientras carga
//         transition: 'transform var(--transition-speed) ease'
//       }}
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//     >
//       {/* IMAGEN DEL PÓSTER - Aquí es donde estaba el problema */}
//       <img 
//         src={movie.poster || 'https://via.placeholder.com/500x750?text=Sin+Poster'} 
//         alt={movie.name}
//         className="w-100 h-100 object-fit-cover"
//         style={{
//           transition: 'filter var(--transition-speed), transform var(--transition-speed)',
//           filter: isHovered ? 'brightness(0.4) blur(2px)' : 'brightness(1)',
//           transform: isHovered ? 'scale(1.05)' : 'scale(1)'
//         }}
//       />

//       {/* OVERLAY DE BOTONES AL HACER HOVER */}
//       {isHovered && (
//         <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-3 animate-fadeIn">
//           <button 
//             className="btn btn-primary rounded-circle p-3 shadow-lg hover-scale"
//             onClick={(e) => { e.stopPropagation(); onPlay(movie.index); }}
//             title="Reproducir"
//           >
//             <Play fill="white" size={24} />
//           </button>
          
//           <button 
//             className="btn btn-light rounded-circle p-2 shadow-lg hover-scale"
//             onClick={(e) => { e.stopPropagation(); onInfo(movie); }}
//             title="Información"
//           >
//             <Info size={20} />
//           </button>
//         </div>
//       )}

//       {/* TÍTULO INFERIOR (Opcional, solo si el poster no carga bien) */}
//       {!movie.poster && (
//         <div className="position-absolute bottom-0 start-0 w-100 p-2 bg-dark bg-opacity-75 text-center">
//           <span className="x-small text-white text-truncate d-block">{movie.name}</span>
//         </div>
//       )}

//       <style>{`
//         .movie-card:hover { transform: translateY(-5px); z-index: 10; }
//         .hover-scale:hover { transform: scale(1.1); transition: 0.2s; }
//         .animate-fadeIn { animation: fadeIn 0.3s ease-in; }
//         @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
//         .x-small { font-size: 0.7rem; }
//       `}</style>
//     </div>
//   );
// };

// export default MovieCard;

/*************************************************************************************** */
// // src/components/MovieCard.jsx
// import React, { useState, useEffect } from 'react';
// import { Play, Settings } from 'lucide-react';
// import { movieService, getFileUrl } from '../services/api';
// import FixMatchModal from './FixMatchModal';
// import MovieInfoModal from './MovieInfoModal';

// const MovieCard = ({ movie, onRefresh }) => {
//   const [showFixModal, setShowFixModal] = useState(false);
//   const [showInfoModal, setShowInfoModal] = useState(false);
//   const [candidates, setCandidates] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [tmdbPoster, setTmdbPoster] = useState(null);

//   const getCleanName = (rawName) => {
//     let name = (rawName || '').replace(/\.[^/.]+$/, "").replace(/[._-]/g, ' ');
//     const technicalJunk = /\b(\d{3,4}p|x26[45]|h264|hevc|10bit|aac\d?|dts|ac3|5\s1|bluray|brrip|webrip|web\sdl|hdtv|yts|mx|dual|lat|cas)\b/gi;
//     return name.replace(technicalJunk, '').replace(/\[.*?\]/g, '').replace(/\s+/g, ' ').trim();
//   };

//   useEffect(() => {
//     if (!movie.poster && !tmdbPoster) {
//       const query = getCleanName(movie.name);
//       movieService.searchTMDB(query)
//         .then(data => {
//           if (data && data.length > 0) {
//             const bestMatch = data.find(c => c.poster);
//             if (bestMatch) {
//               setTmdbPoster(bestMatch.poster);
//             }
//           }
//         })
//         .catch(err => console.error("Error cargando poster de TMDB:", err));
//     }
//   }, [movie.name, movie.poster]);

//   const handleOpenFix = async (e) => {
//     e.stopPropagation();
//     const cleanName = getCleanName(movie.name);
//     setShowFixModal(true);
//     setLoading(true);
//     try {
//       const data = await movieService.searchTMDB(cleanName);
//       setCandidates(data || []);
//     } catch (err) {
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // --- CORRECCIÓN DE RENDERIZADO DE POSTER Y PLACEHOLDER ---
//   const renderPoster = () => {
//     const cleanTitle = getCleanName(movie.name);
//     // Placeholder confiable si no hay nada
//     const placeholder = `https://placehold.co/500x750/000000/FFFFFF?text=${encodeURIComponent(cleanTitle)}`;
    
//     if (movie.poster) {
//       return movie.poster.startsWith('http') ? movie.poster : getFileUrl(movie.poster);
//     }
    
//     return tmdbPoster || placeholder;
//   };

//   return (
//     <>
//       <div className="movie-card-hover position-relative bg-dark rounded overflow-hidden shadow cursor-pointer h-100 d-flex flex-column" onClick={() => setShowInfoModal(true)}>
//         <div className="ratio ratio-2x3 flex-shrink-0 bg-secondary bg-opacity-10">
//           <img 
//             src={renderPoster()} 
//             className="object-fit-cover w-100 h-100" 
//             alt={movie.name} 
//             // Manejo de error si la URL de TMDB o local falla
//             onError={(e) => {
//               e.target.onerror = null; 
//               e.target.src = `https://placehold.co/500x750/000000/FFFFFF?text=${encodeURIComponent(getCleanName(movie.name))}`;
//             }}
//           />
//         </div>
//         <div className="hover-overlay position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center z-3">
//           <button className="btn btn-primary rounded-circle p-3 mb-2 shadow-lg" onClick={(e) => { e.stopPropagation(); movieService.play(movie.index); }}>
//             <Play fill="white" size={28} />
//           </button>
//           <button className="btn btn-sm btn-outline-light position-absolute top-0 end-0 m-2 border-0 bg-dark bg-opacity-50" onClick={handleOpenFix}>
//             <Settings size={18} />
//           </button>
//         </div>
//         <div className="p-2 bg-gradient-dark mt-auto" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}>
//           <p className="x-small text-truncate m-0 text-white fw-medium">{getCleanName(movie.name)}</p>
//           <p className="x-small text-truncate m-0 text-white-50 opacity-50" style={{ fontSize: '0.65rem' }}>{movie.name}</p>
//         </div>
//       </div>

//       {showInfoModal && (
//         <MovieInfoModal 
//           isOpen={showInfoModal} 
//           movie={movie} 
//           onClose={() => setShowInfoModal(false)} 
//           onPlay={() => movieService.play(movie.index)} 
//         />
//       )}
      
//       {showFixModal && (
//         <FixMatchModal 
//           isOpen={showFixModal} 
//           onClose={() => setShowFixModal(false)} 
//           candidates={candidates} 
//           loading={loading} 
//           onSelect={async (url) => { 
//             await movieService.fixMatch(movie.name, url); 
//             setShowFixModal(false); 
//             if (onRefresh) onRefresh(); 
//           }} 
//           onSearchManual={(q) => movieService.searchTMDB(q).then(setCandidates)} 
//           defaultSearch={getCleanName(movie.name)} 
//         />
//       )}
//     </>
//   );
// };

// export default MovieCard;


