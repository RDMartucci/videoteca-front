//Este componente llama al endpoint /api/health (ruta el servidor) cada 30 segundos 
// para avisarte si un disco se desconectó mientras usas la app.

import React, { useState, useEffect } from 'react';
import { getHealth } from '../services/api';
import { HardDrive, Activity, Search, FolderOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
    const [health, setHealth] = useState({ status: 'LOADING', drives_online: 0, total_drives: 0 });

    const checkStatus = async () => {
        try {
            const { data } = await getHealth();
            setHealth(data);
        } catch (err) {
            console.error(err);
            setHealth({ status: 'OFFLINE', drives_online: 0, total_drives: 0 });
        }
    };

    useEffect(() => {
        checkStatus();
        const interval = setInterval(checkStatus, 30000); // Chequea cada 30 seg
        return () => clearInterval(interval);
    }, []);

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-black border-bottom border-secondary sticky-top px-3">
            <div className="container-fluid">
                <Link className="navbar-brand fw-bold text-primary d-flex align-items-center" to="/">
                    <Activity className="me-2" /> MULTIMEDIA-PRO
                </Link>
                
                <div className="collapse navbar-collapse">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item">
                            <Link className="nav-link d-flex align-items-center" to="/">
                                <Search size={18} className="me-1" /> Buscador
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link className="nav-link d-flex align-items-center" to="/explorer">
                                <FolderOpen size={18} className="me-1" /> Explorador
                            </Link>
                        </li>
                    </ul>

                    {/* Indicador de Discos */}
                    <div className="d-flex align-items-center text-white-50 small">
                        <HardDrive size={16} className="me-2" />
                        <span className="me-2">Discos:</span>
                        <span className={`badge rounded-pill ${health.status === 'OK' ? 'bg-success' : 'bg-danger'}`}>
                            {health.drives_online} / {health.total_drives}
                        </span>
                        <div 
                            className={`ms-2 rounded-circle`} 
                            style={{ width: '10px', height: '10px', backgroundColor: health.status === 'OK' ? '#2ecc71' : '#e74c3c', boxShadow: '0 0 8px currentColor' }}
                        ></div>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;