import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import './app/index.css';

async function bootstrap() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./shared/api/msw/browser');
    await worker.start({ onUnhandledRequest: 'bypass' });
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

void bootstrap();
