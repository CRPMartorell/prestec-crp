import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import AppPrivateAppsScript from './AppPrivateAppsScript';
import './index.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <AppPrivateAppsScript />
    </StrictMode>
  );
}
