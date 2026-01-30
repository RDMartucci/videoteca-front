// videoteca2Front/src/utils/cleaner.js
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

export const getCleanName = (rawName) => {
    if (!rawName) return "";
    let name = rawName.replace(/\.[^/.]+$/, ""); // Quitar extensión
    
    // Quitar TODO lo que esté entre paréntesis o corchetes: (2024), [1080p], etc.
    name = name.replace(/\(.*?\)/g, '').replace(/\[.*?\]/g, '');
    
    // Reemplazar puntos y guiones por espacios
    name = name.replace(/[._-]/g, ' ');

    // Palabras técnicas prohibidas
    const junk = /\b(1080p|720p|4k|bluray|x264|x265|hevc|h264|dual|latino|spanish|web-dl|brrip)\b/gi;
    name = name.replace(junk, '');

    // Eliminar números sueltos al final (como ese "1" de tu log)
    name = name.replace(/\s\d+$/g, '');

    return name.replace(/\s+/g, ' ').trim();
};