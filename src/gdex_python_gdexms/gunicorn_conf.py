"""gunicorn settings for the gdexms container (Dockerfile: gunicorn -c python:gdex_python_gdexms.gunicorn_conf).

Kubernetes checks /healthz every 10-20 seconds on every pod; logging each check would add
thousands of access-log lines a day. Successful health checks are left out of the access
log; a failed one (any status other than 200) is still logged. The same goes for
/auth/check, which Traefik calls once per request to every app that shares the gdexms
sign-in (those apps log the requests themselves).

The query string of /auth/callback (Entra ID's one-time sign-in code, state and session
state) is masked in the access log: a code is single-use, but it doesn't belong in logs.
"""

import logging
import re

bind = '0.0.0.0:8080'
# Sync workers: rda_python_common keeps one DB connection per process and is not thread-safe.
workers = 2
accesslog = '-'


class SkipHealthChecks(logging.Filter):
   """Drop access-log lines of successful GET /healthz and /auth/check requests."""

   def filter(self, record):
      msg = record.getMessage()
      return not (('"GET /healthz ' in msg or '"GET /auth/check ' in msg) and '" 200 ' in msg)


CALLBACK_RE = re.compile(r'(/auth/callback\?)[^\s"]*')


class MaskSignInCode(logging.Filter):
   """Replace the /auth/callback query string with <masked> in access-log lines."""

   def filter(self, record):
      args = record.args
      if isinstance(args, dict):
         # gunicorn logs access_log_format % atoms: 'r' is the request line, 'q' its query,
         # 'f' the Referer; a callback URL can be in any of them (e.g. the Referer of the
         # request after a failed sign-in's 403 page), so mask it wherever it shows up
         if '/auth/callback?' in str(args.get('r', '')) and 'q' in args:
            args['q'] = '<masked>'
         for key, value in list(args.items()):
            if isinstance(value, str) and '/auth/callback?' in value:
               args[key] = CALLBACK_RE.sub(r'\1<masked>', value)
      else:
         msg = record.getMessage()
         if '/auth/callback?' in msg:
            record.msg, record.args = CALLBACK_RE.sub(r'\1<masked>', msg), None
      return True


def post_worker_init(worker):
   """Install the filters in each worker, where requests are logged."""
   access = logging.getLogger('gunicorn.access')
   access.addFilter(SkipHealthChecks())
   access.addFilter(MaskSignInCode())
