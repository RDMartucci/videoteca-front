 //  src/components/SettingsModal.jsx
import React, { useState, useEffect } from 'react';
import { Settings, Plus, Folder, Trash2, AlertCircle } from 'lucide-react';

const SettingsModal = ({ isOpen, settings, onClose, onSave, isFirstStart }) => {
  const [newPath, setNewPath] = useState('');// Estado para el nuevo path a añadir.
  const [localPaths, setLocalPaths] = useState([]);// Estado local para las rutas.
  const [browser, setBrowser] = useState({ currentPath: '', folders: [] }); // Estado para el navegador de carpetas

   // Sincronizar el estado local con las settings que vienen del backend
  useEffect(() => {
    if (settings?.paths) {
      setLocalPaths(settings.paths);
    }
  }, [settings]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (newPath.trim() && !localPaths.includes(newPath.trim())) {
      setLocalPaths([...localPaths, newPath.trim()]);
      setNewPath('');
    }
  };

  const handleRemove = (pathToRemove) => {
    setLocalPaths(localPaths.filter(p => p !== pathToRemove));
  };

  const handleSave = () => {
    if (localPaths.length === 0) {
      alert("Por favor, añade al menos una ruta para continuar.");
      return;
    }
    onSave(localPaths);
    onClose();
  };

  const navigateTo = async (pathToBrowse) => {
  try {
    const res = await movieService.browseFolder(pathToBrowse);
    setBrowser(res);
    setNewPath(res.currentPath); // Sincroniza el input con la navegación
  } catch (err) {
    alert("No se puede acceder a esta ubicación");
  }
};

// Cargar el inicio al abrir
useEffect(() => {
  if (isOpen) navigateTo();
}, [isOpen]);

  return (
    <div className="modal d-block animate-fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 4000 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content bg-black border border-white border-opacity-10 rounded-4 shadow-2xl overflow-hidden">
          
          {/* Aviso de Configuración Inicial */}
          {isFirstStart && (
            <div className="bg-primary bg-opacity-10 p-3 border-bottom border-primary border-opacity-20 d-flex align-items-center gap-3">
              <AlertCircle size={18} className="text-primary" />
              <span className="x-small fw-bold text-primary text-uppercase tracking-wider">
                Configuración Requerida para comenzar
              </span>
            </div>
          )}

          {/* Header */}
          <div className="modal-header border-bottom border-white border-opacity-10 p-4">
            <div>
              <h5 className="modal-title text-white fw-bold d-flex align-items-center gap-2">
                <Settings size={20} className="text-primary" />
                Bibliotecas de Video
              </h5>
              <p className="x-small text-white-50 mb-0 tracking-wider text-uppercase mt-1">
                {isFirstStart ? "Indica dónde están tus archivos" : "Gestiona tus carpetas locales"}
              </p>
            </div>
            {/* Solo mostramos la X si NO es el primer inicio */}
            {!isFirstStart && (
              <button type="button" className="btn-close btn-close-white opacity-50" onClick={onClose}></button>
            )}
          </div>

          <div className="modal-body p-4">
            {/* Input */}
            <div className="mb-4">
              <label className="x-small text-uppercase fw-bold text-white-50 mb-2 d-block tracking-wider">
                Añadir nueva ruta (Carpeta o Disco)
              </label>
              <div className="d-flex gap-2">
                <input 
                  type="text" 
                  className="form-control bg-white bg-opacity-5 border-white border-opacity-10 text-white p-2 text-sm focus-none"
                  placeholder="Ej: D:\Peliculas o /mnt/media..."
                  value={newPath}
                  onChange={(e) => setNewPath(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
                />
                <button className="btn btn-primary px-3 d-flex align-items-center gap-2" onClick={handleAdd}>
                  <Plus size={18} />
                  <span className="fw-bold x-small">AÑADIR</span>
                </button>
              </div>
            </div>
<div className="mb-4 bg-white bg-opacity-5 p-3 rounded-3 border border-white border-opacity-10">
  <label className="x-small text-uppercase fw-bold text-white-50 mb-3 d-block tracking-wider">
    Explorador de Archivos
  </label>
  
  {/* Barra de navegación / Breadcrumbs */}
  <div className="d-flex gap-2 mb-3">
    <button className="btn btn-sm btn-dark border-white border-opacity-10" onClick={() => navigateTo(browser.parentPath)}>
      <Folder size={14} className="rotate-180" /> {/* Icono de volver */}
    </button>
    <input 
      type="text" 
      className="form-control form-control-sm bg-black border-white border-opacity-10 text-white-50 font-monospace"
      value={newPath}
      onChange={(e) => setNewPath(e.target.value)}
    />
    <button className="btn btn-sm btn-primary fw-bold px-3" onClick={handleAdd}>SELECCIONAR</button>
  </div>

  {/* Lista de subcarpetas */}
  <div className="overflow-auto border border-white border-opacity-5 rounded" style={{ maxHeight: '180px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
    {browser.folders.map((f, i) => (
      <div 
        key={i} 
        className="d-flex align-items-center gap-2 p-2 hover-bg-white-5 cursor-pointer border-bottom border-white border-opacity-5"
        onClick={() => navigateTo(f.path)}
        style={{ cursor: 'pointer' }}
      >
        <Folder size={14} className="text-primary opacity-50" />
        <span className="x-small text-white-75">{f.name}</span>
      </div>
    ))}
  </div>

{/* Lista de subcarpetas */}
  <div className="overflow-auto border border-white border-opacity-5 rounded" style={{ maxHeight: '180px', backgroundColor: 'rgba(0,0,0,0.2)' }}>
    {browser.folders.map((f, i) => (
      <div 
        key={i} 
        className="d-flex align-items-center gap-2 p-2 hover-bg-white-5 cursor-pointer border-bottom border-white border-opacity-5"
        onClick={() => navigateTo(f.path)}
        style={{ cursor: 'pointer' }}
      >
        <Folder size={14} className="text-primary opacity-50" />
        <span className="x-small text-white-75">{f.name}</span>
      </div>
    ))}
  </div>
</div>
            {/* Listado */}
            <label className="x-small text-uppercase fw-bold text-white-50 mb-2 d-block tracking-wider">
              Rutas configuradas ({localPaths.length})
            </label>
            <div className="d-flex flex-column gap-2 overflow-auto pe-1" style={{ maxHeight: '250px' }}>
              {localPaths.length === 0 ? (
                <div className="text-center py-5 border border-dashed border-white border-opacity-10 rounded-3 bg-white bg-opacity-5">
                  <Folder size={32} className="text-white-50 opacity-25 mb-2" />
                  <p className="x-small text-white-50 mb-0">No hay carpetas seleccionadas</p>
                </div>
              ) : (
                localPaths.map((path, idx) => (
                  <div key={idx} className="d-flex align-items-center justify-content-between p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-5 hover-bg-white-5 transition-all">
                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                      <Folder size={18} className="text-primary opacity-50 flex-shrink-0" />
                      <span className="text-opacity-75 text-truncate font-monospace" style={{ fontSize: '0.8rem' }}>
                        {path}
                      </span>
                    </div>
                    <button 
                      className="btn btn-sm text-danger border-0 opacity-50 hover-opacity-100 p-1 transition-all"
                      onClick={() => handleRemove(path)}
                      title="Eliminar ruta"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer border-top border-white border-opacity-10 p-3 bg-opacity-5">
            {/* Si NO es el primer inicio, mostramos el botón de cancelar */}
            {!isFirstStart && (
              <button 
                className="btn btn-link text-white-50 text-decoration-none x-small fw-bold" 
                onClick={onClose}
              >
                CANCELAR
              </button>
            )}
            
            <button 
              className="btn btn-primary px-4 py-2 fw-bold x-small shadow-sm rounded-1" 
              onClick={handleSave}
            >
              {isFirstStart ? "FINALIZAR CONFIGURACIÓN" : "GUARDAR CAMBIOS"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;


// import React, { useState } from 'react';
// import { Settings, Plus, Folder, Trash2, X } from 'lucide-react';

// const SettingsModal = ({ isOpen, settings, onClose, onSave }) => {
//   const [newPath, setNewPath] = useState('');
//   const [localPaths, setLocalPaths] = useState(settings?.paths || []);

//   if (!isOpen) return null;

//   const handleAdd = () => {
//     if (newPath.trim() && !localPaths.includes(newPath.trim())) {
//       setLocalPaths([...localPaths, newPath.trim()]);
//       setNewPath('');
//     }
//   };

//   const handleRemove = (pathToRemove) => {
//     setLocalPaths(localPaths.filter(p => p !== pathToRemove));
//   };

//   const handleSave = () => {
//     onSave(localPaths); // Esta función enviará los datos al backend
//     onClose();
//   };

//   return (
//     <div className="modal d-block animate-fadeIn" style={{ backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 4000 }}>
//       <div className="modal-dialog modal-dialog-centered">
//         <div className="modal-content bg-black border border-white border-opacity-10 rounded-4 shadow-2xl overflow-hidden">
          
//           {/* Header Refinado */}
//           <div className="modal-header border-bottom border-white border-opacity-10 p-4">
//             <div>
//               <h5 className="modal-title text-white fw-bold d-flex align-items-center gap-2">
//                 <Settings size={20} className="text-primary" />
//                 Configuración de Bibliotecas
//               </h5>
//               <p className="x-small text-white text-opacity-50 mb-0 tracking-wider text-uppercase mt-1">
//                 Gestiona las carpetas donde se encuentran tus archivos
//               </p>
//             </div>
//             <button type="button" className="btn-close btn-close-white opacity-50" onClick={onClose}></button>
//           </div>

//           <div className="modal-body p-4">
//             {/* Sección de Input con Estilo Moderno */}
//             <div className="mb-4">
//               <label className="x-small text-uppercase fw-bold text-white text-opacity-50 mb-2 d-block tracking-wider">
//                 Añadir nueva ruta
//               </label>
//               <div className="d-flex gap-2">
//                 <input 
//                   type="text" 
//                   className="form-control bg-white bg-opacity-5 border-white border-opacity-10 text-white p-2 text-sm focus-none"
//                   placeholder="Ej: C:\Peliculas o /media/hdd..."
//                   value={newPath}
//                   onChange={(e) => setNewPath(e.target.value)}
//                   onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
//                 />
//                 <button className="btn btn-primary px-3 d-flex align-items-center gap-2" onClick={handleAdd}>
//                   <Plus size={18} />
//                   <span className="fw-bold x-small">AÑADIR</span>
//                 </button>
//               </div>
//             </div>

//             {/* Lista de Rutas con Estilo de Tarjetas Planas */}
//             <label className="x-small text-uppercase fw-bold text-white text-opacity-50 mb-2 d-block tracking-wider">
//               Rutas configuradas ({localPaths.length})
//             </label>
//             <div className="d-flex flex-column gap-2 overflow-auto pe-1" style={{ maxHeight: '300px' }}>
//               {localPaths.length === 0 ? (
//                 <div className="text-center py-4 border border-dashed border-white border-opacity-10 rounded-3">
//                   <p className="x-small text-white text-opacity-25 mb-0">No hay rutas configuradas</p>
//                 </div>
//               ) : (
//                 localPaths.map((path, idx) => (
//                   <div key={idx} className="d-flex align-items-center justify-content-between p-3 rounded-3 bg-white bg-opacity-5 border border-white border-opacity-5 hover-bg-white-5 transition-all">
//                     <div className="d-flex align-items-center gap-3 overflow-hidden">
//                       <Folder size={18} className="text-white text-opacity-25 flex-shrink-0" />
//                       <span className="text-opacity-75 text-truncate font-monospace" style={{ fontSize: '0.8rem' }}>
//                         {path}
//                       </span>
//                     </div>
//                     <button 
//                       className="btn btn-sm text-danger border-0 opacity-50 hover-opacity-100 p-1 transition-all"
//                       onClick={() => handleRemove(path)}
//                       title="Eliminar ruta"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </div>
//                 ))
//               )}
//             </div>
//           </div>

//           {/* Footer con Botones de Acción */}
//           <div className="modal-footer border-top border-white border-opacity-10 p-3 bg-white bg-opacity-5">
//             <button className="btn btn-link text-opacity-50 text-decoration-none x-small fw-bold" onClick={onClose}>
//               CANCELAR
//             </button>
//             <button className="btn btn-primary px-4 py-2 fw-bold x-small shadow-sm" onClick={handleSave}>
//               GUARDAR CAMBIOS
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SettingsModal;
