import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';
import { AuthProvider } from './context/AuthContext';
import { MapsConfigProvider } from './context/MapsConfigContext';
import { SpeechProvider } from './context/SpeechContext';
import { FeedbackProvider } from './context/FeedbackContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <MapsConfigProvider>
            <SpeechProvider>
              <FeedbackProvider>
                <App />
              </FeedbackProvider>
            </SpeechProvider>
          </MapsConfigProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>
);
