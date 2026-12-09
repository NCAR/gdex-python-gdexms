# test_gdexms.py

def test_import():
   import gdex_python_gdexms
   assert gdex_python_gdexms.__version__


def test_healthz():
   from gdex_python_gdexms.app import create_app
   client = create_app({"TESTING": True}).test_client()
   resp = client.get("/healthz")
   assert resp.status_code == 200
   assert resp.get_json()["status"] == "ok"
   import socket
   from gdex_python_gdexms import __version__
   assert resp.get_json()["pod"] == socket.gethostname() and resp.get_json()["version"] == __version__


def test_menu_shows_version():
   from gdex_python_gdexms import __version__
   from gdex_python_gdexms.app import create_app
   client = create_app({"TESTING": True, "SECRET_KEY": "t", "DEV_USER": "zji", "OIDC_CLIENT_ID": None}).test_client()
   assert ("gdexms " + __version__).encode() in client.get("/").data


def test_security_headers():
   from gdex_python_gdexms.app import create_app
   client = create_app({"TESTING": True}).test_client()
   resp = client.get("/healthz")
   assert resp.headers["X-Frame-Options"] == "SAMEORIGIN"
   assert resp.headers["X-Content-Type-Options"] == "nosniff"
   assert resp.headers["Referrer-Policy"] == "same-origin"
   assert "Strict-Transport-Security" not in resp.headers          # plain http (local dev)
   resp = client.get("/healthz", headers={"X-Forwarded-Proto": "https"})   # behind the ingress
   assert resp.headers["Strict-Transport-Security"] == "max-age=31536000"


def test_access_log_skips_successful_health_checks():
   import logging
   from gdex_python_gdexms.gunicorn_conf import SkipHealthChecks
   f = SkipHealthChecks()

   def line(req, status):
      msg = '10.0.0.1 - - [30/Nov/2026:17:04:24 -0600] "{}" {} 33 "-" "kube-probe/1.31"'.format(req, status)
      return logging.LogRecord('gunicorn.access', logging.INFO, '', 0, msg, None, None)
   assert not f.filter(line('GET /healthz HTTP/1.1', 200))
   assert f.filter(line('GET /healthz HTTP/1.1', 500))            # a failing check is still logged
   assert f.filter(line('GET /dsarch_webfile.php HTTP/1.1', 200))
   assert not f.filter(line('GET /auth/check HTTP/1.1', 200))
   assert f.filter(line('GET /auth/check HTTP/1.1', 302))          # a sign-out is still logged


def test_access_log_masks_sign_in_code():
   import logging
   from gdex_python_gdexms.gunicorn_conf import MaskSignInCode
   f = MaskSignInCode()
   fmt = '%(h)s - - [%(t)s] "%(r)s" %(s)s %(b)s "%(f)s" "%(a)s" q=%(q)s'

   def line(r, q):
      atoms = {'h': '10.0.13.155', 't': '09/Dec/2026:16:42:10 +0000', 'r': r, 's': '302', 'b': '329',
               'f': '-', 'a': 'Mozilla/5.0', 'q': q}
      return logging.LogRecord('gunicorn.access', logging.INFO, '', 0, fmt, (atoms,), None)
   rec = line('GET /auth/callback?code=1.ARcAsecret&state=xyz&session_state=abc HTTP/1.1',
              'code=1.ARcAsecret&state=xyz&session_state=abc')
   assert f.filter(rec)
   msg = rec.getMessage()
   assert 'secret' not in msg and 'xyz' not in msg and '"GET /auth/callback?<masked> HTTP/1.1" 302' in msg
   assert msg.endswith('q=<masked>')
   rec = line('GET /logs?range=1h HTTP/1.1', 'range=1h')           # other requests untouched
   f.filter(rec)
   assert '"GET /logs?range=1h HTTP/1.1"' in rec.getMessage()
   # the request after a failed sign-in carries the callback URL as its Referer
   rec = line('GET /login HTTP/1.1', '')
   rec.args['f'] = 'https://gdexms.k8s.ucar.edu/auth/callback?code=1.ARcAsecret&state=xyz'
   f.filter(rec)
   msg = rec.getMessage()
   assert 'secret' not in msg and '"https://gdexms.k8s.ucar.edu/auth/callback?<masked>"' in msg
   assert '"GET /login HTTP/1.1"' in msg and msg.endswith('q=')
   # a plain-string record (not gunicorn's atoms) is masked too
   rec = logging.LogRecord('x', logging.INFO, '', 0, '"GET /auth/callback?code=abc HTTP/1.1" 302', None, None)
   f.filter(rec)
   assert rec.getMessage() == '"GET /auth/callback?<masked> HTTP/1.1" 302'
