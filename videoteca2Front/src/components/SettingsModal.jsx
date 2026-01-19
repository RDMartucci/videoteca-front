import React, { useState, useEffect } from 'react';
import { FolderPlus, Trash2, ChevronRight, Folder, ChevronLeft } from 'lucide-react';
import axios from 'axios';

const SettingsModal = ({ isOpen, onClose, onSave }) => {
  const [paths, setPaths] = useState([]); // Rutas seleccionadas definitivas
  const [browser, setBrowser] = useState({ currentPath: '', folders: [] }); // Navegación actual
  const [loading, setLoading] = useState(false);

  // 1. Cargar las rutas guardadas y la carpeta inicial al abrir
  useEffect(() => {
    if (isOpen) {
      fetchSavedPaths();
      browseFolder(); // Inicia en la carpeta por defecto del servidor
    }
  }, [isOpen]);

  const fetchSavedPaths = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/settings');
      setPaths(res.data.paths || []);
    } catch (err) { console.error("Error al cargar rutas guardadas"); }
  };

  const browseFolder = async (path = '') => {
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/config/list-dir?path=${encodeURIComponent(path)}`);
      setBrowser(res.data);
    } catch (err) {
      alert("No se pudo acceder a esta carpeta");
    } finally {
      setLoading(false);
    }
  };

  const addCurrentPath = () => {
    if (browser.currentPath && !paths.includes(browser.currentPath)) {
      setPaths([...paths, browser.currentPath]);
    }
  };

  const removePath = (index) => {
    setPaths(paths.filter((_, i) => i !== index));
  };

  if (!isOpen) return null;

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 2000 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content bg-dark text-white border-secondary">
          
          <div className="modal-header border-secondary">
            <h5 className="modal-title d-flex align-items-center gap-2">
              <FolderPlus className="text-primary" /> Configurar Bibliotecas
            </h5>
            <button className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            {/* --- SECCIÓN 1: EXPLORADOR DE ARCHIVOS --- */}
            <h6 className="text-uppercase small fw-bold text-muted mb-3">Navegador de Sistema</h6>
            
            <div className="bg-black border border-secondary rounded p-2 mb-4">
              {/* Breadcrumb / Ruta Actual */}
              <div className="d-flex align-items-center gap-2 mb-2 p-2 bg-dark rounded border border-secondary border-opacity-50">
                <button 
                  className="btn btn-sm btn-outline-secondary p-1"
                  onClick={() => browseFolder(browser.parentPath)}
                  title="Subir nivel"
                >
                  <ChevronLeft size={18} />
                </button>
                <code className="small text-info text-truncate flex-grow-1">{browser.currentPath}</code>
                <button className="btn btn-sm btn-primary d-flex align-items-center gap-1" onClick={addCurrentPath}>
                  <FolderPlus size={16} /> Seleccionar
                </button>
              </div>

              {/* Lista de Carpetas */}
              <div style={{ height: '250px', overflowY: 'auto' }} className="px-1">
                {loading ? (
                  <div className="text-center p-5"><div className="spinner-border spinner-border-sm text-primary"></div></div>
                ) : (
                  browser.folders.map((f, i) => (
                    <div 
                      key={i} 
                      className="d-flex align-items-center justify-content-between p-2 rounded hover-bg-secondary cursor-pointer border-bottom border-secondary border-opacity-25"
                      onClick={() => browseFolder(f.path)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="d-flex align-items-center gap-2 text-truncate">
                        <Folder size={18} className="text-warning" />
                        <span className="small">{f.name}</span>
                      </div>
                      <ChevronRight size={14} className="text-muted" />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* --- SECCIÓN 2: RUTAS SELECCIONADAS --- */}
            <h6 className="text-uppercase small fw-bold text-muted mb-2">Bibliotecas a Escanear ({paths.length})</h6>
            <div className="bg-black border border-secondary rounded overflow-hidden">
              <ul className="list-group list-group-flush">
                {paths.length === 0 ? (
                  <li className="list-group-item bg-transparent text-muted small text-center py-3">No hay carpetas seleccionadas</li>
                ) : (
                  paths.map((p, i) => (
                    <li key={i} className="list-group-item bg-transparent text-white d-flex justify-content-between align-items-center border-secondary border-opacity-25">
                      <span className="small text-truncate me-2">{p}</span>
                      <button className="btn btn-sm btn-link text-danger p-0" onClick={() => removePath(i)}>
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>

          <div className="modal-footer border-secondary bg-black bg-opacity-25">
            <button className="btn btn-outline-secondary" onClick={onClose}>Cancelar</button>
            <button className="btn btn-primary px-4" onClick={() => onSave(paths)}>Guardar y Escanear</button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SettingsModal;

/**************************************************************************************** */
// import React, { useState, useEffect } from 'react';
// import { FolderPlus, Trash2, X } from 'lucide-react';
// import axios from 'axios';

// const SettingsModal = ({ isOpen, onClose, onSave }) => {
//   const [paths, setPaths] = useState([]);
//   const [newPath, setNewPath] = useState('');

//   useEffect(() => {
//     if (isOpen) {
//       axios.get('http://localhost:5000/api/settings').then(res => setPaths(res.data.paths));
//     }
//   }, [isOpen]);

//   const addPath = () => {
//     if (newPath && !paths.includes(newPath)) {
//       setPaths([...paths, newPath]);
//       setNewPath('');
//     }
//   };

//   const removePath = (index) => {
//     setPaths(paths.filter((_, i) => i !== index));
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 2000 }}>
//       <div className="modal-dialog modal-dialog-centered">
//         <div className="modal-content bg-dark text-white border-secondary">
//           <div className="modal-header">
//             <h5 className="modal-title">Configurar Bibliotecas</h5>
//             <button className="btn-close btn-close-white" onClick={onClose}></button>
//           </div>
//           <div className="modal-body">
//             <p className="small text-muted">Ingresa las rutas locales de tus carpetas de películas:</p>
            
//             <div className="input-group mb-3">
//               <input 
//                 type="text" 
//                 className="form-control bg-black text-white border-secondary"
//                 placeholder="Ej: C:\Videos\Movies"
//                 value={newPath}
//                 onChange={(e) => setNewPath(e.target.value)}
//               />
//               <button className="btn btn-outline-primary" onClick={addPath}>
//                 <FolderPlus size={20} />
//               </button>
//             </div>

//             <ul className="list-group list-group-flush border-top border-secondary">
//               {paths.map((p, i) => (
//                 <li key={i} className="list-group-item bg-transparent text-white d-flex justify-content-between align-items-center px-0">
//                   <span className="small text-truncate me-2">{p}</span>
//                   <button className="btn btn-sm btn-outline-danger border-0" onClick={() => removePath(i)}>
//                     <Trash2 size={16} />
//                   </button>
//                 </li>
//               ))}
//             </ul>
//           </div>
//           <div className="modal-footer border-secondary">
//             <button className="btn btn-secondary" onClick={onClose}>Cancelar</button>
//             <button className="btn btn-primary" onClick={() => onSave(paths)}>Guardar y Escanear</button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SettingsModal;