# gdex-python-gdexms
GDEX Python web application for GDEX specialists, deployed on CIRRUS

Repository: https://github.com/NCAR/gdex-python-gdexms

## Deployment on CIRRUS

- `Dockerfile` builds the image (gunicorn on port 8080, `/healthz` for probes).
- `helm/gdexms` is the Helm chart (based on the CIRRUS `external-secret-helm` example):
  Deployment, Service, Ingress and an ExternalSecret that maps OpenBao values to env vars
  (`FLASK_SECRET_KEY`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `PGDB01_DSSDBPASS`, `GRAFANA_TOKEN`).
- `.github/workflows/build-push-image.yml` builds and pushes `hub.k8s.ucar.edu/gdex/gdexms:<version>`
  when a GitHub release `v<version>` is published. To release: bump the version in
  `pyproject.toml` and `src/gdex_python_gdexms/__init__.py`, PR and merge to `main`, create
  release `v<version>` on `main`. The workflow then opens a "Deploy gdexms <version>" PR that
  sets the image tag in `helm/gdexms/values.yaml`; merging it deploys (Argo CD). A pushed
  version is never overwritten, and `/healthz` reports the running version.
- After changing a secret in OpenBao, bump `webapp.secretsVersion` in `values.yaml` (PR, merge)
  to re-read the secrets and restart the pods. To renew the Entra client secret: GDEXMS app →
  Certificates & secrets → New client secret; put its Value in `oidc_client_secret`; bump
  `secretsVersion`; test a sign-in; delete the old secret in Entra.
  To renew the Grafana token (`grafana_token`, read-only access to the gdexms logs in Loki):
  https://grafana.k8s.ucar.edu/org/serviceaccounts → the gdexms service account → Add service
  account token; put it in `grafana_token`; bump `secretsVersion`; delete the old token. GDEX
  staff can do this themselves; a new service account needs a CIRRUS admin.
- `.github/dependabot.yml` opens monthly PRs for the pinned GitHub Actions and the base image.
- SecretStore `rda-ro`; app secrets in OpenBao `kv/gdex/gdexms`, database password in `kv/gdex/pgdb01`.
  FQDN `gdexms.k8s.ucar.edu` (a `gdex.ucar.edu` CNAME may follow).

## Sign-in

Staff sign in with their own UCAR account through Entra ID (`src/gdex_python_gdexms/auth.py`).
Access needs a current `dssdb.dssgrp` record (`stat_flag = 'C'`) and, if `OIDC_ALLOWED_GROUP`
is set, membership in that Entra group or app role. Sign-in is on when `OIDC_CLIENT_ID` is set.

For local development without sign-in, leave `OIDC_CLIENT_ID` unset and run:

    GDEXMS_DEV_USER=<logname> flask --app gdex_python_gdexms.app:create_app run --port 5050

## Pages

- `/`: GDEX Staff Dashboard (`dashboard.py`). Read-only: the signed-in specialist's data
  requests with the status text of the old `ckrqst.php` (percent built, pending/building host),
  flags for requests that need a look (Error requested over 30 days ago, Online without a purge
  date), their dscheck jobs, and links to the staff tools. `/?who=all` shows every specialist.
  Status changes stay in the editor's Requests page.
- `/config-editor/`: the configuration editor (menu + table pages `/config-editor/<page>.php`).
  Editor URLs from before the move (`/<page>.php`, `/js|css|images/...`) and `/gdexms/...`
  answer 308 to the same path under `/config-editor`, so bookmarks and open pages keep working.
- `/logs`: the Logs page below (linked from the dashboard and the editor menu).

## Logs page

`/logs` (TOOLS → gdexms Logs in the menu) searches gdexms's own stdout/stderr in CIRRUS Loki
(kept 45 days) through the Grafana data source proxy, using `GRAFANA_TOKEN`; staff need no
Grafana account. Filters: time range (up to 30 days), Everything / Record changes (the
`gdexms <login>: <sql> [values] (n row(s))` lines) / Errors (stderr, minus gunicorn `[INFO]`) /
Web requests, changed by a login, and exact text (a table, record or dataset id). The stream
selector is fixed (`LOKI_SELECTOR`, default `{namespace="rda", container="gdexms"}`); user text
only goes into LogQL as an escaped string. See `src/gdex_python_gdexms/logs.py` for settings.

## Sharing the sign-in with other apps on this host

Apps on `gdexms.k8s.ucar.edu` under their own path (e.g. `/tools/metadata`, `/metrics`) can
use the gdexms sign-in instead of their own, through a Traefik ForwardAuth middleware:

1. `forwardAuth.enabled: true` in `helm/gdexms/values.yaml` creates the Middleware
   `gdexms-auth` in `rda` (on since 1.0.9; CIRRUS confirmed: Traefik v3, `traefik.io/v1alpha1`).
   `forwardAuth.testPath` (`/tools/whoami`) routes gdexms's own diagnostic page through it:
   signed in, it shows the `X-Gdexms-User` Traefik passed; signed out, it sends you to sign in.
2. The app's Ingress (same host, its own path) adds the annotation
   `traefik.ingress.kubernetes.io/router.middlewares: rda-gdexms-auth@kubernetescrd`.
3. Traefik then calls gdexms `GET /auth/check` with each request's headers. A signed-in GDEX
   specialist gets through with `X-Gdexms-User: <logname>` (Traefik replaces any such header
   the browser sends); a page load from anyone else goes to sign in and back; other requests
   get a 401.
4. The app runs under its path prefix (Django `FORCE_SCRIPT_NAME`, Flask `SCRIPT_NAME`), takes
   the user from `X-Gdexms-User` (Django: a `RemoteUserMiddleware` subclass with
   `header = 'HTTP_X_GDEXMS_USER'`), and must be reachable only through the ingress, so
   nobody can skip the check and set the header themselves.
5. Trust: an app on this host also receives the browser's gdexms session cookie, so it
   could act as the signed-in user in gdexms. Only host apps that GDEX maintains here.
