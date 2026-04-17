# DevPulse

![DevPulse Dashboard Screenshot](./public/devpulse-screenshot-placeholder.png)

A production-ready developer analytics dashboard powered by GitHub APIs. DevPulse helps engineers track commits, streaks, language usage, and productivity trends through a polished SaaS-style experience.

## Tech Stack

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Ready-336791)

## Features

- GitHub OAuth with NextAuth
- Protected dashboard routes
- Overview metrics (commits, streaks, stars, repos, top language)
- Commit heatmap and productivity charts
- Language breakdown with donut + trend chart
- Streak tracker with at-risk warning
- Public shareable profile (`/profile/[username]`)
- Settings: connection, date range, theme, visibility
- API rate-limit insight in dashboard responses

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment file:

```bash
cp .env.example .env
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000.

## Environment Variables

- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `DATABASE_URL`

## Live Demo

- _Coming soon_: https://your-devpulse-demo-url

## Azure Deployment Notes

- Build command: `npm run build`
- Start command: `npm run start`
- Configure the same environment variables in Azure App Service

## Contributing

1. Fork the repo
2. Create a feature branch
3. Commit your changes
4. Open a pull request
