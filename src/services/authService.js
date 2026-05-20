import axios from 'axios';
import { apiPath } from './api';

const API_URL = apiPath('/users');

const authService = {
  // --- INSCRIPTION ---
  // userData doit être un objet FormData (pour supporter l'upload de fichier)
  register: async (formData) => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      // NE PAS définir Content-Type manuellement : le navigateur le fait
      // automatiquement avec le bon boundary pour multipart/form-data
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Une erreur est survenue sur le serveur");
    }

    return data;
  },

  // --- GOOGLE AUTH ---
  googleLogin: async (credential) => {
    try {
      const response = await axios.post(`${API_URL}/google`, { credential });
      return response.data;
    } catch (error) {
      const err = new Error(error.response?.data?.message || "Échec de la connexion Google");
      err.httpStatus = error.response?.status;
      err.accountStatus = error.response?.data?.status;
      throw err;
    }
  },

  // --- GOOGLE SIGNUP ---
  googleSignup: async (formData) => {
    const response = await fetch(`${API_URL}/google-signup`, {
      method: 'POST',
      body: formData, // FormData (contient le CV si enseignant)
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Erreur lors de l'inscription Google");
    }
    return data;
  },

  // --- CONNEXION ---
  login: async (email, mot_de_passe) => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, mot_de_passe }),
    });

    const data = await response.json();

    if (!response.ok) {
      // On enrichit l'erreur avec le statut HTTP et le status du compte
      // pour que Login.jsx puisse afficher le bon message
      const error = new Error(data.message || "Échec de la connexion");
      error.httpStatus = response.status;
      error.accountStatus = data.status; // 'pending' | 'rejected' | undefined
      if (data.needsVerification) {
        error.needsVerification = true;
        error.email = data.email;
      }
      throw error;
    }
    return data;
  },

  // --- VÉRIFICATION EMAIL ---
  verifyEmail: async (email, otp) => {
    try {
      const response = await axios.post(`${API_URL}/verify-email`, { email, code: otp });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Échec de la vérification");
    }
  },

  // --- RENVOI OTP ---
  resendOtp: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/resend-otp`, { email });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Échec de l'envoi de l'OTP");
    }
  },

  // --- DÉCONNEXION ---
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = "/login";
  },

  // --- MOT DE PASSE OUBLIÉ ---
  forgotPassword: async (email) => {
    try {
      const response = await axios.post(`${API_URL}/forgot-password`, { email });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Échec de la demande de réinitialisation");
    }
  },

  // --- RÉINITIALISATION MOT DE PASSE ---
  resetPassword: async (token, mot_de_passe) => {
    try {
      const response = await axios.post(`${API_URL}/reset-password/${token}`, { mot_de_passe });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Échec de la réinitialisation du mot de passe");
    }
  },

  // --- RÉCUPÉRER L'UTILISATEUR ACTUEL ---
  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('user'));
  },

  // --- RÉCUPÉRER LE TOKEN ---
  getToken: () => {
    return localStorage.getItem('token');
  }
};

export default authService;
