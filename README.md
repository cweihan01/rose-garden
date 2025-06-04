# Rose Garden 🌹

An Expo-powered React Native journaling app using SQLite + Drizzle ORM for local persistence.

## Prerequisites
- **Node.js** v23+
- **npm**

## Installation Instructions

1. Clone the repo and install dependencies
```bash
git clone https://github.com/rose-garden-team/rose-garden/
cd rose-garden
npm install
```

2. Start Expo in tunnel mode (recommended)
```bash
npx expo start --tunnel
```

## Database & Migrations

After modifying `db/schema.ts`, generate a new migration file:

```bash
npx drizzle-kit generate
```

On app startup, the `useMigrations` migrations hook in `app/_layout.tsx` will automatically run any new migrations.

### Database Schema

![Database Schema](assets/docs/db-schema.png)
