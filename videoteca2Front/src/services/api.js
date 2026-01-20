// //src/services/api.js
import axios from 'axios';

// Definimos la URL base asegurándonos de que incluya /api
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Exportamos funciones individuales y el objeto movieService
export const movieService = {
    getAll: async () => {
        const res = await api.get('/browse');
        return res.data;
    },

    play: async (index) => {
        const res = await api.post('/play', { index });
        return res.data;
    },

    // ESTA ES LA FUNCIÓN CRÍTICA
    getDetails: async (query) => {
        try {
            // Usamos la instancia 'api' para que use http://localhost:5000/api/movie-details
            const res = await api.get('/movie-details', { 
                params: { id: query } 
            });
            return res.data;
        } catch (error) {
            console.error("❌ Error en getDetails service:", error.response?.status, error.message);
            throw error;
        }
    },

    searchTMDB: async (fileName) => {
        const response = await api.get(`/search-tmdb`, {
            params: { query: fileName }
        });
        return response.data;
    },

    fixMatch: async (fileName, posterUrl) => {
        const res = await api.post('/fix-match', { fileName, posterUrl });
        return res.data;
    },

    // Obtener la configuración actual (rutas)
  getSettings: async () => {
    try {
      const res = await api.get('/settings');
      return res.data;
    } catch (error) {
      console.error("Error al obtener settings:", error);
      return { paths: [] }; // Fallback para evitar errores en el modal
    }
  },

  // Guardar las nuevas rutas
  saveSettings: async (paths) => {
    try {
      const res = await api.post('/settings', { paths });
      return res.data;
    } catch (error) {
      console.error("Error al guardar settings:", error);
      throw error;
    }
  },
};

export default movieService;


/**************************************************************************************** */

// //Llamadas al servidor Node.js.
// import axios from 'axios';

// const API_URL = 'http://localhost:5000/api';

// const api = axios.create({
//     baseURL: API_URL,
//     headers: {
//         'Content-Type': 'application/json'
//     }
// });

// export const getSearch = (query) => axios.get(`${API_URL}/search?q=${query}`);
// export const getExplorer = (path) => axios.get(`${API_URL}/explorer?folderPath=${path || ''}`);
// export const getHealth = () => axios.get(`${API_URL}/health`);
// //export const playVideo = (path) => axios.post(`${API_URL}/player/play`, { path });
// export const playVideo = (index) => axios.post(`${API_URL}/play`, { index });
// // Esta URL servirá para las imágenes <img>
// export const getFileUrl = (path) => `${API_URL}/view?path=${encodeURIComponent(path)}`;

// export const deleteFile = (path) => axios.delete(`${API_URL}/explorer/delete`, { data: { path } });
// export const renameFile = (path, newName) => axios.post(`${API_URL}/explorer/rename`, { path, newName });

// export const movieService = {
//     getAll: async () => {
//         const res = await api.get('/browse');
//         return res.data;
//     },

//     play: async (index) => {
//         const res = await api.post('/play', { index });
//         return res.data;
//     },

//     searchTMDB: async (fileName) => {
//         try {
//             // Usamos URLSearchParams para asegurar que el nombre se codifique bien
//             const response = await api.get(`/search-tmdb`, {
//                 params: { query: fileName }
//             });
//             console.log("🔍 URL enviada:", response.config.url + '?' + new URLSearchParams(response.config.params).toString());
//             console.log("📦 Datos recibidos:", response.data);
//             return response.data;
//         } catch (error) {
//             console.error("❌ Error en service:", error);
//             return [];
//         }
//     },

//     fixMatch: async (fileName, posterUrl) => {
//         console.log("🔧 Arreglando coincidencia para:", fileName, "con póster:", posterUrl);
        
//         const res = await api.post('/fix-match', { fileName, posterUrl });
//         return res.data;
//     },


//     getDetails: async (query) => {
//         try {
//             // Forzamos el uso de la instancia 'api' para que use el baseURL correcto
//             const res = await api.get('/movie-details', { 
//                 params: { id: query } 
//             });
//             console.log("✅ Datos recibidos del servidor:", res.data);
//             return res.data;
//         } catch (error) {
//             console.error("❌ Error en getDetails service:", error.response?.status, error.message);
//             throw error;
//         }
//     }

//     // getDetails: async (query) => {
//     //     // Importante: La ruta aquí debe ser EXACTAMENTE la misma que en el router del backend
//     //     const res = await api.get('/movie-details', { 
//     //         params: { id: query } 
//     //     });
//     //     return res.data;
//     // }

//     // getDetails: async (tmdbId, type) => {
//     //     const res = await api.get('/movie-details', { 
//     //         params: { id: tmdbId, type: type || 'movie' } 
//     //     });
//     //     return res.data;
//     // }
// };

// export default movieService;

// export { api };