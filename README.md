# Water Utility Management System

A web application for a city water utility: citizens apply for subscriptions and view or pay invoices, and staff manage subscriptions, meters, invoices and workers from a role-based admin panel.

> The project runs, but it is still in development.

## Tech stack

| Part | Stack |
| --- | --- |
| `server/` | Node.js, Fastify 5, Prisma 5, PostgreSQL, `@fastify/jwt` |
| `client/` | React 19, Vite 8, Tailwind CSS 4, React Router 7, lucide-react |

## Features

**Public site**
- Subscription application, cancellation and contact-info update
- Invoice lookup by subscription number and payment page

**Admin panel** (`/admin-login`)
- Subscription approval, meter registration and meter history
- Invoice creation (tariff by subscription type)
- Worker management: create, edit role and status
- Citizen (user) list
- System logs for workers and subscriptions
- Role permission editor (SUPERADMIN only)

## Security model

- **JWT**: HS256 only, fixed issuer, 8 hour lifetime. The server refuses to start if `JWT_SECRET` is missing or shorter than 32 characters.
- **Authorization from the database**: on every request the worker's current role and status are loaded from the database, so a demoted or deactivated worker loses access immediately instead of when the token expires.
- **Dynamic permissions**: what each role may do is stored in the `RolePermission` table and edited by SUPERADMIN in the panel. SUPERADMIN has every permission implicitly.

  | Permission | Grants |
  | --- | --- |
  | `WORKER_MANAGE` | Create, list and edit workers |
  | `SUBSCRIPTION_APPROVE` | List and approve subscriptions |
  | `USER_VIEW` | List citizens |
  | `METER_VIEW` | List meters and their history |
  | `METER_CREATE` | Register meters |
  | `INVOICE_CREATE` | Create invoices |
  | `LOG_VIEW` | Read system logs |

- **Roles**: `SUPERADMIN`, `ADMIN`, `IT`, `WORKER` and `NULL` (no role, the default for new workers). Worker status is `ACTIVE` or `INACTIVE`. Only SUPERADMIN can assign or edit SUPERADMIN, and nobody can change their own role or status.
- **Passwords**: generated randomly (12 characters, shown once) and stored as scrypt hashes. Older plaintext passwords are still accepted and rehashed on the next successful login.
- **Login rate limit**: 5 failed attempts per 15 minutes per IP and per worker ID.
- **Audit log**: logins, failed logins, worker and permission changes, approvals, meter registration, invoice payment and contact updates are logged.
- **CORS** is limited to `CLIENT_ORIGIN`, and database errors are not exposed to the client.

## Setup

Requirements: Node.js 20+ and PostgreSQL.

1. Clone the repository:

   ```bash
   git clone https://github.com/tunaparlak0/su_sistemi
   cd su_sistemi
   ```

2. Create `server/.env`:

   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/water_system"
   JWT_SECRET="at-least-32-random-characters"
   CLIENT_ORIGIN="http://localhost:5173"
   ```

   Optionally create `client/.env` with `VITE_API_URL` if the API does not run on `http://localhost:3000`.

3. Install dependencies and generate the Prisma client:

   ```bash
   cd server && npm install && npm run db:generate
   cd ../client && npm install
   ```

4. Set up the database.

   - **New, empty database**: create the schema from `schema.prisma`, then load the default role permissions:

     ```bash
     cd server
     npx prisma db push
     npx prisma db execute --file prisma/migrations/20261031120000_role_permissions/migration.sql --schema prisma/schema.prisma
     ```

   - **Existing database from an older version**: apply the two newer migrations in order:

     ```bash
     cd server
     npx prisma db execute --file prisma/migrations/20261031120000_role_permissions/migration.sql --schema prisma/schema.prisma
     npx prisma db execute --file prisma/migrations/20261102120000_schema_cleanup/migration.sql --schema prisma/schema.prisma
     ```

     Do not run `npm run db:migrate` (`prisma migrate dev`) on a database that was built with `db push`: Prisma will offer to reset it and all data will be lost.

5. Create the first SUPERADMIN by inserting a row into the `Worker` table with `role = 'SUPERADMIN'` and `status = 'ACTIVE'`. A plaintext password works for the first login and is hashed automatically.

6. Start both parts:

   ```bash
   cd server && npm run dev     # API on http://localhost:3000
   cd client && npm run dev     # Web app on http://localhost:5173
   ```

   The admin panel is at http://localhost:5173/admin-login.

## Project structure

```
server/
  prisma/              schema and SQL migrations
  src/
    config/            permission definitions
    middlewares/       authorize() guard
    routes/            auth, subscriptions, invoices, meters, users, workers, permissions
    controllers/       request handling
    services/          business logic and audit logging
    utils/             password hashing, ID generation, login limiter, error helpers
client/
  src/
    auth/              AuthProvider and useAuth
    config/            admin page registry (routes and menu)
    components/        layout, shared UI components, modals
    hooks/             useFetch
    pages/             public pages and Admin/ pages
    services/api.js    API client
```

## Known limitations

- Invoice lookup and payment are public endpoints with no real payment provider.
- Subscription cancellation and contact update are verified only by the ID or tax number.

## License

All rights reserved: the source code is public for viewing only and may not be used, copied, modified or distributed without written permission. See [LICENSE](LICENSE) for details, including the notice for the Vite starter template used in `client/`.
