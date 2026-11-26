
## Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production on Vercel

The frontend runs on Vercel; the Go API, Postgres, MinIO, and Caddy remain on
the VPS. This guide uses `portal.prasannashrestha61.com.np` for the frontend.
Replace that hostname throughout if you choose a different subdomain.

### 1. Configure the backend for the frontend hostname

In the VPS's `/opt/student-job-portal/.env`, set:

```dotenv
CORS_ALLOWED_ORIGINS=https://portal.prasannashrestha61.com.np
COOKIE_DOMAIN=prasannashrestha61.com.np
```

The browser sends requests directly to the API. The cookie domain lets both
the API and the frontend receive the HTTP-only session cookies, so Next.js can
authenticate protected pages. CORS must match the frontend's HTTPS origin
exactly, without a trailing slash.

Apply the backend environment change from the VPS's deployment folder:

```bash
docker compose --env-file .env up -d --wait --wait-timeout 180 api
```

If the production Compose file has a custom filename, also pass
`-f docker-compose.production.yml`, as in the backend deployment guide.

### 2. Import the frontend repository into Vercel

Commit and push the client changes you intend to deploy to the
`prasannashrestha011/portal-ui` repository, then import that repository as a
Vercel project.

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root directory | `./` for the `portal-ui` repository; `client` if importing the whole workspace |
| Node.js version | 22.x |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | Leave the Next.js default |

The explicit install command uses the existing `package-lock.json`; this
repository also contains a pnpm lockfile. Vercel builds the Next.js app from
source using its framework integration.

Before deploying, add these variables to the project's **Production**
environment. They are also listed in [.env.production.example](.env.production.example).

```dotenv
NEXT_PUBLIC_API_URL=https://api.prasannashrestha61.com.np/api/v1
API_INTERNAL_URL=https://api.prasannashrestha61.com.np/api/v1
```

`API_INTERNAL_URL` is the server-side API address. On Vercel it must use the
public HTTPS endpoint; `http://api:8080` only works inside the VPS's Docker
network. The client needs no database, SMTP, MinIO, or JWT secrets.

`NEXT_PUBLIC_API_URL` is embedded in browser JavaScript during the build.
Changing it requires a new deployment. Adding variables in Vercel does not
automatically import this example file or change an existing deployment.

### 3. Connect the frontend subdomain

In the Vercel project, open **Settings → Domains** and add
`portal.prasannashrestha61.com.np` to the production environment.

At your DNS provider, create the **CNAME** record shown by Vercel:

| Type | Name | Target |
| --- | --- | --- |
| CNAME | `portal` | Use the exact target displayed by Vercel |

Each project can have a different CNAME target. Keep the existing `api` and
`files` records pointing to the VPS. Wait until Vercel reports the domain is
configured and HTTPS is ready.

Use the custom frontend hostname to test login. A `*.vercel.app` deployment
cannot receive cookies scoped to `prasannashrestha61.com.np`, and its origin
is not allowed by the backend CORS configuration above. Authenticated preview
deployments need their own same-domain hostname and backend configuration.

### 4. Verify the deployment

```bash
npm test
npm run lint
```

For a local production build, set the public API URL explicitly:

```bash
NEXT_PUBLIC_API_URL=https://api.prasannashrestha61.com.np/api/v1 \
API_INTERNAL_URL=https://api.prasannashrestha61.com.np/api/v1 \
npm run build
```

After deploying, check the API's `/ready` endpoint, then open the frontend
custom domain and test sign-in, a protected dashboard, CV upload/download,
and sign-out. Signing in again after changing `COOKIE_DOMAIN` ensures the
browser has cookies for the updated domain.

References: [Vercel environment variables](https://vercel.com/docs/environment-variables)
and [custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain).
