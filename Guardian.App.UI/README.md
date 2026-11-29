# Guardian Frontend

React/Vite frontend for the Guardian asset-management application.

## Requirements

- Node.js 20.19 or later
- npm
- The Guardian API running at `http://localhost:5031`

## Start Development

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`.

## Commands

```powershell
npm run dev      # Start Vite development server
npm run build    # Create production build
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

The API base URL is read from `VITE_API_BASE_URL` in `.env`. Copy `.env.example` to `.env` before starting (see the repository-level README). Protected routes require a JWT stored by the authentication flow in browser `localStorage`.

See the repository-level [README](../README.md) for database setup and full-stack startup instructions.
