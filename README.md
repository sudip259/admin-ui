# Admin UI

Admin UI is a web dashboard for managing users and clients through the project's
backend API. It provides role-based access: superadmins can manage user
accounts, while admins can create and manage clients. Superadmins can view
clients.

## Features

- Sign in, sign out, and automatic access-token refresh.
- Search and paginate users and clients.
- Create, edit, and delete user accounts (superadmin).
- Create normal and special clients, and edit or delete normal clients (admin).
- Add multiple clients in one form and upload client profile images.

## Tech stack

- Next.js 16 and React
- TypeScript
- TanStack React Query and React Table
- Tailwind CSS

## Configuration

Set `NEXT_PUBLIC_API_URL` in `.env.local` to the backend API base URL. This
variable is used by the browser to send API requests.

## Development

Install dependencies and start the development server:

```sh
pnpm install
pnpm dev
```

Or, with Docker Compose, create `.env.local` with `NEXT_PUBLIC_API_URL` set and
run:

```sh
docker compose up --build
```

The app is available at [http://localhost:3000](http://localhost:3000).

## Useful commands

```sh
pnpm lint
pnpm typecheck
pnpm build
```
