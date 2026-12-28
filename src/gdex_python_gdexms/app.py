"""Flask application factory for gdexms.

The table pages keep their rda-pg-config URLs (/<page>.php) so the unchanged
browser code (ajaxUrl, export links, bookmarks) keeps working. Static files are
served at the same relative paths the PHP pages used (js/, css/, images/).

Settings come from the environment, which on CIRRUS is filled from OpenBao by
the ExternalSecret in the Helm chart (helm/gdexms):

   FLASK_SECRET_KEY     signs the session cookie; must be the same on all replicas
   OIDC_*               Entra ID sign-in (see auth.py); sign-in is on when OIDC_CLIENT_ID is set
   PGDB01_DSSDBPASS     dssdb password, read by rda_python_common itself
   GRAFANA_TOKEN        Grafana service-account token for the Logs page (see logs.py)
   GDEXMS_DEV_USER      local development only, and only while OIDC_CLIENT_ID is unset:
                        act as this UCAR login without signing in
"""

import os
import secrets
import socket
import time
from pathlib import Path

from flask import Flask, Response, abort, jsonify, redirect, render_template, request, send_from_directory, session
from werkzeug.middleware.proxy_fix import ProxyFix

from . import __version__
from .auth import init_auth, oidc_settings
from .editor.db import EditorDBError, get_db
from .editor.engine import EditorError, decode_request
from .editor.export import EXPORT_TYPES
from .dashboard import init_dashboard
from .logs import init_logs
from .pages import PAGES

STATIC = Path(__file__).parent / 'static'
EDITOR = '/config-editor'   # the configuration editor's URL prefix; the dashboard is at /

MENU = [
   ('GDEXDB', [('Specialist', 'rdadb_specialist'), ('Organization Types', 'rdadb_org_type'),
              ('GDEX NCAR User', 'rdadb_ncar_user'), ('GDEX Public User', 'rdadb_public_user')]),
   ('DSARCH', [('Dataset Information', 'dsarch_dataset'), ('Group Information', 'dsarch_group'),
               ('Saved Files', 'dsarch_savedfile'), ('Backup Files', 'dsarch_backupfile'),
               ('Web Files', 'dsarch_webfile'), ('Help Files', 'dsarch_helpfile'),
               ('DOI Version Control', 'dsarch_version'), ('TACC Files', 'dsarch_taccfile')]),
   ('DSUPDT', [('Update Control', 'dsupdt_control'), ('Local File', 'dsupdt_localfile'),
               ('Remote File', 'dsupdt_remotefile')]),
   ('DSRQST', [('Request Control', 'dsrqst_control'), ('Request Information', 'dsrqst_request'),
               ('Request Partition', 'dsrqst_partition'), ('Dataset Request Limit', 'dsrqst_dslimit'),
               ('User Request Limit', 'dsrqst_userlimit'), ('Request File', 'dsrqst_file'),
               ('Tar File', 'dsrqst_tarfile'), ('Request History', 'dsrqst_purge')]),
   ('DSCHECK', [('Available Hostnames', 'dscheck_hostname'), ('Daemon Control', 'dscheck_daemon'),
                ('Check Information', 'dscheck_check'), ('Check History', 'dscheck_history')]),
]


def create_app(test_config=None):
   """Create and configure the gdexms Flask application.

   Args:
      test_config (dict | None): Settings that override the environment, for tests.

   Returns:
      Flask: The configured application.
   """
   app = Flask(__name__)
   dev_user = os.environ.get('GDEXMS_DEV_USER')
   app.config.from_mapping(
      SECRET_KEY=os.environ.get('FLASK_SECRET_KEY') or (secrets.token_hex(32) if dev_user else None),
      DEV_USER=dev_user,
      SESSION_COOKIE_SAMESITE='Lax',
      SESSION_COOKIE_SECURE=not dev_user,
      GET_DB=get_db,
      **oidc_settings(),
   )
   if test_config:
      app.config.update(test_config)
   # behind the CIRRUS ingress: trust its X-Forwarded-Proto/Host so the sign-in
   # callback URL is https://<fqdn>/auth/callback
   app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
   current_user = init_auth(app)

   @app.context_processor
   def gdex_site():
      # copyright year in the GDEX site footer (templates/_gdex_footer.html)
      return {'gdex_year': time.strftime('%Y')}

   init_logs(app)
   init_dashboard(app, current_user)

   @app.after_request
   def security_headers(response):
      """Browser protections: only gdexms may frame its pages (the menu's iframe),
      no content-type sniffing, and https only once a browser has seen the site."""
      response.headers.setdefault('X-Frame-Options', 'SAMEORIGIN')
      response.headers.setdefault('X-Content-Type-Options', 'nosniff')
      response.headers.setdefault('Referrer-Policy', 'same-origin')
      if request.is_secure:
         response.headers.setdefault('Strict-Transport-Security', 'max-age=31536000')
      return response

   @app.get("/healthz")
   def healthz():
      """Liveness/readiness probe for Kubernetes; touches no database. 'pod' (the host
      name, which is the pod name on CIRRUS) tells which replica answered."""
      return {"status": "ok", "version": __version__, "pod": socket.gethostname()}

   @app.get(EDITOR + '/<any(js, css, images):folder>/<path:filename>', endpoint='static_files')
   def static_files(folder, filename):
      return send_from_directory(STATIC / folder, filename)

   @app.get(EDITOR)
   def editor_root():
      return redirect(EDITOR + '/')

   @app.get(EDITOR + '/')
   def index():
      menu = [(group, [(text, page, page in PAGES) for text, page in items]) for group, items in MENU]
      return render_template('index.html', menu=menu, user=current_user(), name=session.get('name'),
                             signed_in='user' in session, version=__version__)

   # editor URLs from before the move to /config-editor (bookmarks, pages left open), and
   # /gdexms, its name during development: 308 keeps the method and body, so an open
   # page's POSTs still reach the editor
   @app.route('/<page>.php', methods=['GET', 'POST'], endpoint='old_page')
   @app.route('/<any(js, css, images):folder>/<path:filename>', endpoint='old_static')
   @app.route('/gdexms', endpoint='old_gdexms_root')
   @app.route('/gdexms/', endpoint='old_gdexms', defaults={'rest': ''})
   @app.route('/gdexms/<path:rest>', methods=['GET', 'POST'], endpoint='old_gdexms')
   def old_editor_url(**kwargs):
      path = request.path
      if path == '/gdexms' or path.startswith('/gdexms/'):
         path = path[len('/gdexms'):] or '/'
      url = path if path == '/logs' else EDITOR + path
      if request.query_string:
         url += '?' + request.query_string.decode('latin-1')
      return redirect(url, code=308)

   @app.route(EDITOR + '/<page>.php', methods=['GET', 'POST'])
   def table_page(page):
      cls = PAGES.get(page)
      if not cls:
         abort(404)
      action, info = '', ''
      if request.method == 'POST':
         try:
            action, info = decode_request(request.form.get('json'))
         except ValueError:
            return Response('Invalid request', status=400, mimetype='text/plain')
      db = app.config['GET_DB']()
      db.begin_request()
      pobj = cls(db, session, specialist=current_user(), page_url=request.path,
                 cookies=request.cookies, action=action, info=info)
      try:
         if request.method == 'POST':
            pobj.init_editor()
            resp = jsonify(pobj.editor.main(action, info))
         elif 'export' in request.args:
            fmt = request.args.get('format', 'csv')   # ?export=1 alone is the PHP-era CSV
            if fmt not in EXPORT_TYPES:
               return Response('Unknown export format', status=400, mimetype='text/plain')
            pobj.init_editor()
            resp = Response(pobj.editor.export_info(fmt), mimetype=EXPORT_TYPES[fmt][0])
            resp.headers['Cache-Control'] = 'no-cache, must-revalidate'
            resp.headers['Pragma'] = 'no-cache'
            resp.headers['Content-Disposition'] = 'attachment; filename="{}.{}"'.format(pobj.editor.table_name, fmt)
         else:
            return render_template('page_shell.html', ajax_url=request.path, pre_html=pobj.pre_html(),
                                   version=__version__)
      except (EditorDBError, EditorError, ValueError) as err:
         # the PHP died with a plain-text message, which the browser shows in an alert
         return Response(str(err), mimetype='text/plain')
      for name, value in pobj.editor.set_cookies.items():
         resp.set_cookie(name, value, max_age=60 * 60 * 24 * 365 * 2, samesite='Lax',
                         secure=app.config['SESSION_COOKIE_SECURE'])
      return resp

   return app
