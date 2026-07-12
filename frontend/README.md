# AssetFlow — Frontend

React 19 + TypeScript + Vite + Tailwind CSS application.

## Structure

```
frontend/
├── src/
│   ├── modules/         # Feature modules (auth, assets, bookings, etc.)
│   ├── shared/          # Shared components, context, types, API client
│   ├── App.tsx
│   └── main.tsx
├── index.html
└── package.json
```

## Commands

```bash
npm run dev      # Start dev server (port 5173)
npm run build    # Production build
npm run preview  # Preview production build
```

## Dev Proxy

API requests to `/api` are proxied to `http://localhost:3001` (see `vite.config.ts`).
