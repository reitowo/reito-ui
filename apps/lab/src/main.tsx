import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import '@ringkits/tokens/css';
import '@ringkits/ui/styles.css';
import { SiteRouter } from './site/router';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SiteRouter />
    </BrowserRouter>
  </React.StrictMode>,
);
