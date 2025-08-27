# Deploy Next.js app to Firebase Hosting (astronum.fun)

Checklist
- [x] Analyze requirements and project Firebase configuration
- [x] Inspect hosting & functions configuration
- [x] Confirm build output directory (Next.js)
- [ ] Build the app and functions locally
- [ ] Add astronum.fun as a custom domain in Firebase Hosting (DNS verification)
- [ ] Update DNS records at your registrar (TXT verification, A/CNAME/A records)
- [ ] Deploy hosting + functions to Firebase
- [ ] Verify HTTPS and site serving at https://astronum.fun

Summary
This repository is a Next.js app (see `package.json` -> `next` and scripts). `firebase.json` is configured with `"source": "."` and `frameworksBackend`, which means Firebase will use its Frameworks integration (Next) when you deploy hosting. The functions are in `functions/` and are TypeScript (see `functions/package.json`).

Below are exact commands and step-by-step instructions you can run locally and actions to perform in the Firebase Console and at your DNS registrar.

Prerequisites
- You control the domain astronum.fun and can edit DNS records.
- Node.js (recommended LTS) and npm/yarn installed.
- Firebase CLI installed and logged in.
- You know the Firebase project ID you'll use (replace PROJECT_ID in commands).

Local CLI commands

1) Install / confirm Firebase CLI and login
- Install (if needed):
  - `npm install -g firebase-tools`
- Login:
  - `firebase login`
- Confirm CLI version:
  - `firebase --version`

2) Select your Firebase project
- List projects:
  - `firebase projects:list`
- Choose/set the active project:
  - `firebase use --add PROJECT_ID`
  - Or: `firebase use PROJECT_ID`

3) Install dependencies
From repository root:
- `npm ci`

4) Build the Next.js app
- `npm run build`
This runs `next build`. Frameworks integration will use the Next output when deploying.

5) Build Functions (TypeScript)
If you want to deploy functions (recommended if your app uses server-side behavior in functions):
- `cd functions`
- `npm ci`
- `npm run build`  # runs tsc per functions/package.json
- `cd ..`

6) (Optional) Run locally before deploy
- Start dev server:
  - `npm run dev`  # runs Next dev on port 9003 per package.json
- Start functions emulator:
  - `cd functions && npm run serve`  # builds and runs functions emulator

Firebase Console: add custom domain (recommended)
1. Open Firebase Console: https://console.firebase.google.com
2. Select your project.
3. Go to Hosting > Add custom domain.
4. Add `astronum.fun` (and separately add `www.astronum.fun` if you want the www subdomain).
5. Firebase will show a TXT record you must add to your DNS for domain verification. Copy the full TXT name + value exactly as shown.
   - Example (DO NOT copy unless it matches what Firebase shows):
     - Type: TXT
     - Host/Name: @ (or the name shown by Firebase)
     - Value: firebase=XXXXXXXXXXXX
6. After adding the TXT record in your registrar, wait until Firebase detects it (or use the console "Verify" button once DNS propagates).
7. Once verified, Firebase will provide the A records (for the apex) and/or a CNAME (for `www`) that you must add so traffic routes to Firebase Hosting.
8. Add the A/CNAME records at your DNS provider exactly as Firebase instructs.

DNS commands to check propagation
- Check TXT record:
  - `dig +short TXT astronum.fun`
  - or `nslookup -type=TXT astronum.fun`
- Check A records:
  - `dig +short A astronum.fun`
- Example HTTPS check:
  - `curl -I https://astronum.fun`

Deploying with Firebase CLI
After build and after DNS verification (DNS record addition is done in your registrar; domain verification step requires the TXT record first):

1) Deploy hosting and functions
- `firebase deploy --only hosting,functions --project PROJECT_ID`

2) If you only want to push hosting:
- `firebase deploy --only hosting --project PROJECT_ID`

Notes about frameworks integration
- Because `firebase.json` uses `"source": "."` and has a `frameworksBackend` entry, Firebase will attempt to detect Next.js output in the repository during deploy. Make sure `npm run build` completes successfully before `firebase deploy`.
- If Firebase complains it cannot detect a Next build, ensure `.next` was produced and that `next` is at a supported version that Firebase Frameworks supports. (This repo uses Next 15 per package.json — verify compatibility with the Firebase Frameworks integration if you run into issues.)

Common issues & troubleshooting
- "Domain already in use": The domain may already be connected to another Firebase project. Check other projects you control or ask the current owner to remove it.
- DNS propagation delays: TXT verification can take from a few minutes to 24 hours. Use the `dig` command to monitor when the TXT appears.
- SSL provisioning: Once DNS is correct and Firebase verifies the domain, Firebase will provision an SSL certificate automatically. This may take a few minutes.
- If your app depends on server-side rendering or middleware that uses Cloud Functions, ensure functions were built and deployed together with hosting.

Optional: Script to build & deploy (I will not run it)
Create a script file locally (example `scripts/deploy-firebase.sh`) with contents:
```bash
#!/usr/bin/env bash
set -e
PROJECT_ID="YOUR_FIREBASE_PROJECT_ID"

# Build frontend
npm ci
npm run build

# Build functions
cd functions
npm ci
npm run build
cd ..

# Deploy hosting & functions
firebase deploy --only hosting,functions --project "$PROJECT_ID"
```
Make executable: `chmod +x scripts/deploy-firebase.sh`
Run: `./scripts/deploy-firebase.sh`

If you want me to:
- Generate specific commands for your PROJECT_ID, paste your project ID and I will tailor the commands.
- Verify the DNS records Firebase gives you: paste the TXT and A/CNAME values shown by Firebase and I will confirm exact registrar entries and provide dig/nslookup commands to verify.
