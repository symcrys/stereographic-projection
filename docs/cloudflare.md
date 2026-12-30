# Delivery via Cloudflare

The app is delivered as static files by a Cloudflare worker. The newest state of `main` that has passed CI goes to the
test address; GitHub builds and uploads, and the repository is **not** connected in Cloudflare (Workers Builds stays off).
There is no live site yet: the upload on a release tag is still to come
([issue #2](https://github.com/symcrys/stereographic-projection/issues/2)).

## Test address

`https://test.symcrys.org/stereographic-projection/`: job `test-site` in `.github/workflows/ci.yml` uploads `dist/`
with Wrangler into the worker `stereographic-projection-test` (settings in `wrangler.jsonc`, the version of Wrangler in
`tools/wrangler/`).

The host name `test.symcrys.org` and its DNS record belong to the worker of the plane groups app. This app is added by
the route `test.symcrys.org/stereographic-projection*`, which takes precedence over that worker
([Cloudflare, routes](https://developers.cloudflare.com/workers/configuration/routing/routes/)). The build does not
know the path: `assets.base_path` puts it there, `public/_redirects` leads the folder address to `index.html`, and
`public/_redirects` and `public/_headers` name the paths as visitors see them.

### Set up once

Needed beforehand: the test address of the plane groups app is set up, which brings the DNS record.

1. Protect `main` first: download
   [`rulesets/app.json`](https://github.com/symcrys/.github/blob/main/rulesets/app.json) of the organisation, then
   [rulesets](https://github.com/symcrys/stereographic-projection/settings/rules), **New ruleset**, **Import a ruleset**.
   A change of the workflow that reads the key then has to go through a pull request and pass the checks. It does not
   keep the key from people with write access, who can merge their own pull request.
2. Create the worker: [Cloudflare, Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages),
   **Create application**, **Start with Hello World!**, **Get started**, name `stereographic-projection-test`,
   **Deploy**. The first upload switches the `workers.dev` address of the example off and replaces the example.
3. Create the key: [Cloudflare, Account API tokens](https://dash.cloudflare.com/?to=/:account/settings/api-tokens),
   **Create token**, **Start from scratch**, with two policies: scope **Specified Workers**, the worker
   `stereographic-projection-test`, role **Editor**; and scope **Specified Domains**, `symcrys.org`, permission
   **Workers Routes** with write access. With it the job can change this worker and the routes of this domain, nothing
   else. Copy the key shown; it appears only once.
4. [GitHub, environments of the repository](https://github.com/symcrys/stereographic-projection/settings/environments):
   open the environment `test` or create it with **New environment**. Under **Deployment branches and tags** choose
   **Selected branches and tags**, then **Add deployment branch or tag rule**, as type **Branch**, `main`,
   **Add rule**.
5. In the same environment create under **Environment secrets**:
   - `CLOUDFLARE_API_TOKEN`: the key from step 3
   - `CLOUDFLARE_ACCOUNT_ID`: the account ID
     ([how to find it](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/))

The next run of CI on `main` uploads the app. If `main` already holds the state to upload: under **Actions** open the
last run of **CI** on `main`, **Re-run all jobs**. Without the key the checks still run; the upload job only reports a
warning.

## Notes

- The `workers.dev` address is switched off.
- Anyone who knows the address can open the app. Search engines are asked through `X-Robots-Tag` not to index it.
- Cloudflare otherwise inserts its Web Analytics script into pages under your own domain. The header
  `Cache-Control: … no-transform` (`public/_headers`) prevents this. It also stops compression, so the built files
  under `assets/`, which hold no page, are served without it.
- A browser that still runs the service worker of the plane groups app from the time that app lived at the root of the
  test address may land on `/plane-groups/stereographic-projection/` once: type the address of this app again.
- On the iPad open it in Safari, **Share**, **Add to Home Screen**. Checking offline: open once with a network, then in
  airplane mode.

Sources (Cloudflare): [GitHub Actions](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/),
[permissions per worker and for domains](https://developers.cloudflare.com/workers/authorization/workers/),
[serving under a path](https://developers.cloudflare.com/workers/static-assets/routing/advanced/serving-a-subdirectory/).
