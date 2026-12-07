"""gunicorn settings for the gdexms container (Dockerfile: gunicorn -c python:gdex_python_gdexms.gunicorn_conf).

Kubernetes checks /healthz every 10-20 seconds on every pod; logging each check would add
thousands of access-log lines a day. Successful health checks are left out of the access
log; a failed one (any status other than 200) is still logged. The same goes for
/auth/check, which Traefik calls once per request to every app that shares the gdexms
sign-in (those apps log the requests themselves).
"""

import logging

bind = '0.0.0.0:8080'
# Sync workers: rda_python_common keeps one DB connection per process and is not thread-safe.
workers = 2
accesslog = '-'


class SkipHealthChecks(logging.Filter):
   """Drop access-log lines of successful GET /healthz and /auth/check requests."""

   def filter(self, record):
      msg = record.getMessage()
      return not (('"GET /healthz ' in msg or '"GET /auth/check ' in msg) and '" 200 ' in msg)


def post_worker_init(worker):
   """Install the filter in each worker, where requests are logged."""
   logging.getLogger('gunicorn.access').addFilter(SkipHealthChecks())
