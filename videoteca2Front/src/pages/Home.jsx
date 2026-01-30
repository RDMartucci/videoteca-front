// //Buscar y ver los resultados.

// import React, { useState } from 'react';
// import { getSearch } from '../services/api';
// import MovieCard from '../components/MovieCard';
// import { Search } from 'lucide-react';

// const Home = () => {
//   const [query, setQuery] = useState('');
//   const [results, setResults] = useState([]);

//   const handleSearch = async (e) => {
//     e.preventDefault();
//     const { data } = await getSearch(query);
//     setResults(data.results);
//   };

//   return (
//     <div className="container mt-4">
//       <form onSubmit={handleSearch} className="mb-5 position-relative">
//         <div className="input-group input-group-lg shadow">
//           <span className="input-group-text bg-dark border-0 text-white"><Search /></span>
//           <input 
//             type="text" 
//             className="form-control bg-dark text-white border-0" 
//             placeholder="Buscar películas, series o archivos..."
//             onChange={(e) => setQuery(e.target.value)}
//           />
//         </div>
//       </form>

//       <div className="row row-cols-2 row-cols-md-3 row-cols-lg-5 g-4">
//         {results.map((item, idx) => (
//           <div className="col" key={idx}>
//             <MovieCard movie={item} />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default Home;


import React, { useState } from 'react';
import { getSearch } from '../services/api.js';
import MovieCard from '../components/MovieCard.jsx';
import { Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (query.length < 3) return toast.error("Escribe al menos 3 letras");
        
        setIsSearching(true);
        try {
            const { data } = await getSearch(query);
            setResults(data.results);
            if (data.results.length === 0) toast("No se encontraron resultados", { icon: '🔍' });
        } catch (err) {
            console.error(err);
            toast.error("Error al conectar con el servidor");
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="container mt-4 animate__animated animate__fadeIn">
            <div className="row justify-content-center mb-5">
                <div className="col-md-8">
                    <form onSubmit={handleSearch} className="input-group input-group-lg shadow-lg">
                        <span className="input-group-text bg-dark border-secondary text-primary">
                            {isSearching ? <Loader2 className="spinner" /> : <Search />}
                        </span>
                        <input 
                            type="text" 
                            className="form-control bg-dark text-white border-secondary" 
                            placeholder="Buscar en tus discos..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        <button className="btn btn-primary px-4 fw-bold" type="submit">BUSCAR</button>
                    </form>
                </div>
            </div>

            <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 row-cols-xl-5 g-4">
                {results.map((movie, idx) => (
                    <div className="col" key={idx}>
                        <MovieCard movie={movie} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Home;