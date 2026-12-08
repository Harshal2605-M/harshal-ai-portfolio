# Deployment Guide — Next.js Full-Stack on Vercel

Because both the frontend and `/api/*` backend routes run inside **Next.js App Router**, you can deploy the entire application on **Vercel** in one step with zero separate backend server.

---

## 1. Pre-Deployment Checklist

- Confirm [.gitignore](.gitignore) excludes `.env`, `.env.local`, `.next/`, and `node_modules/`.
- Confirm [public/Gen_AI_Resume.pdf](public/Gen_AI_Resume.pdf) is present.
- Verify the production build locally:
  ```powershell
  npm run build
  ```

---

## 2. Push to GitHub

```powershell
git init
git add .
git status
git commit -m "Next.js full-stack portfolio"
git branch -M main
git remote add origin https://github.com/Harshal2605-M/harshal-portfolio.git
git push -u origin main
```

---

## 3. Deploy on Vercel

1. Sign in to [Vercel](https://vercel.com) with GitHub and click **Add New...** → **Project**.
2. Import your `harshal-portfolio` repository (Vercel auto-detects **Next.js**).
3. Add **Environment Variables** in Vercel Project Settings:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `QDRANT_URL` = your Qdrant Cloud cluster URL (e.g. `https://<cluster-id>.<region>.aws.cloud.qdrant.io:6333`)
   - `QDRANT_API_KEY` = your Qdrant Cloud API key
   - `QDRANT_COLLECTION` = `harshal_portfolio_rag` (optional override)
   - `GITHUB_USERNAME` = `Harshal2605-M`
   - `RESEND_API_KEY` = `re_your_resend_api_key`
   - `RESEND_FROM_EMAIL` = `Portfolio <onboarding@resend.dev>`
   - `CONTACT_TO_EMAIL` = `harshalsmahajan05@gmail.com`
4. Run `npm run rag:ingest` locally (pointing to your Qdrant Cloud cluster) before or after deploying so the vector collection is populated.
5. Click **Deploy**.

---

## 4. Post-Deployment Verification

- Visit `/api/health` → should return `{"status":"ok","gemini_configured":true,"github_configured":true}`.
- Test **ASK HARSHAL AI** (`LIVE GEMINI + RAG MODE`).
- Test **GitHub Activity** (`Harshal2605-M`).
- Test **RESUME** → **PDF version ↗** (`/Gen_AI_Resume.pdf`) and **Print**.
- Test the **Contact** form (Resend delivery to `harshalsmahajan05@gmail.com`).
