import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Film, Monitor, RefreshCw, AlertCircle } from 'lucide-react';
import MovieCard from './components/MovieCard';
import { movieService } from './services/api';

function App() {
  const [movies, setMovies] = useState([]);          // Lista maestra (original)
  const [filteredMovies, setFilteredMovies] = useState([]); // Lista para mostrar/filtrar
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState({ drives_online: 0, total_drives: 0 });

  // 1. Cargar datos iniciales (Películas y Estado de Discos)
  const fetchData = async () => {
    try {
      setLoading(true);
      const [movieData, healthData] = await Promise.all([
        movieService.getAll(),
        axios.get('http://localhost:5000/api/health').then(res => res.data)
      ]);

      setMovies(movieData);
      setFilteredMovies(movieData);
      setStatus(healthData);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 2. Lógica de Filtrado (Buscador)
  useEffect(() => {
    const results = movies.filter(movie => {
      // Normalizamos: quitamos puntos/guiones y pasamos a minúsculas
      const cleanMovieName = movie.name.replace(/[._-]/g, ' ').toLowerCase();
      const cleanSearch = searchTerm.toLowerCase();

      return cleanMovieName.includes(cleanSearch);
    });
    setFilteredMovies(results);
  }, [searchTerm, movies]);

  // useEffect(() => {
  //   const results = movies.filter(movie =>
  //     movie.name.toLowerCase().includes(searchTerm.toLowerCase())
  //   );
  //   setFilteredMovies(results);
  // }, [searchTerm, movies]);

  return (
    <div className="min-vh-100 bg-black text-white font-sans">
      {/* --- NAVBAR --- */}
      <nav className="navbar navbar-dark bg-dark bg-opacity-75 sticky-top backdrop-blur border-bottom border-secondary">
        <div className="container-fluid px-4">
          <div className="d-flex align-items-center gap-2">
            <Film className="text-primary" size={32} />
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
            <div className={`d-flex align-items-center gap-2 px-3 py-1 rounded-pill ${status.status === 'OK' ? 'bg-success' : 'bg-warning'} bg-opacity-10 border border-${status.status === 'OK' ? 'success' : 'warning'}`}>
              <Monitor size={16} className={status.status === 'OK' ? 'text-success' : 'text-warning'} />
              <span className="small fw-medium">
                Discos: {status.drives_online}/{status.total_drives}
              </span>
            </div>
            <button
              onClick={fetchData}
              className="btn btn-outline-secondary btn-sm rounded-circle p-2"
              title="Actualizar biblioteca"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="container-fluid p-4">
        {loading ? (
          <div className="d-flex flex-column align-items-center justify-content-center mt-5">
            <div className="spinner-border text-primary mb-3" role="status" style={{ width: '3rem', height: '3rem' }}></div>
            <p className="text-muted">Escaneando biblioteca de medios...</p>
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-5 row-cols-xl-6 g-4">
            {filteredMovies.map((movie) => (
              <div className="col" key={movie.index}>
                <MovieCard
                  movie={movie}
                  onRefresh={fetchData} // Importante para que el modal refresque App.jsx
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center mt-5 p-5 bg-dark rounded-4 border border-secondary border-dashed">
            <AlertCircle size={48} className="text-muted mb-3" />
            <h3 className="text-white-50">No se encontraron archivos</h3>
            <p className="text-muted">Asegúrate de que las rutas en el archivo .env sean correctas.</p>
          </div>
        )}
      </main>

      {/* --- FOOTER --- */}
      <footer className="mt-auto py-4 text-center text-muted border-top border-secondary border-opacity-25">
        <small>© 2026 Videoteca Local Server • {movies.length} Títulos indexados</small>
      </footer>
    </div>
  );
}

export default App;
