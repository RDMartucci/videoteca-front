// //Se  añade un estado para rastrear qué archivo estamos por borrar o renombrar y un modal 
// // que se dispare al hacer clic.

// import React, { useState, useEffect } from 'react';
// import { getExplorer, deleteFile, renameFile } from '../services/api.js';
// import { Folder, File, Trash2, Edit3, ChevronLeft, AlertTriangle } from 'lucide-react';
// import toast from 'react-hot-toast';

// const [modalType, setModalType] = useState(null); // 'delete' o 'rename'

// export const Explorer = () => {
//     const [currentPath, setCurrentPath] = useState('');
//     const [items, setItems] = useState([]);
//     const [selectedItem, setSelectedItem] = useState(null); // Para borrar/renombrar
//     const [newName, setNewName] = useState('');

//     const loadFolder = async (path = '') => {
//         try {
//             const { data } = await getExplorer(path);
//             setItems(data.content);
//             setCurrentPath(data.currentPath);
//         } catch (err) { alert("Error al cargar carpeta"); }
//     };

//     // const handleDelete = async () => {
//     //     if (!selectedItem) return;
//     //     try {
//     //         await deleteFile(selectedItem.path);
//     //         setSelectedItem(null);
//     //         loadFolder(currentPath); // Refrescar lista
//     //     } catch (err) { alert("Error al eliminar"); }
//     // };
//     const handleDelete = async () => {
//     try {
//         await deleteFile(selectedItem.path);
//         toast.success("Archivo eliminado correctamente");
//         setModalType(null);
//         loadFolder(currentPath);
//     } catch (err) {
//         toast.error("No se pudo eliminar el archivo");
//     }
// };

//     const handleRename = async () => {
//     try {
//         await renameFile(selectedItem.path, newName);
//         toast.success("Archivo renombrado correctamente");
//         setModalType(null);
//         setSelectedItem(null);
//         loadFolder(currentPath);
//     } catch (err) { 
//         toast.error("No se pudo renombrar el archivo"); 
//     }
// };

// // ... JSX del Modal de Renombrar ...
// {modalType === 'rename' && (
//     <div className="modal fade show d-block" tabIndex="-1">
//         <div className="modal-dialog modal-dialog-centered">
//             <div className="modal-content bg-dark border-primary shadow-lg">
//                 <div className="modal-header border-secondary">
//                     <h5 className="modal-title text-white">Renombrar elemento</h5>
//                     <button type="button" className="btn-close btn-close-white" onClick={() => setModalType(null)}></button>
//                 </div>
//                 <div className="modal-body">
//                     <label className="text-muted small mb-2">Nuevo nombre para: {selectedItem?.name}</label>
//                     <input 
//                         type="text" 
//                         className="form-control bg-secondary text-white border-0" 
//                         value={newName} 
//                         onChange={(e) => setNewName(e.target.value)} 
//                     />
//                 </div>
//                 <div className="modal-footer border-secondary">
//                     <button className="btn btn-outline-secondary" onClick={() => setModalType(null)}>Cancelar</button>
//                     <button className="btn btn-primary" onClick={handleRename}>Guardar cambios</button>
//                 </div>
//             </div>
//         </div>
//     </div>
// )}

//     useEffect(() => { loadFolder(); }, []);

//     return (
//         <div className="container mt-4">
//             {/* ... (Cabecera y Tabla que ya teníamos) ... */}

//             {/* MODAL DE CONFIRMACIÓN PARA BORRAR */}
//             {selectedItem && (
//                 <div className="modal-backdrop fade show"></div>
//             )}
//             <div className={`modal fade ${selectedItem ? 'show d-block' : ''}`} tabIndex="-1">
//                 <div className="modal-dialog modal-dialog-centered">
//                     <div className="modal-content bg-dark border-secondary shadow-lg">
//                         <div className="modal-body text-center p-4">
//                             <AlertTriangle size={48} className="text-danger mb-3" />
//                             <h4 className="text-white">¿Confirmar eliminación?</h4>
//                             <p className="text-muted small">
//                                 Estás a punto de borrar permanentemente:<br/>
//                                 <strong className="text-light">{selectedItem?.name}</strong>
//                             </p>
//                             <div className="d-flex justify-content-center gap-2 mt-4">
//                                 <button className="btn btn-secondary px-4" onClick={() => setSelectedItem(null)}>
//                                     Cancelar
//                                 </button>
//                                 <button className="btn btn-danger px-4" onClick={handleDelete}>
//                                     Sí, eliminar
//                                 </button>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };


import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
    Folder, File, Trash2, Edit3, ChevronLeft, 
    AlertTriangle, HardDrive, Music, Film, FileText 
} from 'lucide-react';

// Importación de servicios
import { getExplorer, deleteFile, renameFile, playVideo } from '../services/api.js';
import AudioPlayer from '../components/AudioPlayer.jsx';

const Explorer = () => {
    // ESTADOS
    const [currentPath, setCurrentPath] = useState('');
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Estados para Modales y Acciones
    const [selectedItem, setSelectedItem] = useState(null);
    const [modalType, setModalType] = useState(null); // 'delete' o 'rename'
    const [newName, setNewName] = useState('');
    
    // Estado para Audio
    const [playingAudio, setPlayingAudio] = useState(null);

    // 1. Cargar Contenido de Carpeta
    const loadFolder = async (path = '') => {
        setLoading(true);
        try {
            const { data } = await getExplorer(path);
            setItems(data.content);
            setCurrentPath(data.currentPath);
        } catch (err) {
            console.error(err);
            toast.error("No se pudo acceder a la carpeta");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadFolder(); }, []);

    // 2. Lógica de Navegación
    const handleBack = () => {
        if (currentPath === 'Inicio') return;
        const parts = currentPath.split('\\');
        parts.pop();
        const parentPath = parts.join('\\');
        loadFolder(parts.length === 0 ? '' : parentPath);
    };

    const handleItemClick = (item) => {
        if (item.type === 'folder' || item.type === 'root') {
            loadFolder(item.path);
        } else if (item.type === 'video') {
            playVideo(item.path);
            toast.success(`Abriendo en VLC: ${item.name}`, { icon: '🎬' });
        } else if (item.type === 'audio') {
            setPlayingAudio(item);
            toast.success(`Reproduciendo: ${item.name}`, { icon: '🎵' });
        }
    };

    // 3. Acciones Físicas (Borrar/Renombrar)
    const confirmDelete = async () => {
        try {
            await deleteFile(selectedItem.path);
            toast.success("Eliminado correctamente");
            setModalType(null);
            loadFolder(currentPath);
        } catch (err) {
            console.error(err);
            toast.error("Error al eliminar el archivo");
        }
    };

    const confirmRename = async () => {
        if (!newName.trim()) return toast.error("El nombre no puede estar vacío");
        try {
            await renameFile(selectedItem.path, newName);
            toast.success("Renombrado con éxito");
            setModalType(null);
            setNewName('');
            loadFolder(currentPath);
        } catch (err) {
            console.error(err);
            toast.error("Error al renombrar");
        }
    };

    // Helper para Iconos
    const getIcon = (type) => {
        switch (type) {
            case 'root': return <HardDrive className="text-primary me-2" size={20} />;
            case 'folder': return <Folder className="text-warning me-2" size={20} />;
            case 'video': return <Film className="text-danger me-2" size={20} />;
            case 'audio': return <Music className="text-info me-2" size={20} />;
            default: return <FileText className="text-secondary me-2" size={20} />;
        }
    };

    return (
        <div className="container mt-4 mb-5 pb-5 animate__animated animate__fadeIn">
            
            {/* CABECERA DE NAVEGACIÓN */}
            <div className="d-flex align-items-center mb-4 bg-dark p-3 rounded shadow-sm border border-secondary">
                <button 
                    className="btn btn-outline-light btn-sm me-3" 
                    onClick={handleBack} 
                    disabled={currentPath === 'Inicio' || loading}
                >
                    <ChevronLeft size={18} /> Volver
                </button>
                <div className="text-truncate flex-grow-1">
                    <small className="text-muted d-block">Ruta actual:</small>
                    <span className="text-white fw-bold small">{currentPath}</span>
                </div>
            </div>

            {/* TABLA DE ARCHIVOS */}
            <div className="table-responsive bg-dark rounded shadow-lg border border-secondary">
                <table className="table table-dark table-hover mb-0 align-middle">
                    <thead className="table-light text-dark">
                        <tr>
                            <th>Nombre</th>
                            <th className="d-none d-md-table-cell">Tipo</th>
                            <th className="text-end px-4">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && !loading && (
                            <tr><td colSpan="3" className="text-center p-5 text-muted">Carpeta vacía</td></tr>
                        )}
                        {items.map((item, idx) => (
                            <tr key={idx} className="border-secondary">
                                <td 
                                    className="text-white py-3 ps-3" 
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => handleItemClick(item)}
                                >
                                    {getIcon(item.type)} {item.name}
                                </td>
                                <td className="d-none d-md-table-cell">
                                    <span className="badge bg-black border border-secondary text-uppercase">{item.type}</span>
                                </td>
                                <td className="text-end px-4">
                                    <button 
                                        className="btn btn-sm btn-outline-info me-2"
                                        onClick={() => { setSelectedItem(item); setNewName(item.name); setModalType('rename'); }}
                                    >
                                        <Edit3 size={16} />
                                    </button>
                                    <button 
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => { setSelectedItem(item); setModalType('delete'); }}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* MODAL DE ELIMINAR */}
            {modalType === 'delete' && (
                <div className="modal-backdrop fade show"></div>
            )}
            <div className={`modal fade ${modalType === 'delete' ? 'show d-block' : ''}`} tabIndex="-1">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content bg-dark border-danger shadow-lg">
                        <div className="modal-body text-center p-5">
                            <AlertTriangle size={60} className="text-danger mb-3" />
                            <h3 className="text-white">¿Estás seguro?</h3>
                            <p className="text-muted">Se eliminará permanentemente: <br/> 
                                <strong className="text-white">{selectedItem?.name}</strong>
                            </p>
                            <div className="d-flex justify-content-center gap-3 mt-4">
                                <button className="btn btn-outline-secondary px-4" onClick={() => setModalType(null)}>Cancelar</button>
                                <button className="btn btn-danger px-4" onClick={confirmDelete}>Eliminar ahora</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DE RENOMBRAR */}
            {modalType === 'rename' && (
                <div className="modal-backdrop fade show"></div>
            )}
            <div className={`modal fade ${modalType === 'rename' ? 'show d-block' : ''}`} tabIndex="-1">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content bg-dark border-primary shadow-lg">
                        <div className="modal-header border-secondary">
                            <h5 className="modal-title text-white">Renombrar archivo</h5>
                            <button type="button" className="btn-close btn-close-white" onClick={() => setModalType(null)}></button>
                        </div>
                        <div className="modal-body p-4">
                            <input 
                                type="text" 
                                className="form-control form-control-lg bg-black text-white border-secondary"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div className="modal-footer border-secondary">
                            <button className="btn btn-secondary" onClick={() => setModalType(null)}>Cancelar</button>
                            <button className="btn btn-primary" onClick={confirmRename}>Guardar cambios</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* REPRODUCTOR DE AUDIO FLOTANTE */}
            <AudioPlayer 
                file={playingAudio} 
                onClose={() => setPlayingAudio(null)} 
            />
        </div>
    );
};

export default Explorer;