import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

import App from './App.jsx';
import './styles/index.css';
import { AuthProvider } from './context/AuthContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { SoundProvider } from './context/SoundContext.jsx';
import { SchoolSettingsProvider } from './context/SchoolSettingsContext.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 2 * 60 * 1000, // 2 minutes — prevents excessive refetches on page switches
      refetchOnWindowFocus: false
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <SoundProvider>
          <SchoolSettingsProvider>
            <AuthProvider>
              <BrowserRouter>
                <App />
                <Toaster position="top-right" />
              </BrowserRouter>
            </AuthProvider>
          </SchoolSettingsProvider>
        </SoundProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

