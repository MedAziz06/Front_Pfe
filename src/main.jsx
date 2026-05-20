import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './services/api.js'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google';

// Assurez-vous que VITE_GOOGLE_CLIENT_ID est défini dans votre .env
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={clientId}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
