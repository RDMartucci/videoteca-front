// videoteca2Front/src/components/FixMatchModal.jsx
import React, { useState, useEffect } from 'react';

const FixMatchModal = ({ isOpen, onClose, candidates, onSelect, loading, onSearchManual, defaultSearch }) => {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (isOpen) {
      setInputValue(defaultSearch || '');
    }
  }, [isOpen, defaultSearch]);

  if (!isOpen) return null;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onSearchManual(inputValue);
    }
  };

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 2000 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content bg-dark text-white border-secondary shadow-lg">
          <div className="modal-header border-secondary">
            <h5 className="modal-title">Corregir Carátula</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          
          <div className="modal-body">
            <div className="input-group mb-4">
              <input 
                type="text" 
                className="form-control bg-black text-white border-secondary" 
                placeholder="Nombre de la película..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
              />
              <button className="btn btn-primary px-4" onClick={() => onSearchManual(inputValue)}>
                Buscar
              </button>
            </div>

            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {loading ? (
                <div className="text-center p-5">
                  <div className="spinner-border text-primary"></div>
                </div>
              ) : (
                <div className="row row-cols-2 row-cols-md-3 g-3">
                  {candidates && candidates.length > 0 ? (
                    candidates.map((c) => (
                      <div className="col" key={c.id}>
                        <div 
                          className="card bg-black border-secondary h-100 movie-card-hover" 
                          onClick={() => onSelect(c.poster)}
                          style={{ cursor: 'pointer' }}
                        >
                          <img 
                            src={c.poster || `https://via.placeholder.com/500x750?text=Sin+Imagen`} 
                            className="card-img-top object-fit-cover" 
                            style={{ aspectRatio: '2/3' }}
                            alt={c.title} 
                          />
                          <div className="card-body p-2 text-center">
                            <small className="d-block text-white text-truncate fw-bold">{c.title}</small>
                            <small className="text-muted">{c.year}</small>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-12 text-center py-4 text-muted">
                      No se encontraron resultados.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FixMatchModal;

// import React, { useState, useEffect } from 'react';

// // Asegúrate de que defaultSearch esté aquí en la lista de props
// const FixMatchModal = ({ isOpen, onClose, candidates, onSelect, loading, onSearchManual, defaultSearch }) => {
//   const [inputValue, setInputValue] = useState('');

//   // Sincroniza el input con el nombre limpio cuando se abre el modal
//   useEffect(() => {
//     if (isOpen) {
//       setInputValue(defaultSearch || '');
//     }
//   }, [isOpen, defaultSearch]);

//   if (!isOpen) return null;

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter') {
//       onSearchManual(inputValue);
//     }
//   };

//   return (
//     <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 2000 }}>
//       <div className="modal-dialog modal-lg modal-dialog-centered">
//         <div className="modal-content bg-dark text-white border-secondary shadow-lg">
//           <div className="modal-header border-secondary">
//             <h5 className="modal-title">Corregir Carátula</h5>
//             <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
//           </div>
          
//           <div className="modal-body">
//             {/* BUSCADOR MANUAL CON EL NOMBRE YA CARGADO */}
//             <div className="input-group mb-4">
//               <input 
//                 type="text" 
//                 className="form-control bg-black text-white border-secondary" 
//                 placeholder="Nombre de la película..."
//                 value={inputValue}
//                 onChange={(e) => setInputValue(e.target.value)}
//                 onKeyDown={handleKeyDown}
//               />
//               <button 
//                 className="btn btn-primary px-4" 
//                 onClick={() => onSearchManual(inputValue)}
//               >
//                 Buscar
//               </button>
//             </div>

//             <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
//               {loading ? (
//                 <div className="text-center p-5">
//                   <div className="spinner-border text-primary"></div>
//                 </div>
//               ) : (
//                 <div className="row row-cols-2 row-cols-md-3 g-3">
//                   {candidates && candidates.length > 0 ? (
//                     candidates.map((c) => (
//                       <div className="col" key={c.id}>
//                         <div 
//                           className="card bg-black border-secondary h-100 movie-card-hover" 
//                           onClick={() => onSelect(c.poster)}
//                           style={{ cursor: 'pointer' }}
//                         >
//                           <img src={c.poster} className="card-img-top" alt={c.title} />
//                           <div className="card-body p-2 text-center">
//                             <small className="d-block text-truncate fw-bold">{c.title}</small>
//                             <small className="text-muted">{c.year}</small>
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="col-12 text-center py-4 text-muted">
//                       No se encontraron resultados. Intenta corregir el nombre arriba.
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FixMatchModal;


// import React, {useState, useEffect}from 'react';

// const FixMatchModal = ({ isOpen, onClose, candidates, onSelect, loading, onSearchManual }) => {
//   const [inputValue, setInputValue] = useState('');

//   // Sincroniza el input con el nombre sugerido al abrir el modal
//   useEffect(() => {
//     if (isOpen) {
//       setInputValue(defaultSearch || '');
//     }
//   }, [isOpen, defaultSearch]);
//   if (!isOpen) return null;

//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter') {
//       onSearchManual(inputValue);
//     }
//   };

//   return (
//     <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 2000 }}>
//       <div className="modal-dialog modal-lg modal-dialog-centered">
//         <div className="modal-content bg-dark text-white border-secondary">
//           <div className="modal-header border-secondary">
//             <h5 className="modal-title">Corregir Carátula</h5>
//             <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
//           </div>
          
//           <div className="modal-body">
//             {/* BUSCADOR MANUAL */}
//             <div className="input-group mb-4 shadow-sm">
//               <input 
//                 type="text" 
//                 className="form-control bg-black text-white border-secondary" 
//                 placeholder="Si no aparece, busca el nombre real aquí..."
//                 value={inputValue}
//                 onChange={(e) => setInputValue(e.target.value)}
//                 onKeyDown={handleKeyDown}
//               />
//               <button 
//                 className="btn btn-primary px-4" 
//                 onClick={() => onSearchManual(inputValue)}
//               >
//                 Buscar
//               </button>
//             </div>

//             <div style={{ maxHeight: '500px', overflowY: 'auto', overflowX: 'hidden' }}>
//               {loading ? (
//                 <div className="text-center p-5">
//                   <div className="spinner-border text-primary"></div>
//                 </div>
//               ) : (
//                 <div className="row row-cols-2 row-cols-md-3 g-3">
//                   {candidates.length > 0 ? (
//                     candidates.map((c) => (
//                       <div className="col" key={c.id}>
//                         <div 
//                           className="card bg-black border-secondary h-100 movie-card-hover" 
//                           onClick={() => onSelect(c.poster)}
//                           style={{ cursor: 'pointer' }}
//                         >
//                           <img src={c.poster} className="card-img-top" alt={c.title} />
//                           <div className="card-body p-2 text-center">
//                             <small className="d-block text-truncate fw-bold">{c.title}</small>
//                             <small className="text-muted">{c.year}</small>
//                           </div>
//                         </div>
//                       </div>
//                     ))
//                   ) : (
//                     <div className="col-12 text-center py-4 text-muted">
//                       No hay resultados. Intenta una búsqueda manual arriba.
//                     </div>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FixMatchModal;

// // const FixMatchModal = ({ isOpen, onClose, candidates, onSelect, loading }) => {
// //     if (!isOpen) return null;

// //     return (
// //         <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.85)', zIndex: 2000 }}>
// //             <div className="modal-dialog modal-lg modal-dialog-centered">
// //                 <div className="modal-content bg-dark text-white border-secondary">
// //                     <div className="modal-header border-secondary">
// //                         <h5 className="modal-title">Seleccionar resultado de TMDB</h5>
// //                         <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
// //                     </div>
// //                     <div className="modal-body" style={{ maxHeight: '600px', overflowY: 'auto' }}>
// //                         <div className="mb-4">
// //   <div className="input-group">
// //     <input 
// //       type="text" 
// //       className="form-control bg-dark text-white border-secondary" 
// //       placeholder="Escribe el nombre real de la película..."
// //       id="manualSearchInput"
// //     />
// //     <button 
// //       className="btn btn-primary" 
// //       onClick={() => {
// //         const val = document.getElementById('manualSearchInput').value;
// //         onSearchManual(val); // Tienes que pasar esta función desde MovieCard
// //       }}
// //     >
// //       Buscar
// //     </button>
// //   </div>
// // </div>
// //                         {loading ? (
// //                             <div className="text-center p-5">
// //                                 <div className="spinner-border text-primary" role="status"></div>
// //                                 <p className="mt-2 text-muted">Buscando en TMDB...</p>
// //                             </div>
// //                         ) : (
                            
// //                             <div className="row row-cols-2 row-cols-md-3 g-3">
// //                                 {candidates && candidates.length > 0 ? (
// //                                     candidates.map((c) => (
// //                                         <div className="col" key={c.id}>
// //                                             <div
// //                                                 className="card bg-black border-secondary h-100 shadow-sm hover-card"
// //                                                 onClick={() => onSelect(c.poster)}
// //                                                 style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
// //                                             >
// //                                                 <img
// //                                                     src={c.poster || 'https://via.placeholder.com/500x750?text=Sin+Imagen'}
// //                                                     className="card-img-top"
// //                                                     alt={c.title}
// //                                                 />
// //                                                 <div className="card-body p-2">
// //                                                     <small className="d-block text-truncate fw-bold">{c.title}</small>
// //                                                     <small className="text-muted">{c.year}</small>
// //                                                 </div>
// //                                             </div>
// //                                         </div>
// //                                     ))
// //                                 ) : (
// //                                     <div className="col-12 text-center p-4">
// //                                         <p className="text-warning">No se encontraron resultados para este título.</p>
// //                                     </div>
// //                                 )}
// //                             </div>
// //                         )}
// //                     </div>
// //                 </div>
// //             </div>
// //         </div>
// //     );
// // };

// // export default FixMatchModal;