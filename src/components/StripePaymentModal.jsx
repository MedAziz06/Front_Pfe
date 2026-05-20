import React, { useState } from "react";
import {
  Elements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import axios from "axios";
import { X, Lock, CreditCard, CheckCircle, Loader2, ShieldCheck } from "lucide-react";
import { apiPath } from "../services/api";

// Charger Stripe avec la clé publique
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

// ── Styles partagés pour les éléments Stripe ─────────────────────────────────
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      fontSize: "16px",
      color: "#1f2937",
      fontFamily: "'Inter', sans-serif",
      "::placeholder": { color: "#9ca3af" },
      letterSpacing: "0.025em",
    },
    invalid: { color: "#ef4444", iconColor: "#ef4444" },
  },
};

// ── Formulaire interne (doit être dans <Elements>) ────────────────────────────
const CheckoutForm = ({ courseId, courseTitle, amount, clientSecret, onSuccess, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [cardComplete, setCardComplete] = useState({
    number: false,
    expiry: false,
    cvc: false,
  });

  const isFormReady = cardComplete.number && cardComplete.expiry && cardComplete.cvc;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements || !isFormReady) return;

    setProcessing(true);
    setError(null);

    try {
      // Confirmer le paiement avec Stripe
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardNumberElement),
        },
      });

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent.status === "succeeded") {
        // Notifier le backend pour créer l'inscription
        const token = localStorage.getItem("token");
        await axios.post(
          apiPath('/payment/confirm-and-enroll'),
          {
            cours_id: courseId,
            payment_intent_id: paymentIntent.id,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        onSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors du paiement.");
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Résumé de la commande */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100">
        <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">Vous achetez</p>
        <p className="font-bold text-gray-900 text-sm leading-snug">{courseTitle}</p>
        <p className="text-2xl font-black text-emerald-600 mt-1">{amount} €</p>
      </div>

      {/* Champ numéro de carte */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Numéro de carte
        </label>
        <div className="relative flex items-center border border-gray-200 rounded-xl px-4 py-3.5 bg-white focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
          <CreditCard className="w-4 h-4 text-gray-400 mr-3 flex-shrink-0" />
          <div className="flex-1">
            <CardNumberElement
              options={CARD_ELEMENT_OPTIONS}
              onChange={(e) =>
                setCardComplete((prev) => ({ ...prev, number: e.complete }))
              }
            />
          </div>
        </div>
      </div>

      {/* Expiry + CVC */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Date d'expiration
          </label>
          <div className="border border-gray-200 rounded-xl px-4 py-3.5 bg-white focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
            <CardExpiryElement
              options={CARD_ELEMENT_OPTIONS}
              onChange={(e) =>
                setCardComplete((prev) => ({ ...prev, expiry: e.complete }))
              }
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            CVC
          </label>
          <div className="border border-gray-200 rounded-xl px-4 py-3.5 bg-white focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-100 transition-all">
            <CardCvcElement
              options={CARD_ELEMENT_OPTIONS}
              onChange={(e) =>
                setCardComplete((prev) => ({ ...prev, cvc: e.complete }))
              }
            />
          </div>
        </div>
      </div>

      {/* Carte de test */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
        <p className="text-xs font-semibold text-amber-700 mb-1">🧪 Mode test — Carte Stripe</p>
        <p className="text-xs text-amber-600 font-mono">4242 4242 4242 4242 | 12/26 | 123</p>
      </div>

      {/* Erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3">
          <p className="text-sm text-red-600 font-medium">{error}</p>
        </div>
      )}

      {/* Bouton payer */}
      <button
        type="submit"
        disabled={!stripe || processing || !isFormReady}
        className={`w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-3 transition-all duration-200 shadow-lg ${
          processing || !isFormReady
            ? "bg-gray-200 text-gray-400 cursor-not-allowed shadow-none"
            : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white hover:shadow-emerald-200 active:scale-95"
        }`}
      >
        {processing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Traitement en cours...
          </>
        ) : (
          <>
            <Lock className="w-5 h-5" />
            Payer {amount} € en toute sécurité
          </>
        )}
      </button>

      {/* Badge sécurité */}
      <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Paiement sécurisé via <strong className="text-gray-600">Stripe</strong> • Chiffrement SSL 256 bits</span>
      </div>
    </form>
  );
};

// ── Écran de succès ───────────────────────────────────────────────────────────
const SuccessScreen = ({ courseTitle, onClose }) => (
  <div className="flex flex-col items-center justify-center py-8 text-center">
    <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-5 animate-bounce-once">
      <CheckCircle className="w-10 h-10 text-emerald-600" />
    </div>
    <h3 className="text-2xl font-black text-gray-900 mb-2">Paiement réussi ! 🎉</h3>
    <p className="text-gray-500 text-sm mb-1">Vous êtes maintenant inscrit à</p>
    <p className="font-bold text-emerald-700 text-base mb-6">"{courseTitle}"</p>
    <button
      onClick={onClose}
      className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-2xl font-bold text-sm transition-all active:scale-95 shadow-lg shadow-emerald-200"
    >
      Commencer le cours →
    </button>
  </div>
);

// ── Modal principal ───────────────────────────────────────────────────────────
const StripePaymentModal = ({ isOpen, onClose, courseId, courseTitle, amount, onEnrollmentSuccess }) => {
  const [clientSecret, setClientSecret] = useState(null);
  const [loadingIntent, setLoadingIntent] = useState(false);
  const [intentError, setIntentError] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Créer le PaymentIntent quand la modal s'ouvre
  React.useEffect(() => {
    if (!isOpen || !courseId) return;

    setClientSecret(null);
    setIntentError(null);
    setPaymentSuccess(false);
    setLoadingIntent(true);

    const token = localStorage.getItem("token");
    axios
      .post(
        apiPath('/payment/create-payment-intent'),
        { cours_id: courseId },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((res) => {
        setClientSecret(res.data.clientSecret);
      })
      .catch((err) => {
        setIntentError(err.response?.data?.message || "Impossible d'initialiser le paiement.");
      })
      .finally(() => setLoadingIntent(false));
  }, [isOpen, courseId]);

  const handleSuccess = () => {
    setPaymentSuccess(true);
    onEnrollmentSuccess();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget && !paymentSuccess) onClose(); }}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        style={{ animation: "slideUpModal 0.3s ease-out" }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-500 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-none">Paiement sécurisé</h2>
              <p className="text-emerald-100 text-xs mt-0.5">Safoua Academy</p>
            </div>
          </div>
          {!paymentSuccess && (
            <button
              onClick={onClose}
              className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center transition"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          )}
        </div>

        {/* Corps */}
        <div className="p-6">
          {paymentSuccess ? (
            <SuccessScreen courseTitle={courseTitle} onClose={() => { onClose(); }} />
          ) : loadingIntent ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
              <p className="text-gray-500 text-sm">Initialisation du paiement...</p>
            </div>
          ) : intentError ? (
            <div className="text-center py-8">
              <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-7 h-7 text-red-500" />
              </div>
              <p className="text-red-600 font-semibold mb-4">{intentError}</p>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-sm underline"
              >
                Fermer
              </button>
            </div>
          ) : clientSecret ? (
            <Elements
              stripe={stripePromise}
              options={{
                clientSecret,
                appearance: {
                  theme: "stripe",
                  variables: { colorPrimary: "#059669" },
                },
              }}
            >
              <CheckoutForm
                courseId={courseId}
                courseTitle={courseTitle}
                amount={amount}
                clientSecret={clientSecret}
                onSuccess={handleSuccess}
                onClose={onClose}
              />
            </Elements>
          ) : null}
        </div>
      </div>

      <style>{`
        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)  scale(1);    }
        }
      `}</style>
    </div>
  );
};

export default StripePaymentModal;
