# Techies Validator Frontend  (Next.js)

Simple CSV uploader that calls your secure backend on Render.

## Dev

```bash
npm i
cp .env.example .env.local
# edit NEXT_PUBLIC_API_BASE_URL
npm run dev
```

## Freshness Check

The backend's `/analyze` endpoint now returns a `freshness` object alongside the AI verdict. The frontend displays this information and automatically flags leads as **BAD** when their proof post is more than 24 hours old.

Example snippet from the response JSON:

```json
{
  "verdict": "GOOD",
  "freshness": {
    "ageHours": 12,
    "isFresh": true,
    "timestamp": "2024-06-20T11:00:00Z",
    "proofUrl": "https://facebook.com/..."
  }
}
```

If `ageHours` exceeds 24, the backend sets `verdict` to `BAD` and the UI highlights the stale post.

## Deploy (Vercel)

- Create a new Vercel project from this folder/repo.
- Add Environment Variable:
  - `NEXT_PUBLIC_API_BASE_URL=https://your-backend.onrender.com`
- Deploy. Then open the site and click **Test API**.
