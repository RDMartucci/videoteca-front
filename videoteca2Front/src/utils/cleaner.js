//Limpia el nombre de un archivo de video eliminando extensiones, calidad y otros 
// elementos innecesarios.

export const cleanFileName = (name) => {
    return name
        .replace(/\.[^/.]+$/, "") // Quita extensión
        .replace(/\b(1080p|720p|4k|x264|h264|bluray|web-dl|dual|latino|spanish)\b/gi, "") // Quita calidad
        .replace(/[._-]/g, " ") // Cambia puntos por espacios
        .replace(/\(\d{4}\)/g, "") // Quita el año entre paréntesis
        .trim();
};