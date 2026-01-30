// videoteca2Front/src/services/api.js

import axios from 'axios';

// Permite configurar el server sin tocar código:
// - Windows PowerShell: $env:VITE_API_URL="http://localhost:5000/api"; npm run dev
// - .env: VITE_API_URL=http://localhost:5000/api
const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: { 'Content-Type': 'application/json' }
});

export const movieService = {
    getAll: async () => {
        try {
            const res = await api.get('/browse');
            return Array.isArray(res.data) ? res.data : [];
        } catch (_error) {
            return [];
        }
    },

    play: async (index) => {
        const res = await api.post('/play', { index });
        return res.data;
    },

    getDetails: async (title) => {
        // Asegúrate que la URL aquí sea exactamente '/movie-details'
        const response = await api.get(`/movie-details?id=${encodeURIComponent(title)}`);
        return response.data;
    },

    searchTMDB: async (fileName) => {
        try {
            const response = await api.get(`/search-tmdb`, { params: { query: fileName } });
            return response.data;
        } catch (_error) {
            return [];
        }
    },

    fixMatch: async (fileName, posterUrl) => {
        // Enviamos la URL completa para que el backend la guarde tal cual
        const res = await api.post('/fix-match', { fileName, posterUrl });
        return res.data;
    },

    getSettings: async () => {
        try {
            const res = await api.get('/settings');
            return res.data; // El backend ahora enviará isFirstStart: true si no hay rutas
        } catch (error) {
            return { paths: [], isFirstStart: true };
        }
    },

    saveSettings: async (paths) => {
        const res = await api.post('/settings', { paths });
        return res.data;
    },

    browseFolder: async (path) => {
        const response = await api.post('/explorer/browse', { path });
        return response.data;
    },

    scanLibrary: async () => {
            try {
                // Intentamos llamar a /scan, si da 404, usamos /browse como fallback
                const res = await api.post('/scan');
                
                console.log("✅ Biblioteca escaneada con /scan");
                console.log('datos:',res.data);

                return res.data;
            } catch (error) {
                if (error?.response && error.response.status === 404) {
                    console.warn("⚠️ Endpoint /scan no encontrado, reintentando con /browse");
                    const fallback = await api.get('/browse');
                    return fallback.data;
                }
                throw error;
            }
        }
};

export const getFileUrl = (path) => `${API_URL}/view?path=${encodeURIComponent(path)}`;
export default movieService;

// import axios from 'axios';

// // 1. Configuración de la URL base (Puerto 5000 según tu código)
// const API_URL = 'http://localhost:5000/api';

// // 2. Creación de la instancia de Axios
// const api = axios.create({
//     baseURL: API_URL,
//     headers: {
//         'Content-Type': 'application/json'
//     }
// });

// // 3. Objeto de servicios unificado
// export const movieService = {
//     // Obtener todas las películas de la biblioteca local
//     getAll: async () => {
//         const res = await api.get('/browse');
//         return res.data;
//     },

//     // Reproducir una película por su índice
//     play: async (index) => {
//         const res = await api.post('/play', { index });
//         return res.data;
//     },

//     // Obtener detalles extendidos de TMDB (Cast, Rating, etc.)
//     getDetails: async (query) => {
//         try {
//             const res = await api.get('/movie-details', { 
//                 params: { id: query } 
//             });
//             return res.data;
//         } catch (error) {
//             console.error("❌ Error en getDetails service:", error.response?.status, error.message);
//             throw error;
//         }
//     },

//     // Buscar una película manualmente en TMDB
//     searchTMDB: async (fileName) => {
//         try {
//             const response = await api.get(`/search-tmdb`, {
//                 params: { query: fileName }
//             });
//             return response.data;
//         } catch (error) {
//             console.error("❌ Error en searchTMDB:", error);
//             return [];
//         }
//     },

//     // Forzar una coincidencia correcta de póster/info
//     fixMatch: async (fileName, posterUrl) => {
//         const res = await api.post('/fix-match', { fileName, posterUrl });
//         return res.data;
//     },

//     // --- SECCIÓN DE AJUSTES Y EXPLORADOR ---

//     // Obtener las rutas configuradas actualmente
//     getSettings: async () => {
//         try {
//             const res = await api.get('/settings');
//             return res.data;
//         } catch (error) {
//             console.error("Error al obtener settings:", error);
//             return { paths: [] };
//         }
//     },

//     // Guardar nuevas rutas de carpetas
//     saveSettings: async (paths) => {
//         try {
//             const res = await api.post('/settings', { paths });
//             return res.data;
//         } catch (error) {
//             console.error("Error al guardar settings:", error);
//             throw error;
//         }
//     },

//     // Navegar por el sistema de archivos del servidor
//     browseFolder: async (path) => {
//         try {
//             // Se envía la ruta deseada al backend para obtener discos/subcarpetas
//             const response = await api.post('/explorer/browse', { path });
//             return response.data;
//         } catch (error) {
//             console.error("Error al navegar por carpetas:", error);
//             throw error;
//         }
//     },
 
//     scanLibrary: async () => {
//         const res = await api.post('/scan');
//         return res.data;
//     }
// };

// // 4. Utilidades adicionales exportadas
// export const getFileUrl = (path) => `${API_URL}/view?path=${encodeURIComponent(path)}`;

// // Exportación por defecto
// export default movieService;

