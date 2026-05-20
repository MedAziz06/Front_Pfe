# Safoua Academy Frontend

React + Vite frontend for the Safoua Academy e-learning platform.

## Stack

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Socket.IO client
- Google OAuth
- Stripe

## Development

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Environment Variables

Create a `.env` file from the local project needs:

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

`VITE_API_URL` is used by `src/services/api.js` to build API, Socket.IO, and uploaded-asset URLs.

## Notes

- The backend is expected to run on port `5000` in local development.
- Vite also proxies `/api` and `/uploads` to the backend during local development.
- Keep API calls routed through `src/services/api.js` when adding new frontend features.
