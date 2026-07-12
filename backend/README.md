# AssetFlow — Backend API

Express.js REST API with TypeScript, JWT auth, and role-based access control.

## Structure

```
backend/
├── src/
│   ├── modules/         # Feature modules (auth, assets, bookings, etc.)
│   ├── middleware/      # Auth middleware
│   ├── lib/             # Prisma client, JWT, utilities
│   └── index.ts         # Entry point
├── .env                 # DATABASE_URL + JWT_SECRET
└── package.json
```

## Commands

```bash
npm run dev      # Start dev server (port 3001)
npm run build    # Compile TypeScript
npm run start    # Run production build
```

## Environment

Copy `.env.example` to `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/assetflow?schema=public"
JWT_SECRET="your-secret-key"
```

## API Base URL

`http://localhost:3001/api`
