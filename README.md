# Smart Tracking Landing Page

A simple GitHub Pages landing page + Cloudflare Worker backend.

## What it tracks
- `page_view` when the landing page loads.
- `subscribe_click` when the Telegram button is clicked.
- UTM source / medium / campaign / content and referrer.
- Optional Telegram bot notifications.
- Optional Meta Pixel browser `PageView` and `Subscribe`.
- Optional Meta Conversions API `Subscribe` event.

**Important:** A click on the Telegram button does not prove that someone joined your channel. This starter tracks the click only. Actual membership verification needs a Telegram bot that can receive relevant channel membership updates and be an admin of the channel.

## 1. Edit the public website config
Open `config.js` and replace:
- `channelUrl`
- `workerUrl` after deploying the Worker
- `metaPixelId`

Do not put Telegram Bot Token or Meta Access Token in `config.js`, HTML, or GitHub repository.

## 2. Deploy the Cloudflare Worker
1. Sign in to Cloudflare.
2. Open **Workers & Pages** → **Create** → **Worker**.
3. Paste the contents of `cloudflare-worker/worker.js` and deploy.
4. Open Worker **Settings** → **Variables and Secrets** and add these as encrypted secrets:
   - `TELEGRAM_BOT_TOKEN` = token from BotFather
   - `TELEGRAM_CHAT_ID` = your private chat ID or group ID where alerts should arrive
   - `META_PIXEL_ID` = your Meta Pixel ID
   - `META_ACCESS_TOKEN` = Meta Conversions API access token
5. Optional variable:
   - `ALLOWED_ORIGIN` = exact website origin, e.g. `https://YOUR-USERNAME.github.io`
   - `META_API_VERSION` = a currently supported Graph API version, if you want to override the default in worker.js.
6. Copy the Worker URL, for example `https://your-worker.your-subdomain.workers.dev`.

If you do not want Telegram or Meta, leave the corresponding secrets unset.

## 3. Configure GitHub Pages
1. Put `index.html`, `style.css`, `script.js`, and `config.js` in the repository root.
2. Edit `config.js` with the channel URL, Worker URL, and Pixel ID.
3. Push the files to GitHub.
4. In repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.

## 4. Test
- Open the deployed page.
- Check that the Worker root URL returns `{"ok":true,"service":"smart-tracking-worker"}`.
- Load the landing page: you should receive a `page_view` Telegram alert if configured.
- Click the Telegram button: you should receive a `subscribe_click` alert and Meta Subscribe event if configured.
- Add UTM tags to test campaign attribution, e.g. `?utm_source=facebook&utm_medium=cpc&utm_campaign=test1`.

## Optional daily counters with Cloudflare KV
The Worker supports a KV binding named `TRACKING_KV`.
1. Create a KV namespace in Cloudflare.
2. Add a Worker binding with variable name `TRACKING_KV`.
3. The Worker stores daily event counts for 90 days under keys like `count:2027-01-01:page_view`.

## Privacy and security notes
- Do not collect sensitive personal information.
- Provide a privacy notice and obtain any consent required by the laws and platform policies that apply to your audience.
- This starter uses a random first-party browser ID in localStorage; it does not fingerprint devices.
- Restrict `ALLOWED_ORIGIN` to your actual site origin once deployed.
- Never publish bot tokens or Meta access tokens in a public repository.
- Telegram alerts can be noisy on high-traffic pages. Consider disabling page-view alerts or adding rate limits before running large campaigns.
