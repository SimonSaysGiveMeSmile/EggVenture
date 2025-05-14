import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import App from './App';
import './index.css';

// Create root element if it doesn't exist
// const rootElement = document.getElementById('root') || (() => {
//   const root = document.createElement('div');
//   root.id = 'root';
//   document.body.appendChild(root);
//   return root;
// })();

// const root = ReactDOM.createRoot(rootElement);
// root.render(
//   <React.StrictMode>
//     <Router>
//       <Routes>
//         <Route path="/*" element={<App />} />
//       </Routes>
//     </Router>
//   </React.StrictMode>
// ); 