# Campus Study Spots

A web app that helps students find a good place to study on campus.

**Live demo:** https://study-spots-sable.vercel.app

## Features
- List of study spots with a page for each one
- Rate quietness, Wi-Fi and outlets, and leave a comment
- Average ratings for each spot
- Sort by quietest, best Wi-Fi or most outlets
- "How busy is it now?" check-ins
- Map of all study spots (OpenStreetMap)
## Built with
- Next.js and TypeScript
- Tailwind CSS
- PostgreSQL (Neon) with Prisma
- Deployed on Vercel

## Planned
- Map of study spots (Google Maps)
- Photos
- Student login

## Run it on your computer
1. Run `npm install`
2. Create a `.env` file with your `DATABASE_URL`
3. Run `npx prisma migrate dev`
4. Run `npx prisma generate`
5. Run `npm run dev`