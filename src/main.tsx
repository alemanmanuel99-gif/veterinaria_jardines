import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/variables.css';
import './styles/global.css';

// Muestra los íconos solo cuando la fuente está lista (con tope de 2.5 s por si falla la red).
const revealIcons = () => document.documentElement.classList.add('icons-ready');
if (document.fonts && document.fonts.load) {
  Promise.race([
    document.fonts.load('24px "Material Symbols Outlined"'),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]).then(revealIcons, revealIcons);
} else {
  revealIcons();
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);