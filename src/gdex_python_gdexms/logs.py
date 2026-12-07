"""The Logs page: search gdexms's own logs in CIRRUS Loki.

gdexms writes everything to stdout/stderr (GDEXMS_LOGPATH='-'), which CIRRUS ships to
Loki (kept 45 days). This page queries Loki server-side through the Grafana data
source proxy with a Grafana service-account token, so staff need no Grafana account:

   GET {GRAFANA_URL}/api/datasources/proxy/uid/{LOKI_DATASOURCE}/loki/api/v1/query_range

The stream selector is fixed (gdexms's own container); the form only adds line
filters, and user text goes into LogQL as an escaped string, never as raw LogQL.

Settings (environment; GRAFANA_TOKEN comes from OpenBao kv/gdex/gdexms grafana_token):

   GRAFANA_TOKEN      Grafana service-account token (Viewer); the page says logs are
                      not configured when unset
   GRAFANA_URL        default https://grafana.k8s.ucar.edu
   LOKI_DATASOURCE    Grafana data source uid, default loki-rda
   LOKI_SELECTOR      default {namespace="rda", container="gdexms"}
"""

import os
import re
import time
from datetime import datetime
from zoneinfo import ZoneInfo

from flask import render_template, request

from . import __version__
from .auth import LOGNAME_RE

TZ = ZoneInfo('America/Denver')
QUERY_PATH = '/api/datasources/proxy/uid/{}/loki/api/v1/query_range'
TIMEOUT = 20                  # seconds; gunicorn kills a request after 30

# (value, label, seconds)
RANGES = [('1h', 'Last hour', 3600), ('6h', 'Last 6 hours', 6 * 3600), ('24h', 'Last 24 hours', 86400),
          ('7d', 'Last 7 days', 7 * 86400), ('30d', 'Last 30 days', 30 * 86400)]
LIMITS = [100, 500, 1000, 5000]

# a change line, from EditorDB.log_change: "gdexms <logname>: <sql> [values] (n row(s))"
CHANGE_RE = r'^gdexms [a-z0-9_-]+: '
# (value, label, LogQL line filters)
KINDS = [
   ('all', 'Everything', ''),
   ('changes', 'Record changes', '|~ `' + CHANGE_RE + '`'),
   # stderr: a PgLOG error is several lines (the ERROR header, the SQL, the database
   # message), and a word match would catch only some of them. gunicorn also logs its
   # routine starts and stops there as [INFO]; its [WARNING]/[ERROR]/[CRITICAL] lines stay.
   ('errors', 'Errors (stderr)', '| stream=`stderr` !~ `^\\[[0-9 :+-]+\\] \\[\\d+\\] \\[INFO\\] `'),
   ('requests', 'Web requests', '|~ `^\\S+ - \\S+ \\[`'),      # gunicorn access log
]


class LogsError(Exception):
   """Loki could not be queried; the message is shown on the page."""


def logql_string(text):
   """text as a double-quoted LogQL string literal."""
   return '"' + text.replace('\\', '\\\\').replace('"', '\\"') + '"'


def build_query(selector, kind='all', person='', text=''):
   """The LogQL query for the form values.

   Args:
      selector (str): Fixed stream selector, e.g. {namespace="rda", container="gdexms"}.
      kind (str): One of the KINDS values.
      person (str): A UCAR login; keeps only change lines made by that person.
      text (str): Keeps only lines containing this text (case sensitive).

   Raises:
      ValueError: For an unknown kind, a malformed login or text with line breaks.
   """
   filters = dict((k, f) for k, _, f in KINDS)
   if kind not in filters:
      raise ValueError('Unknown kind of log line: {!r}'.format(kind))
   parts = [selector, filters[kind]]
   if person:
      if not LOGNAME_RE.match(person):
         raise ValueError('{!r} is not a UCAR login.'.format(person))
      # anchored: record values in another person's change line may contain "gdexms <login>: "
      parts.append('|~ `^gdexms {}: `'.format(person))     # safe: LOGNAME_RE allows no regex syntax
   if text:
      if '\n' in text or '\r' in text:
         raise ValueError('Search text must be on one line.')
      parts.append('|= ' + logql_string(text))
   return ' '.join(p for p in parts if p)


def loki_fetch(url, token, params):
   """GET the Loki query_range answer through Grafana; returns the decoded JSON."""
   import requests
   try:
      resp = requests.get(url, params=params, timeout=TIMEOUT,
                          headers={'Authorization': 'Bearer ' + token, 'Accept': 'application/json'})
   except requests.RequestException as err:
      raise LogsError('Could not reach Grafana: {}'.format(err.__class__.__name__))
   if resp.status_code in (401, 403):
      raise LogsError('Grafana refused the gdexms token (HTTP {}). It may have expired; '
                      'see "To renew the Grafana token" in the gdexms README.'.format(resp.status_code))
   if resp.status_code != 200:
      raise LogsError('Loki answered HTTP {}: {}'.format(resp.status_code, resp.text.strip()[:300]))
   try:
      return resp.json()
   except ValueError:
      raise LogsError('Loki sent an answer that is not JSON.')


def parse_streams(answer, limit):
   """Flatten a query_range answer into rows, newest first.

   Returns:
      list[dict]: time (America/Denver, to the millisecond), pod, stream and line.
   """
   if answer.get('status') != 'success':
      raise LogsError('Loki query failed: {}'.format(answer.get('error') or answer.get('message') or answer))
   rows = []
   for res in answer.get('data', {}).get('result', []):
      labels = res.get('stream', {})
      for ts, line in res.get('values', []):
         ns = int(ts)
         rows.append({'ns': ns, 'pod': labels.get('pod', ''), 'stream': labels.get('stream', ''),
                      'time': datetime.fromtimestamp(ns / 1e9, TZ).strftime('%Y-%m-%d %H:%M:%S.%f')[:-3],
                      'line': line.rstrip('\n')})
   rows.sort(key=lambda r: r['ns'], reverse=True)
   return rows[:limit]


def logs_settings():
   """Read the Logs page settings from the environment."""
   return {
      'GRAFANA_TOKEN': os.environ.get('GRAFANA_TOKEN'),
      'GRAFANA_URL': os.environ.get('GRAFANA_URL', 'https://grafana.k8s.ucar.edu').rstrip('/'),
      'LOKI_DATASOURCE': os.environ.get('LOKI_DATASOURCE', 'loki-rda'),
      'LOKI_SELECTOR': os.environ.get('LOKI_SELECTOR', '{namespace="rda", container="gdexms"}'),
      'LOKI_FETCH': loki_fetch,
   }


def init_logs(app):
   """Register the /logs page on app."""
   for key, value in logs_settings().items():
      app.config.setdefault(key, value)

   @app.get('/logs')
   def logs():
      form = {
         'range': request.args.get('range', '24h'),
         'kind': request.args.get('kind', 'all'),
         'person': request.args.get('person', '').strip().lower(),
         'text': request.args.get('text', ''),            # exact text: not trimmed
         'limit': request.args.get('limit', '100'),
      }
      seconds = dict((v, s) for v, _, s in RANGES).get(form['range'])
      limit = dict((str(n), n) for n in LIMITS).get(form['limit'])
      rows, error, query = [], None, ''
      try:
         if seconds is None or limit is None:
            raise ValueError('Choose a time range and a number of lines from the lists.')
         query = build_query(app.config['LOKI_SELECTOR'], form['kind'], form['person'], form['text'])
         if not app.config.get('GRAFANA_TOKEN'):
            raise LogsError('Logs are not configured: GRAFANA_TOKEN is not set.')
         end = time.time_ns()
         params = {'query': query, 'start': end - seconds * 10 ** 9, 'end': end,
                   'limit': limit, 'direction': 'backward'}
         url = app.config['GRAFANA_URL'] + QUERY_PATH.format(app.config['LOKI_DATASOURCE'])
         rows = parse_streams(app.config['LOKI_FETCH'](url, app.config['GRAFANA_TOKEN'], params), limit)
      except (ValueError, LogsError) as err:
         error = str(err)
      return render_template('logs.html', form=form, rows=rows, error=error, query=query,
                             ranges=RANGES, kinds=KINDS, limits=LIMITS, version=__version__)
