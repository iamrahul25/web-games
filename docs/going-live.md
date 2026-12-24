# Going live

A push to `main` puts both parts live: Vercel builds the site, and Coolify builds the backend.

## Before a push

```
npm run check
```

It runs everything side by side: types, lint, the backend's tests and every game's check. The long simulations run in a
short version; `npm run check -- --full` plays them at full length. `npm run check -- ludo wiring` runs only those two.

## What stops a bad push

| Part | What happens |
|---|---|
| **GitHub** | [check.yml](../.github/workflows/check.yml) runs the same checks and a build after every push, and at full length on Sundays. A red cross on the commit means something failed |
| **Site** | `npm run build` starts with the wiring, category, site map and save checks (`prebuild`) and checks the types. When one fails, Vercel keeps the version that is live |
| **Backend** | Coolify deploys at once, **without waiting**, until the two settings below are made |

## Settings to make once

These need your sign-in, so they are not in the code.

**1. The backend waits for the checks**

1. In Coolify, open **Keys & Tokens → API tokens** and make a token with only the **deploy** permission.
2. Open the app `oolo-api`, then **Webhooks**, and copy the **Deploy Webhook** address.
3. On GitHub, open the repository's **Settings → Secrets and variables → Actions** and add both: `COOLIFY_WEBHOOK` (the
   address) and `COOLIFY_TOKEN` (the token).
4. In the app's settings in Coolify, turn **Auto Deploy** off.

After that, the workflow's last step tells Coolify to deploy, and only when all checks have passed.

The token goes over the address you copy. If that address starts with `http://`, give Coolify a domain with `https://` first.

**2. The site waits for the checks**

In Vercel, open the project's **Settings → Deployment Checks**, choose **Add Checks**, then GitHub, and pick `checks` and
`build`. Vercel still builds at once but moves oolo.live to the new version only when they pass
([Vercel's guide](https://vercel.com/docs/deployment-checks)).

**3. Rate limits that cannot be avoided**

1. Make a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.
2. Add it in Vercel as `PROXY_SECRET` (Production) and deploy the site again.
3. Then add the same value in Coolify as `PROXY_SECRET` for `oolo-api` and deploy it.

Keep this order. If the backend has the secret first, it counts all visitors of the site as one and refuses many of them.
Until the secret is set, one address can send at most as much as 20 visitors.

## When something is wrong on the live site

- **Is it the database?** Open <https://oolo.cloud/api/health>. It answers `"ok": true`, or error 503 with
  `"database": "disconnected"`. After about 90 seconds of that, Coolify shows the backend as unhealthy and stops sending
  visitors to it. It comes back by itself when the database does.
- **Site:** in Vercel, open **Deployments**, pick the last good one and choose **Promote to Production**.
- **Backend:** in Coolify, open the app's **Deployments** and roll back to the last good one.
- Then fix it on `main` as usual.
