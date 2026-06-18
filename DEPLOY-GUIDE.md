# Deploy Your Live Tutor API (Free on Vercel)

> **Goal:** Connect your beautiful card layout to real Airtable data automatically. **Time:** 15–20 minutes.

**What this does:** A small piece of code lives on the internet (for free) and acts as a **bridge** between your website and Airtable. Your website asks the bridge: "Give me approved tutors." The bridge asks Airtable, gets the data, and sends it back. Your Airtable password stays secret.

---

## STEP 1: Get Your Airtable Personal Access Token (2 minutes)

1. Go to **https://airtable.com/create/tokens**
2. Click **"Create new token"**.
3. Name it: `HK Tutor Match Website`
4. Under **Scopes**, add:
   - `data.records:read` (read tutor records)
   - `schema.bases:read` (read base structure)
5. Under **Access**, add your **"HK Tutor Match"** base.
6. Click **"Create token"**.
7. **Copy the token immediately** (it looks like `patXXXXXXXX.XXXXXXXX`). You can never see it again. Save it in your Notes app or WhatsApp it to yourself.

---

## STEP 2: Create a GitHub Account (skip if you already have one)

1. Go to **https://github.com**
2. Sign up with your email.
3. Verify your email.

---

## STEP 3: Upload the API Code to GitHub (3 minutes)

1. Go to **https://github.com/new**
2. Repository name: `hk-tutor-api`
3. Choose **"Public"** (so Vercel can access it).
4. Click **"Create repository"**.
5. You will see instructions. Look for the section **"…or upload an existing file"**.
6. Click **"uploading an existing file"**.
7. In this workspace, open the folder `api-backend/`.
8. You need to upload these files **keeping the exact folder structure**:
   - `vercel.json` (in the root)
   - `package.json` (in the root)
   - `api/tutors.js` (in the `api/` folder)
9. On GitHub, drag and drop all 3 files. If you can't do folders, upload them one by one and type the folder name:
   - File 1: `vercel.json`
   - File 2: `package.json`
   - File 3: type `api/tutors.js` as the filename, then paste the code content.
10. Scroll down, click **"Commit changes"**.

---

## STEP 4: Deploy on Vercel (5 minutes)

1. Go to **https://vercel.com**
2. Click **"Sign Up"** → choose **"Continue with GitHub"**.
3. Authorize Vercel to access your GitHub account.
4. On the Vercel dashboard, click **"Add New Project"**.
5. Find your `hk-tutor-api` repository and click **"Import"**.
6. On the project settings page:
   - Project Name: `hk-tutor-api` (or anything you want)
   - Framework Preset: **"Other"**
   - Leave everything else default.
7. Click **"Environment Variables"** and add these:

| Name | Value |
|---|---|
| `AIRTABLE_PAT` | Paste your token from Step 1 (e.g., `patXXXX.YYYY`) |
| `AIRTABLE_BASE_ID` | `apptblTL89uao2ekN` |
| `AIRTABLE_TABLE_NAME` | `Teachers` |
| `AIRTABLE_VIEW_NAME` | `Approved Teachers` |

8. Click **"Deploy"**.
9. Wait 1–2 minutes. You will see a green checkmark and a URL like:
   ```
   https://hk-tutor-api.vercel.app
   ```
10. **Copy this URL.** You will need it in the next step.

**Test it:** Open your browser, go to `https://hk-tutor-api.vercel.app/api/tutors`
- If you see a JSON list of your approved tutors, **it works!**
- If you see an error, check Step 5 below.

---

## STEP 5: Troubleshooting

| Error | Fix |
|---|---|
| `AIRTABLE_PAT not configured` | You forgot to add the environment variable in Vercel. Go to your Vercel project → Settings → Environment Variables → add `AIRTABLE_PAT`. Then click "Redeploy" in the Deployments tab. |
| `Failed to fetch from Airtable` | Check that your `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_NAME`, and `AIRTABLE_VIEW_NAME` are exactly right. The table name must match your Airtable column header: `Teachers`. The view name must match: `Approved Teachers`. |
| `404 Not Found` | Make sure the file is at `api/tutors.js` in your GitHub repo (not just `tutors.js` in the root). |
| `[]` empty array | You have no tutors with `Status = Approved` in Airtable. Approve one first. |

---

## STEP 6: Connect Your Website to the API (2 minutes)

1. Open `landing-page/index.html` from this workspace.
2. Find this line near the top of the `<script>` section:
   ```javascript
   const API_URL = 'https://REPLACE_WITH_YOUR_VERCEL_URL.vercel.app/api/tutors';
   ```
3. Replace `https://REPLACE_WITH_YOUR_VERCEL_URL.vercel.app/api/tutors` with your actual URL from Step 4.
   Example:
   ```javascript
   const API_URL = 'https://hk-tutor-api.vercel.app/api/tutors';
   ```
4. Save the file.
5. Re-upload the `landing-page` folder to **Netlify Drop** (or wherever you host your site).
6. Open your website. The tutor cards should now show **live data from Airtable**.

---

## How It Works (Simple Explanation)

| Step | What Happens |
|---|---|
| 1. Student opens your website | Browser loads `index.html` |
| 2. JavaScript calls the API | `fetch('https://hk-tutor-api.vercel.app/api/tutors')` |
| 3. Vercel server receives the request | Runs the `api/tutors.js` code |
| 4. Server asks Airtable | Sends the secret token, gets approved tutors |
| 5. Server sends data back | Returns JSON to the browser |
| 6. Browser draws the cards | Same beautiful layout, but with real data |

**Why this is safe:** Your Airtable token lives on Vercel's server, not in the website code. No one can steal it.

---

## What to Do When You Approve a New Tutor

**Nothing.** Just change their `Status` to `Approved` in Airtable. The next time someone visits your website, they will see the new tutor automatically. The API fetches live data on every page load.

---

## Next Level: Faster Loading (Optional)

If you want the cards to appear instantly instead of loading from Airtable each time, you can tell Vercel to cache the results for 5 minutes. But for now, live data on every load is perfect for a startup.

---

## Need Help?

**Stuck on any step?** Tell me:
1. Which step number you are on
2. What you see on the screen (or the exact error message)
3. The URL of your Vercel deployment (if you got that far)

I will tell you exactly what to fix.
