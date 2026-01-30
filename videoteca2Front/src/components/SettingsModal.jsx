// 
// // src/components/SettingsModal.jsx

// src/components/SettingsModal.jsx
import React, { useState, useEffect } from 'react';
import { Settings, Plus, Folder, Trash2, Monitor, ChevronLeft, HardDrive, Database } from 'lucide-react';
import { movieService } from '../services/api';

const SettingsModal = ({ isOpen, settings, onClose, onSave, isFirstStart }) => {
  const [newPath, setNewPath] = useState('');
  const [localPaths, setLocalPaths] = useState([]);
  const [browser, setBrowser] = useState({ 
    currentPath: '', 
    folders: [], 
    disks: [], 
    quickAccess: [] 
  });

  // Definición de variables de estilo modernas
  const themeStyles = {
    '--modal-bg': '#ffffff',
    '--modal-text-main': '#1a1d21',
    '--modal-text-muted': '#64748b',
    '--modal-accent': '#2563eb',
    '--modal-accent-soft': '#eff6ff',
    '--modal-border': '#e2e8f0',
    '--modal-input-bg': '#f8fafc',
    '--sidebar-bg': '#f1f5f9'
  };

  const navigateTo = async (pathToBrowse = '') => {
    try {
      const res = await movieService.browseFolder(pathToBrowse);
      setBrowser(res);
      // Evitamos poner 'root' en el input de texto
      setNewPath(res.currentPath === 'root' || !res.currentPath ? '' : res.currentPath);
    } catch (err) {
      console.error("Error al navegar:", err);
    }
  };

  useEffect(() => {
    if (isOpen && settings?.paths) setLocalPaths(settings.paths);
  }, [settings, isOpen]);

  useEffect(() => {
    if (isOpen) navigateTo(''); // Fuerza carga de discos al abrir
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAdd = () => {
    if (newPath.trim() && !localPaths.includes(newPath.trim())) {
      setLocalPaths([...localPaths, newPath.trim()]);
    }
  };

  return (
    <div className="modal d-block animate-fadeIn" style={{ ...themeStyles, backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 4000 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden" style={{ backgroundColor: 'var(--modal-bg)', color: 'var(--modal-text-main)' }}>
          
          {/* Header */}
          <div className="p-4 border-bottom" style={{ backgroundColor: 'var(--modal-input-bg)', borderColor: 'var(--modal-border)' }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h5 className="mb-1 fw-bold d-flex align-items-center gap-2" style={{ color: 'var(--modal-text-main)' }}>
                  <Settings size={22} style={{ color: 'var(--modal-accent)' }} />
                  Bibliotecas de Medios
                </h5>
                <p className="small mb-0 fw-semibold" style={{ color: 'var(--modal-accent)', letterSpacing: '0.05em' }}>
                  {isFirstStart ? "CONFIGURACIÓN INICIAL" : "GESTIONAR RUTAS"}
                </p>
              </div>
              {!isFirstStart && <button type="button" className="btn-close" onClick={onClose}></button>}
            </div>
          </div>

          <div className="modal-body p-4">
            <div className="d-flex border rounded-3 overflow-hidden mb-4" style={{ height: '380px', borderColor: 'var(--modal-border)' }}>
              
              {/* Sidebar Moderno */}
              <div className="p-3 d-none d-md-block" style={{ width: '180px', backgroundColor: 'var(--sidebar-bg)' }}>
                <span className="x-small fw-bold mb-3 d-block" style={{ color: 'var(--modal-text-muted)' }}>NAVEGACIÓN</span>
                <div className="d-flex flex-column gap-2">
                  <button className="btn btn-sm text-start border-0 d-flex align-items-center gap-2 p-2 rounded-2 transition-all nav-btn" 
                          onClick={() => navigateTo('')}
                          style={{ color: 'var(--modal-text-main)', fontSize: '0.8rem' }}>
                    <Monitor size={16} /> Este Equipo
                  </button>
                  {browser.quickAccess?.map((item, i) => (
                    <button key={i} className="btn btn-sm text-start border-0 d-flex align-items-center gap-2 p-2 rounded-2 transition-all nav-btn" 
                            onClick={() => navigateTo(item.path)}
                            style={{ color: 'var(--modal-text-main)', fontSize: '0.8rem' }}>
                      <HardDrive size={16} /> {item.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Panel de Exploración */}
              <div className="flex-grow-1 d-flex flex-column bg-white">
                <div className="p-2 border-bottom d-flex gap-2 align-items-center" style={{ backgroundColor: 'var(--modal-input-bg)' }}>
                  <button className="btn btn-sm border py-1" onClick={() => navigateTo(browser.parentPath)} disabled={!browser.parentPath || browser.currentPath === 'root'}>
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex-grow-1 x-small font-monospace p-2 rounded border bg-white text-truncate">
                    {browser.currentPath === 'root' || !browser.currentPath ? 'Raíz del sistema' : browser.currentPath}
                  </div>
                </div>

                <div className="overflow-auto p-3 flex-grow-1">
                  {/* Renderizado de DISCOS (Grid) */}
                  {browser.disks?.length > 0 && (
                    <div className="row g-2 mb-4">
                      <div className="col-12"><span className="x-small fw-bold" style={{ color: 'var(--modal-text-muted)' }}>UNIDADES</span></div>
                      {browser.disks.map((disk, i) => (
                        <div key={i} className="col-4 col-sm-3">
                          <div className="p-3 border rounded-3 text-center cursor-pointer disk-card transition-all" 
                               onClick={() => navigateTo(disk.path)}
                               style={{ borderColor: 'var(--modal-border)' }}>
                            <Database size={24} className="mb-1" style={{ color: 'var(--modal-accent)' }} />
                            <div className="fw-bold x-small text-truncate">{disk.name}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Renderizado de CARPETAS (List) */}
                  <div className="folder-list">
                    {browser.folders?.map((f, i) => (
                      <div key={i} className="d-flex align-items-center gap-3 p-2 rounded-2 cursor-pointer border-bottom folder-item transition-all" 
                           onClick={() => navigateTo(f.path)}
                           style={{ borderColor: 'var(--modal-border)' }}>
                        <Folder size={18} style={{ color: 'var(--modal-accent)', opacity: 0.7 }} />
                        <span className="small fw-medium">{f.name}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Input de selección */}
                <div className="p-3 border-top d-flex gap-2" style={{ backgroundColor: 'var(--modal-input-bg)' }}>
                  <input type="text" className="form-control form-control-sm shadow-none font-monospace" 
                         value={newPath} readOnly placeholder="Selecciona una carpeta..."
                         style={{ backgroundColor: '#fff', borderColor: 'var(--modal-accent)' }} />
                  <button className="btn btn-primary btn-sm px-4 fw-bold" onClick={handleAdd} disabled={!newPath}>
                    AÑADIR
                  </button>
                </div>
              </div>
            </div>

            {/* Lista de rutas añadidas */}
            <div className="p-3 rounded-3" style={{ backgroundColor: 'var(--modal-accent-soft)' }}>
              <label className="x-small fw-bold mb-2 d-block text-uppercase" style={{ color: 'var(--modal-accent)' }}>Rutas en biblioteca ({localPaths.length})</label>
              <div className="d-flex flex-column gap-2 overflow-auto" style={{ maxHeight: '100px' }}>
                {localPaths.map((path, idx) => (
                  <div key={idx} className="d-flex align-items-center justify-content-between p-2 rounded bg-white border shadow-sm">
                    <span className="x-small font-monospace text-truncate">{path}</span>
                    <button className="btn btn-sm p-0 text-danger" onClick={() => setLocalPaths(localPaths.filter(p => p !== path))}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 border-top text-end" style={{ backgroundColor: 'var(--modal-input-bg)' }}>
            {!isFirstStart && <button className="btn btn-link text-decoration-none me-3 fw-bold" style={{ color: 'var(--modal-text-muted)' }} onClick={onClose}>CANCELAR</button>}
            <button className="btn btn-primary px-5 py-2 fw-bold" onClick={() => onSave(localPaths)}>
              {isFirstStart ? "EMPEZAR ESCANEO" : "GUARDAR CAMBIOS"}
            </button>
          </div>
        </div>
      </div>
      
      {/* Estilos embebidos para efectos hover usando las variables */}
      <style>{`
        .nav-btn:hover { background-color: var(--modal-accent-soft) !important; color: var(--modal-accent) !important; }
        .disk-card:hover { border-color: var(--modal-accent) !important; background-color: var(--modal-accent-soft) !important; transform: translateY(-2px); }
        .folder-item:hover { background-color: var(--modal-accent-soft) !important; padding-left: 1rem !important; }
        .x-small { font-size: 0.75rem; }
      `}</style>
    </div>
  );
};

export default SettingsModal;


