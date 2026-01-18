//Lógica en el Explorer: Cuando el usuario haga clic en un archivo cuyo tipo sea audio, en lugar de abrir VLC, 
// seteamos un nuevo estado llamado playingAudio.

// import React from 'react';
// import { getFileUrl } from '../services/api.js';

// const AudioPlayer = ({ file, onFileEnd }) => {
//     if (!file) return null;

//     return (
//         <div className="fixed-bottom bg-black border-top border-primary p-3 shadow-lg animate__animated animate__slideInUp">
//             <div className="container d-flex align-items-center justify-content-between">
//                 <div className="text-truncate" style={{ maxWidth: '300px' }}>
//                     <small className="text-primary fw-bold">Reproduciendo:</small>
//                     <div className="text-white small">{file.name}</div>
//                 </div>
//                 <audio 
//                     controls 
//                     autoPlay 
//                     className="w-50 custom-audio-player" 
//                     src={getFileUrl(file.path)}
//                     onEnded={onFileEnd}
//                 />
//                 <button className="btn btn-sm btn-outline-light" onClick={onFileEnd}>Cerrar</button>
//             </div>
//         </div>
//     );
// };

// export default AudioPlayer;

import React from 'react';
import { getFileUrl } from '../services/api.js';
import { Music, X } from 'lucide-react';

const AudioPlayer = ({ file, onClose }) => {
    if (!file) return null;

    return (
        <div className="fixed-bottom audio-float-bar p-3 animate__animated animate__slideInUp">
            <div className="container">
                <div className="row align-items-center">
                    <div className="col-md-4 d-flex align-items-center">
                        <div className="bg-primary p-2 rounded me-3 shadow">
                            <Music className="text-white" size={24} />
                        </div>
                        <div className="text-truncate">
                            <h6 className="mb-0 text-white">{file.name}</h6>
                            <small className="text-muted">Reproduciendo ahora...</small>
                        </div>
                    </div>
                    <div className="col-md-7">
                        <audio 
                            controls 
                            autoPlay 
                            className="w-100 custom-audio-player" 
                            src={getFileUrl(file.path)}
                        />
                    </div>
                    <div className="col-md-1 text-end">
                        <button className="btn btn-link text-white-50 p-0" onClick={onClose}>
                            <X size={24} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AudioPlayer;