# AssetFlow — Database Layer

PostgreSQL database schema, migrations, and seed data managed with Prisma.

## Structure

```
database/
├── prisma/
│   ├── schema.prisma    # Data models & enums
│   ├── migrations/      # Migration history
│   └── seed.ts          # Demo data seeder
├── .env                 # DATABASE_URL (not committed)
└── package.json
```

## Commands

Run from this folder (`database/`) or from project root:

```bash
# From project root
npm run db:migrate
npm run db:seed
npm run db:studio
npm run db:generate

# From database/ folder
npm run migrate
npm run seed
npm run studio
```

## Environment

Copy `.env.example` to `.env` and set your PostgreSQL connection:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/assetflow?schema=public"
```

**Note:** URL-encode special characters in passwords (`@` → `%40`).

## Prisma Client

Generated client output is written to `backend/node_modules/.prisma/client` so the API can import `@prisma/client`.
