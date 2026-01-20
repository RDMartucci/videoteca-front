// src/components/MovieInfoModal.jsx
import React, { useEffect, useState } from 'react';
import { X, Play, Star, Clock, Users, Film, Calendar, Info } from 'lucide-react';
import { movieService } from '../services/api';
import { getCleanName } from '../utils/cleaner';


const MovieInfoModal = ({ isOpen, movie, onClose, onPlay }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTrailer, setShowTrailer] = useState(false);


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
                    <span className="border border-secondary px-1 py-0 rounded" style={{ fontSize: '0.65rem' }}>4K Ultra HD</span>
                    {details?.runtime && (
                      <div className="d-flex align-items-center gap-1">
                        <Clock size={14} /> {details.runtime} min
                      </div>
                    )}
                  </div>

                  {/* SINOPSIS */}
                  <p className="text-synopsis fs-5 mb-4">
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
                {/* COLUMNA LATERAL: REPARTO Y DIRECCIÓN */}
                <div className="col-lg-4">
                  <div className="mb-4">
                    {/* Antes: text-muted small. Ahora: text-white-50 con espaciado moderno */}
                    <span className="text-white-50 x-small text-uppercase fw-bold tracking-wider mb-2 d-block">
                      Elenco
                    </span>
                    <p className="small text-light opacity-75 lh-sm">
                      {details?.cast?.length > 0 ? details.cast.join(', ') : 'No disponible'}
                    </p>
                  </div>

                  <div className="mb-4">
                    <span className="text-white-50 x-small text-uppercase fw-bold tracking-wider mb-2 d-block">
                      Dirección
                    </span>
                    <p className="small text-light opacity-75">
                      {details?.director || 'Desconocido'}
                    </p>
                  </div>

                  {/* Caja de información de archivo (Ubicación) */}
                  <div className="p-3 bg-secondary bg-opacity-10 rounded-3 border border-white border-opacity-10">
                    <div className="d-flex align-items-center gap-2 text-info opacity-75 mb-1">
                      <Info size={14} />
                      <span className="x-small fw-bold text-uppercase">Ruta del archivo</span>
                    </div>
                    <p className="x-small text-white-50 text-truncate mb-0" title={movie.path}>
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