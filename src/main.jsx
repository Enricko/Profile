import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const root = document.getElementById('root'), app = <StrictMode><App /></StrictMode>;

// the built page already has its words in it, see tools/prerender.mjs
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
