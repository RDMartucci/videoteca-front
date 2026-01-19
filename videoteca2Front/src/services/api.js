//Llamadas al servidor Node.js.

import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

export const getSearch = (query) => axios.get(`${API_URL}/search?q=${query}`);
export const getExplorer = (path) => axios.get(`${API_URL}/explorer?folderPath=${path || ''}`);
export const getHealth = () => axios.get(`${API_URL}/health`);
//export const playVideo = (path) => axios.post(`${API_URL}/player/play`, { path });
export const playVideo = (index) => axios.post(`${API_URL}/play`, { index });
// Esta URL servirá para las imágenes <img>
export const getFileUrl = (path) => `${API_URL}/view?path=${encodeURIComponent(path)}`;

export const deleteFile = (path) => axios.delete(`${API_URL}/explorer/delete`, { data: { path } });
export const renameFile = (path, newName) => axios.post(`${API_URL}/explorer/rename`, { path, newName });

export const movieService = {
    getAll: async () => {
        const res = await api.get('/browse');
        return res.data;
    },

    play: async (index) => {
        const res = await api.post('/play', { index });
        return res.data;
    },

    searchTMDB: async (fileName) => {
        try {
            // Usamos URLSearchParams para asegurar que el nombre se codifique bien
            const response = await api.get(`/search-tmdb`, {
                params: { query: fileName }
            });
            console.log("🔍 URL enviada:", response.config.url + '?' + new URLSearchParams(response.config.params).toString());
            console.log("📦 Datos recibidos:", response.data);
            return response.data;
        } catch (error) {
            console.error("❌ Error en service:", error);
            return [];
        }
    },

    fixMatch: async (fileName, posterUrl) => {
        console.log("🔧 Arreglando coincidencia para:", fileName, "con póster:", posterUrl);
        
        const res = await api.post('/fix-match', { fileName, posterUrl });
        return res.data;
    }
};

export default movieService;