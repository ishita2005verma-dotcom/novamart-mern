# NovaMart — MERN E-Commerce Major Project
A full-stack e-commerce starter with JWT auth, product catalog, cart, order checkout (COD/demo), and admin product management.

## Requirements
- Node.js 20+
- MongoDB local or Atlas
- VS Code

## Run locally
1. Extract ZIP and open `novamart-mern` in VS Code.
2. In terminal:
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run seed
   npm run dev
   ```
3. In another terminal:
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

Seed admin: `admin@novamart.local` / `Admin123!`
Seed user: `user@novamart.local` / `User123!`
Change credentials and secrets before deployment. Demo checkout is not a live payment gateway.

## GitHub
```bash
git init
git add .
git commit -m "Build NovaMart MERN e-commerce major project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/novamart-mern.git
git push -u origin main
```
Create the empty repo on GitHub first. Never commit `.env`.

## Deployment
- MongoDB Atlas: create DB and set `MONGO_URI`.
- Backend: deploy `server` to Render, set environment variables and start command `npm start`.
- Frontend: deploy `client` to Vercel; set `VITE_API_URL` to deployed backend URL plus `/api`.
- Set `CLIENT_URL` to your Vercel URL in server environment.
