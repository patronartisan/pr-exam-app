# Pure Agent Portal (Vue)

Vue 3 + TypeScript frontend app.

## What this app does

- Login for private API access
- Loads full agent details
- Creates properties
- Assigns one family to a property
- Adds tenants to the property family
- Remove Family in property
- Creates property notes and reminders
- Updates reminder status

## Local setup

1. Start frontend (`pr-exam-app`):

```bash
npm install
npm run dev
```

## Authentication

The portal is login-only and stores a JWT token in local storage, sending it as `Authorization: Bearer <token>` for private API calls.

Seeded backend login:

- Email: `admin@pureagent.local`
- Password: `Admin@12345`

## Optional API URL override

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` if you want to hit a remote backend.

For local development this repo includes `.env.local` with:

`VITE_API_BASE_URL=http://localhost:3000`
