# test_logs.py: the Logs page, with a fake Loki answer

import pytest

from gdex_python_gdexms.app import create_app
from gdex_python_gdexms.logs import LogsError, build_query, logql_string, parse_streams

SEL = '{namespace="rda", container="gdexms"}'


def answer(*streams):
   return {'status': 'success', 'data': {'resultType': 'streams', 'result': [
      {'stream': {'pod': pod, 'stream': stream}, 'values': values} for pod, stream, values in streams]}}


def make_client(fetch=None, token='tok'):
   calls = []

   def fake_fetch(url, tok, params):
      calls.append((url, tok, params))
      if isinstance(fetch, Exception): raise fetch
      return fetch or answer()
   app = create_app({'TESTING': True, 'SECRET_KEY': 't', 'DEV_USER': 'zji', 'OIDC_CLIENT_ID': None,
                     'GRAFANA_TOKEN': token, 'LOKI_FETCH': fake_fetch})
   return app.test_client(), calls


def test_build_query():
   assert build_query(SEL) == SEL
   assert build_query(SEL, 'changes') == SEL + ' |~ `^gdexms [a-z0-9_-]+: `'
   assert build_query(SEL, 'all', 'zji', 'dssdb.dscheck') == SEL + ' |~ `^gdexms zji: ` |= "dssdb.dscheck"'
   assert build_query(SEL, 'errors').startswith(SEL + ' | stream=`stderr` !~ `') and build_query(SEL, 'requests').endswith('\\[`')
   # user text cannot break out of its string
   assert logql_string('a"b\\c') == '"a\\"b\\\\c"'
   assert build_query(SEL, text='x" |~ "y') == SEL + ' |= "x\\" |~ \\"y"'
   for kind, person, text in (('bad', '', ''), ('all', "zj'i", ''), ('all', 'a' * 21, ''), ('all', '', 'a\nb')):
      with pytest.raises(ValueError):
         build_query(SEL, kind, person, text)


def test_parse_streams_merges_newest_first():
   rows = parse_streams(answer(('gdexms-abc-11111', 'stdout', [['1765130400000000000', 'older\n']]),
                               ('gdexms-abc-22222', 'stderr', [['1765130460000000000', 'newer']])), 10)
   assert [r['line'] for r in rows] == ['newer', 'older']
   assert rows[0]['time'] == '2025-12-07 11:01:00.000' and rows[0]['stream'] == 'stderr'
   assert len(parse_streams(answer(('p', 's', [[str(i), 'x'] for i in range(5)])), 3)) == 3
   with pytest.raises(LogsError):
      parse_streams({'status': 'error', 'error': 'too much'}, 10)


def test_logs_page_queries_loki():
   c, calls = make_client(answer(('gdexms-6d4fb97b97-fb5rt', 'stdout',
                                  [['1765130400000000000', 'gdexms zji: update dssdb.dscheck set x = %s <b>']])))
   r = c.get('/logs?range=7d&kind=changes&person=ZJI&text=dscheck&limit=500')
   assert r.status_code == 200
   assert b'gdexms zji: update dssdb.dscheck' in r.data and b'&lt;b&gt;' in r.data       # escaped
   assert b'class="gdex-header"' in r.data and b'class="gdex-footer"' in r.data           # GDEX site chrome
   assert b"window.self !== window.top" in r.data                                         # no 2nd header inside the editor frame
   assert b'name="viewport"' in r.data                                                    # mobile breakpoint applies
   url, tok, params = calls[0]
   assert url == 'https://grafana.k8s.ucar.edu/api/datasources/proxy/uid/loki-rda/loki/api/v1/query_range'
   assert tok == 'tok' and params['limit'] == 500 and params['direction'] == 'backward'
   assert params['end'] - params['start'] == 7 * 86400 * 10 ** 9
   assert params['query'] == SEL + ' |~ `^gdexms [a-z0-9_-]+: ` |~ `^gdexms zji: ` |= "dscheck"'


def test_logs_page_defaults_and_bad_input():
   c, calls = make_client()
   r = c.get('/logs')
   assert r.status_code == 200 and b'No log lines match' in r.data
   assert calls[0][2]['limit'] == 100 and calls[0][2]['end'] - calls[0][2]['start'] == 86400 * 10 ** 9
   for qs in ('range=99d', 'limit=7', 'limit=abc', 'limit=%C2%B2', 'kind=raw', 'person=a%27b'):
      r = c.get('/logs?' + qs)
      assert r.status_code == 200 and b'class="error"' in r.data
   assert len(calls) == 1                     # bad input never reaches Loki
   c.get('/logs?text=+dscheck+')
   assert calls[-1][2]['query'].endswith('|= " dscheck "')      # exact text keeps its spaces


def test_logs_page_errors():
   c, _ = make_client(LogsError('Grafana refused the gdexms token (HTTP 401).'))
   assert b'Grafana refused the gdexms token' in c.get('/logs').data
   c, calls = make_client(token=None)
   assert b'Logs are not configured' in c.get('/logs').data and not calls


def test_logs_needs_sign_in_and_is_in_menu():
   app = create_app({'TESTING': True, 'SECRET_KEY': 't', 'OIDC_CLIENT_ID': 'client', 'OIDC_PROVIDER': object(),
                     'GRAFANA_TOKEN': 'tok'})
   assert app.test_client().get('/logs').status_code == 302
   c, _ = make_client()
   assert b'href="/logs"' in c.get('/config-editor/').data
