import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppPublicAppsScript from './AppPublicAppsScript';
import './index.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <AppPublicAppsScript />
    </StrictMode>
  );
}
