# OnTrack

A role-based performance management portal for employee goals, manager reviews, and organizational analytics. Built for the Atom Quest 2026 hackathon with React, TypeScript, Tailwind CSS, and Supabase.

**Live demo:** https://ontrack-drab.vercel.app

## Features

- **Employees:** create weighted goals and record quarterly check-ins.
- **Managers:** review goals, provide feedback, and monitor team progress.
- **Administrators:** manage users, roles, and performance cycles.
- Dashboards summarize individual, team, and organization progress.
- Goal rules enforce a maximum of eight goals, at least 10% weight per goal, and 100% total weight. Submitted goals are locked.

## Technology

- React + Vite
- TypeScript
- Tailwind CSS
- Supabase Authentication and database

## Run locally

1. Install Node.js and npm.
2. Clone this repository and run `npm install`.
3. Add the Supabase URL and anon key to a local `.env` file using the variable names expected by the application. Do not commit real credentials.
4. Run `npm run dev` and open the local URL printed by Vite.

Review the Supabase schema and policies under `supabase/` before deploying your own instance.

## Project context

Built as a hackathon project with multiple contributors. See the commit history for individual contributions.

## License

MIT
