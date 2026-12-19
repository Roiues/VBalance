# VBalance on Cloudflare Workers

This deployment runs independently of any VPS. The public calculator and SVG generator reuse the original frontend and valuation code. Statistics and administrative sessions use a SQLite-backed Durable Object; the namespace is created automatically by Wrangler's first deployment. No D1 database or VPS is required. Statistics start from zero, use UTC+8 dates, and retain 95 days. Existing VPS analytics are not imported. No raw IP is persisted.

## GitHub automatic deployment

1. In Cloudflare Dashboard > Workers & Pages > Create application > Connect GitHub, select Roiues/VBalance.
2. Use Worker name `vbalance` (must match wrangler.jsonc), production branch `cloudflare`, root directory `/`, build command `npm run build:cloudflare`, deploy command `npx wrangler deploy`. Node 22+.
3. In the Worker Settings > Variables and Secrets add a **Secret** named `ADMIN_PASSWORD` with a new strong password. Never commit the password or put it in a URL.
4. Open the Worker URL and verify `/`, `/api/health`, `/card.svg?p=100&e=2027-12-19` and `/admin`.
5. Settings > Domains & Routes > Add > Custom Domain > `770600.xyz`. Because the apex currently points to the VPS, back up its existing DNS record before replacing it; do not remove other DNS records. If a conflicting record prevents attaching it, remove only the confirmed conflicting apex record and immediately attach the domain. Check HTTPS and the SVG again before shutting down the VPS service.

GitHub pushes to the configured production branch trigger builds and deployments. The old admin git-pull and shell deploy operations are replaced by links to Cloudflare deployment history and GitHub. The public application is unchanged except that query spaces are encoded as %20 for forum compatibility.

## Local checks

```sh
npm install
npm run test:cloudflare
npx wrangler dev
```

The tests use Node 22+ SQLite to exercise the actual SQL and Worker request handlers; the Cloudflare runtime is verified by the smoke tests after actual deployment. Do not copy .env, .dev.vars, Git files, or server files into the assets directory.
