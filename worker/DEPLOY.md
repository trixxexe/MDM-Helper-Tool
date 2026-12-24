# Deploy the Zero-Setup AI Scan Proxy (Cloudflare Workers Free Tier)

Once deployed, teachers using **📸 Scan Register** on mobile or PC will **never** have to paste an API key.
Photos are forwarded in memory to Gemini 2.5 Flash and discarded immediately. Requests are locked to `https://trixxexe.github.io` (plus `localhost` for testing) so copycat sites cannot abuse your quota.

---

## Option A: Fastest Setup (No CLI, Browser Only — ~2 Minutes)

1. Get a free Gemini API key at <https://aistudio.google.com/apikey>.
2. Sign in to <https://dash.cloudflare.com/> → **Workers & Pages** → **Create** → **Create Worker**.
3. Name it `mdm-helper-scan-proxy` and click **Deploy**.
4. Click **Edit code**, paste the entire contents of [`worker.js`](worker.js), and click **Deploy**.
5. Go to the Worker's **Settings** → **Variables and Secrets** → **+ Add**:
   - **Type:** Secret
   - **Name:** `GEMINI_API_KEY`
   - **Value:** *(paste your Gemini key)* → **Save & Deploy**.
6. Copy your Worker URL (e.g. `https://mdm-helper-scan-proxy.<your-name>.workers.dev`).
   - Open it in your browser — you should see `{"ok":true,"service":"mdm-helper-scan-proxy","configured":true}`.

---

## Option B: Deploy via CLI (Wrangler)

```bash
cd D:\github\MDM-Helper-Tool\worker
npx wrangler login
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

---

## Connect It to MDM Helper Tool

1. Test first without committing: open **📸 Scan** → **⚙️ AI Setup** → paste your Worker URL into **Proxy URL** → **Save Setup** and test scanning a photo.
2. To enable zero-setup scanning for **all teachers worldwide**, set `DEFAULT_PROXY_URL` at the top of [`../form-assist.js`](../form-assist.js):

```js
const DEFAULT_PROXY_URL = 'https://mdm-helper-scan-proxy.<your-name>.workers.dev';
```

Then commit & push to GitHub!
