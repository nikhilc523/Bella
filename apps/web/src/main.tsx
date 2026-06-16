// =============================================================
// React Entry Point
// =============================================================
// This file does ONE thing: it mounts the React app onto the
// <div id="root"> element in index.html.
//
// Think of it as plugging in the TV — index.html is the TV,
// this file is the power cord, and <App /> is the show.
// =============================================================

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
