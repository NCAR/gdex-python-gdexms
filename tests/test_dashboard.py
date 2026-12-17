"""Dashboard at / and the editor's move to /gdexms."""

import datetime

import pytest

from gdex_python_gdexms.app import create_app
from contextlib import contextmanager

from gdex_python_gdexms.dashboard import (built_percent, change_status, load_updates, new_status, request_flag,
                                          size_text, status_action, status_name, status_text, update_state)
from gdex_python_gdexms.editor.db import EditorDBError

TODAY = datetime.date.today()
OLD = TODAY - datetime.timedelta(days=45)

RQSTS = [
   {'rindex': 1, 'rqstid': 'ZJI100', 'rqsttype': 'S', 'dsid': 'd633000', 'email': 'A@X.ORG', 'specialist': 'zji',
    'date_rqst': OLD, 'time_rqst': datetime.time(9, 0), 'size_request': 2500000000, 'fcount': 10, 'pcount': 0,
    'status': 'E', 'pid': 0, 'lockhost': None, 'hostname': None, 'location': None, 'date_purge': None, 'time_purge': None},
   {'rindex': 2, 'rqstid': 'ZJI101', 'rqsttype': 'T', 'dsid': 'd633000', 'email': 'b@x.org', 'specialist': 'zji',
    'date_rqst': TODAY, 'time_rqst': datetime.time(10, 0), 'size_request': 0, 'fcount': 8, 'pcount': 0,
    'status': 'Q', 'pid': 123, 'lockhost': 'casper', 'hostname': None, 'location': None, 'date_purge': None, 'time_purge': None},
   {'rindex': 3, 'rqstid': 'ZJI102', 'rqsttype': 'X', 'dsid': 'd627000', 'email': 'c@x.org', 'specialist': 'zji',
    'date_rqst': TODAY, 'time_rqst': None, 'size_request': 100, 'fcount': 1, 'pcount': 1,
    'status': 'O', 'pid': 0, 'lockhost': None, 'hostname': None, 'location': None, 'date_purge': None, 'time_purge': None},
]
CHECKS = [
   {'cindex': 7, 'command': 'dsrqst', 'dsid': 'd633000', 'action': 'BR', 'status': 'R', 'specialist': 'zji',
    'date': TODAY, 'time': datetime.time(10, 1), 'lockhost': 'casper', 'pid': 456, 'runhost': 'crhtc01', 'bid': 0,
    'errmsg': 'x' * 300},
]


NOW = datetime.datetime(2026, 12, 14, 12, 0)
UPDATES = [
   {'cindex': 98, 'cntlid': 'cmorph-hourly', 'dsid': 'd502002', 'specialist': 'zji', 'action': 'UF', 'frequency': '1H',
    'cntltime': NOW - datetime.timedelta(days=3), 'datatime': NOW - datetime.timedelta(days=4), 'chktime': 1765700000,
    'pid': 0, 'lockhost': '', 'hostname': None},
   {'cindex': 99, 'cntlid': None, 'dsid': 'd627000', 'specialist': 'zji', 'action': 'UF', 'frequency': '1D',
    'cntltime': NOW + datetime.timedelta(hours=2), 'datatime': None, 'chktime': 0, 'pid': 321, 'lockhost': 'casper',
    'hostname': None},
]


class FakeDB:
   MSGLOG = 0

   def __init__(self, fail=False):
      self.fail = fail
      self.sql = []
      self.writes = []       # (sql, vals) of execute()
      self.logged = []       # pglog lines
      self.rqst = None       # the dsrqst row query_one() returns
      self.online = 0        # wfrqst online files
      self.rows_changed = 1  # what an UPDATE dsrqst reports

   @contextmanager
   def transaction(self):
      yield self

   def pglog(self, msg, logact=None):
      self.logged.append(msg)

   def query_one(self, sql, vals=None):
      self.sql.append((sql, vals))
      if self.fail: raise EditorDBError('no route to host')
      if 'FROM wfrqst' in sql: return {'n': self.online}
      return dict(self.rqst) if self.rqst else None

   def execute(self, sql, vals=None):
      self.writes.append((sql, vals))
      return self.rows_changed if 'dsrqst' in sql else 3

   def begin_request(self):
      pass

   def query(self, sql, vals=None):
      self.sql.append((sql, vals))
      if self.fail: raise EditorDBError('no route to host')
      if 'count(*) AS n FROM dsrqst' in sql: return [{'n': 643}]
      if 'FROM dsrqst' in sql: return [dict(r) for r in RQSTS]
      if 'FROM dscheck' in sql and "command = 'dsrqst'" in sql:
         return [{'oindex': 2, 'runhost': 'crhtc01', 'pid': 456, 'lockhost': 'casper', 'bid': 0, 'stttime': 1}]
      if 'FROM wfrqst' in sql: return [{'rindex': 2, 'cnt': 4, 'ts': 0}]
      if 'FROM dscheck' in sql: return [dict(c) for c in CHECKS]
      if 'FROM dcupdt' in sql: return [dict(u) for u in UPDATES]
      return []


@pytest.fixture
def db():
   return FakeDB()


@pytest.fixture
def client(db):
   app = create_app({'TESTING': True, 'SECRET_KEY': 'test', 'DEV_USER': 'zji', 'GET_DB': lambda: db})
   return app.test_client()


def test_status_text():
   assert status_name('Q', 5) == 'Process' and status_name('O', 0, True) == 'Offline' and status_name('Z') == 'Unknown'
   rq = dict(RQSTS[1])
   assert built_percent(rq, {'stttime': 0}, None) == -1
   assert status_text(rq, {'stttime': 1, 'runhost': 'crhtc01'}, {'cnt': 4}) == 'Process - 50% built on casper(123/crhtc01)'
   assert status_text(rq, {'stttime': 0}, None) == 'Process - pending on casper(123)'
   assert status_text(dict(rq, pid=0), {'pid': 9, 'lockhost': 'h', 'bid': 3}) == 'Queue - pending on h(9)'
   assert status_text(dict(rq, pid=0, hostname='casper')) == 'Queue - queued on casper'
   assert built_percent(dict(rq, pcount=8), {'stttime': 1}, None) == 99
   online = dict(RQSTS[2], date_purge=TODAY, time_purge=datetime.time(0, 0))
   assert status_text(online) == 'Online - available until {} 00:00:00'.format(TODAY)
   assert status_text(dict(online, location='/glade/x')) == 'Offline - at /glade/x/ZJI102'


def test_flags_and_size():
   assert request_flag(RQSTS[0], TODAY).startswith('Error, requested over 30 days')
   assert request_flag(dict(RQSTS[0], date_rqst=TODAY), TODAY) == ''
   assert request_flag(RQSTS[2], TODAY) == 'Online without a purge date'
   assert size_text(2500000000) == '2.5 GB' and size_text(100) == '100 B' and size_text(None) == ''


def test_dashboard_page(client, db):
   r = client.get('/')
   assert r.status_code == 200
   html = r.data.decode()
   assert 'GDEX Staff Dashboard' in html and 'Data requests (3)' in html and 'dscheck jobs (1)' in html
   assert 'Process - 50% built on casper(123/crhtc01)' in html
   assert 'Need a look: 2' in html and 'a@x.org' in html and 'Subset Data' in html
   assert 'x' * 200 + '...' in html and 'x' * 201 not in html
   assert 'href="/config-editor/"' in html and 'href="/metrics/"' in html
   for url in ('https://gdex.ucar.edu/metaman/', 'https://gdex.ucar.edu/admin/', 'https://gdex.ucar.edu/manage-website-alerts/',
               'https://gdex.ucar.edu/resources/docs/dsmaint/',
               'https://gdex.ucar.edu/resources/docs/man-pages/', 'https://gdex.ucar.edu/resources/docs/man-pages/subconv/',
               'https://gdex-docs-dsarch.readthedocs.io/', 'https://gdex-docs-dsupdt.readthedocs.io/',
               'https://gdex-docs-dsrqst.readthedocs.io/', 'https://gdex-docs-dscheck.readthedocs.io/'):
      assert 'href="{}" target="_blank" rel="noopener"'.format(url) in html
   assert 'DECS' not in html and 'GDEX Grid Subsetter' in html
   assert 'rda_pg_config' not in html and 'RDAMS' not in html
   assert '<li><a href="/config-editor/">GDEXMS Configuration</a>' in html
   user_queries = [vals for sql, vals in db.sql if 'specialist = %s' in sql]
   assert user_queries == [['zji'], ['zji'], ['zji']]
   assert any("otype <> 'P'" in sql for sql, vals in db.sql)    # partition jobs left out
   # one query each for requests, their dscheck jobs, built counts and the user's jobs
   assert len(db.sql) == 5


def test_updates():
   ups = load_updates(FakeDB(), 'zji', now=NOW)
   assert [u['state'] for u in ups] == ['Overdue', 'Running']
   assert ups[0]['flag'].startswith('Not run for over 24 hours') and ups[1]['flag'] == ''
   assert ups[1]['where'] == 'casper(321)' and ups[1]['checked'] == '' and ups[1]['datatime_text'] == ''
   assert ups[0]['checked'].startswith('2025-12-14')            # epoch shown in Mountain time
   assert update_state({'pid': 0, 'cntltime': None}, NOW) == 'Not scheduled'
   # an editor lock is not a run: the control keeps its schedule-based status
   locked = dict(UPDATES[0], pid=1765700000, lockhost='rda_config', updtcntl='AG')
   db = FakeDB(); db_rows = [locked]
   db.query = lambda sql, vals=None: [dict(r) for r in db_rows]
   up = load_updates(db, 'zji', now=NOW)[0]
   assert up['state'] == 'Overdue' and up['flag'] and up['where'] == 'open in the editor'
   assert up['datatime_text'].endswith(' UTC') and not up['cntltime_text'].endswith('UTC')
   assert update_state({'pid': 0, 'cntltime': NOW - datetime.timedelta(hours=23)}, NOW) == 'Scheduled'


def test_dashboard_layout(client):
   html = client.get('/').data.decode()
   # tools and documentation first, then the three activity panels, collapsed until clicked
   assert html.index('GDEX staff tools and documentation') < html.index('id="requests"')
   assert html.count('<details class="activity"') == 3 and '<details class="activity" open' not in html
   assert 'dsupdt update controls (2)' in html and 'Overdue: 1' in html and 'Running: 1' in html
   assert '<li><a href="/config-editor/dsupdt_control.php">dsupdt controls</a>' in html
   assert '<nav class="tools"' not in html and html.count('GDEX staff tools and documentation') == 1
   # three link groups; the GDEXDB tool docs sit in the one Documentation group
   assert [g for g, _ in __import__('gdex_python_gdexms.dashboard', fromlist=['STAFF_LINKS']).STAFF_LINKS] == \
      ['GDEXMS tools', 'Dataset stewardship', 'Documentation']
   assert 'GDEXDB documentation' not in html and html.index('GDEX Grid Subsetter') < html.index('gdex-docs-dsarch')


def test_dashboard_gdex_header_footer(client):
   html = client.get('/').data.decode()
   # the gdex.ucar.edu header and footer wrap the page
   assert html.index('class="gdex-header"') < html.index('<h1>GDEX Staff Dashboard') < html.index('class="gdex-footer"')
   assert 'Geoscience Data Exchange (GDEX)' in html and 'href="https://gdex.ucar.edu/dashboard/"' in html
   assert 'action="https://gdex.ucar.edu/gsearch/dataset-search/"' in html
   assert 'UCAR</li>' in html and 'Sponsored by U.S. NSF' in html and 'U.S. National Science Foundation' in html
   assert '/config-editor/css/gdex_site.css' in html and '/config-editor/images/gdex/logo-ncar.png' in html
   for path in ('/config-editor/css/gdex_site.css', '/config-editor/images/gdex/logo-ncar.png',
                '/config-editor/images/gdex/nsf-logo.png', '/config-editor/images/gdex/coretrustseal.png'):
      assert client.get(path).status_code == 200, path


def test_dashboard_refresh_and_asof(client):
   import re
   html = client.get('/').data.decode()
   assert re.search(r'As of \d{4}-\d\d-\d\d \d\d:\d\d:\d\d M[SD]T', html)
   assert '<a class="refresh" href="/"' in html
   # Refresh keeps the current view
   html = client.get('/?who=all&purge=1').data.decode()
   assert '<a class="refresh" href="/?who=all&amp;purge=1"' in html


def test_editor_gdex_header_footer(client):
   html = client.get('/config-editor/').data.decode()
   # the gdex.ucar.edu header and footer wrap the editor, with a link back to the dashboard
   assert html.index('class="gdex-header"') < html.index('<h1>GDEXMS Configuration Editor') \
      < html.index('id="iframe1"') < html.index('class="gdex-footer"')
   assert '<a href="/">Staff Dashboard</a>' in html and 'name="viewport"' in html
   # gdex.ucar.edu menu: four dropdowns (News has none) with the site's own items
   assert html.count('class="has-sub"') == 4 and 'https://gdex.ucar.edu/datasets/collections/' in html
   assert 'class="sub2"><a href="https://gdex.ucar.edu/resources/docs/dsmaint/"' in html
   assert 'btn-signout' not in html          # dev user: no session, so no Sign Out
   assert '/config-editor/css/gdex_site.css' in html and 'css/rda_config.css' in html


def test_header_sign_out_button(client):
   with client.session_transaction() as sess:
      sess['user'] = 'zji'
   for path in ('/', '/config-editor/'):
      assert '<a class="btn-signout" href="/logout">Sign Out</a>' in client.get(path).data.decode(), path


def test_dashboard_all_specialists(client, db):
   html = client.get('/?who=all').data.decode()
   assert 'all specialists' in html and '<th>Specialist</th>' in html
   # Purge requests hidden by default, with a count and a link to show them
   assert db.sql[0][1] is None and db.sql[0][0].count('WHERE') == 1 and "status <> 'P'" in db.sql[0][0]
   assert '643 Purge requests hidden' in html and 'href="/?who=all&amp;purge=1#requests"' in html


def test_dashboard_all_with_purge(client, db):
   html = client.get('/?who=all&purge=1').data.decode()
   assert 'WHERE' not in db.sql[0][0] and not any('count(*) AS n FROM dsrqst' in sql for sql, v in db.sql)
   assert 'Purge requests are shown' in html and 'href="/?who=all#requests"' in html


def test_own_view_keeps_purge(client, db):
   html = client.get('/').data.decode()
   assert "status <> 'P'" not in db.sql[0][0] and 'Purge request' not in html


def test_dashboard_db_error():
   app = create_app({'TESTING': True, 'SECRET_KEY': 'test', 'DEV_USER': 'zji', 'GET_DB': lambda: FakeDB(fail=True)})
   r = app.test_client().get('/')
   assert r.status_code == 200 and b'GDEXDB query failed: no route to host' in r.data


def test_editor_moved_to_config_editor(client):
   assert client.get('/config-editor').location == '/config-editor/'
   assert client.get('/gdexms').location == '/config-editor/'
   assert client.get('/gdexms/').location == '/config-editor/'
   assert client.get('/gdexms/dscheck_check.php?x=1').location == '/config-editor/dscheck_check.php?x=1'
   assert client.get('/gdexms/logs').location == '/logs'
   assert b'<h1>GDEXMS Configuration Editor</h1>' in client.get('/config-editor/').data
   r = client.get('/rdadb_org_type.php?export=1')
   assert r.status_code == 308 and r.location == '/config-editor/rdadb_org_type.php?export=1'
   r = client.post('/rdadb_org_type.php', data={'json': '{}'})
   assert r.status_code == 308 and r.location == '/config-editor/rdadb_org_type.php'
   assert client.get('/js/prototype.js').location == '/config-editor/js/prototype.js'


def test_old_urls_redirect_before_sign_in():
   app = create_app({'TESTING': True, 'SECRET_KEY': 'test', 'OIDC_CLIENT_ID': 'client', 'OIDC_PROVIDER': object()})
   c = app.test_client()
   assert c.get('/dsarch_webfile.php').location == '/config-editor/dsarch_webfile.php'
   assert c.get('/config-editor/dsarch_webfile.php').location.startswith('/login?next=/config-editor/dsarch_webfile.php')
   assert c.get('/').location.startswith('/login?next=/')


def test_status_actions():
   # ckrqst.php links: none while the request is being built, none for Purge
   assert status_action({'status': 'O'}) == 'Hold request' and status_action({'status': 'W'}) == 'Grant request'
   assert status_action({'status': 'E'}) == 'Put back to Queue' and status_action({'status': 'H'}) == 'Unhold request'
   assert status_action({'status': 'Q', 'pid': 0}) == 'Hold request' and status_action({'status': 'Q', 'pid': 5}) == ''
   assert status_action({'status': 'P'}) == ''
   # csrqst.php transitions
   assert new_status({'status': 'O'}, False) == 'H' and new_status({'status': 'Q'}, False) == 'H'
   assert new_status({'status': 'E'}, False) == 'Q' and new_status({'status': 'W'}, False) == 'Q'
   assert new_status({'status': 'H'}, True) == 'O' and new_status({'status': 'H'}, False) == 'Q'
   assert new_status({'status': 'P'}, True) is None


def rqst(**kw):
   rec = {'rindex': 5, 'dsid': 'd633000', 'email': 'A@X.ORG', 'status': 'E', 'pid': 0, 'fcount': 4, 'ptcount': 3}
   rec.update(kw)
   return rec


def test_change_status_requeue_error(db):
   db.rqst = rqst()
   msg = change_status(db, 5, 'E', 'zji')
   assert msg.startswith('Request 5 of d633000 for a@x.org: status changed from Error to Queue.')
   assert db.writes[0] == ('UPDATE dsrqst SET status = %s WHERE rindex = %s AND status = %s', ['Q', 5, 'E'])
   # errored partitions go back to the queue too, and both changes are logged for the Logs page
   assert "UPDATE ptrqst SET status = 'Q'" in db.writes[1][0] and db.writes[1][1] == [5]
   assert db.logged[0] == "gdexms zji: UPDATE dsrqst SET status = %s WHERE rindex = %s AND status = %s ['Q', 5, 'E'] (1 row(s))"
   assert db.logged[1].startswith("gdexms zji: UPDATE ptrqst") and db.logged[1].endswith('(3 row(s))')


def test_change_status_unhold(db):
   db.rqst, db.online = rqst(status='H'), 4
   assert 'from Hold to Online' in change_status(db, 5, 'H', 'zji')
   db.writes, db.online = [], 2
   assert 'from Hold to Queue' in change_status(db, 5, 'H', 'zji') and len(db.writes) == 1


def test_change_status_refused(db):
   db.rqst = rqst(status='Q', pid=77)          # being built
   assert 'is now Process; its status was not changed' in change_status(db, 5, 'Q', 'zji') and not db.writes
   db.rqst = rqst(status='O')                  # the page showed another status
   assert 'is now Online; its status was not changed' in change_status(db, 5, 'E', 'zji') and not db.writes
   db.rqst = None
   assert change_status(db, 5, 'E', 'zji') == 'Request 5 no longer exists.'
   db.rqst, db.rows_changed = rqst(status='O'), 0   # changed between the read and the update
   assert 'changed meanwhile' in change_status(db, 5, 'O', 'zji') and len(db.writes) == 1


def test_hold_queued_only_while_idle(db):
   # a builder may take the queued request (set pid) between the read and the update:
   # the update then matches no row and nothing is held
   db.rqst = rqst(status='Q', pid=0)
   assert 'from Queue to Hold' in change_status(db, 5, 'Q', 'zji')
   assert db.writes[0] == ('UPDATE dsrqst SET status = %s WHERE rindex = %s AND status = %s AND (pid IS NULL OR pid = 0)',
                           ['H', 5, 'Q'])
   assert db.logged[0].endswith("AND (pid IS NULL OR pid = 0) ['H', 5, 'Q'] (1 row(s))")
   db.writes, db.rows_changed = [], 0
   assert 'changed meanwhile' in change_status(db, 5, 'Q', 'zji') and len(db.writes) == 1
   # other states keep the plain status condition
   db.writes, db.rows_changed, db.rqst = [], 1, rqst(status='O')
   change_status(db, 5, 'O', 'zji')
   assert 'pid' not in db.writes[0][0]


def test_status_buttons_on_page(client):
   html = client.get('/').data.decode()
   assert 'action="/requests/1/status"' in html and '>Put back to Queue</button>' in html
   assert 'action="/requests/3/status"' in html and '>Hold request</button>' in html
   assert 'action="/requests/2/status"' not in html            # being built: no button
   assert 'name="who"' not in client.get('/').data.decode()
   html = client.get('/?who=all&purge=1').data.decode()
   assert '<input type="hidden" name="who" value="all">' in html and '<input type="hidden" name="purge" value="1">' in html


def test_status_change_route(client, db):
   db.rqst = rqst(status='O')
   r = client.post('/requests/5/status', data={'status': 'O', 'who': 'all', 'purge': '1'})
   assert r.status_code == 302 and r.headers['Location'] == '/?who=all&purge=1#requests'
   assert db.writes[0][1] == ['H', 5, 'O']
   html = client.get('/').data.decode()
   assert '<div class="done">Request 5 of d633000 for a@x.org: status changed from Online to Hold.' in html
   # back to the own view; values other than who=all/purge=1 are dropped
   r = client.post('/requests/5/status', data={'status': 'H', 'who': 'x"'})
   assert r.headers['Location'] == '/#requests'


def test_status_change_checks_origin(client, db):
   db.rqst = rqst(status='O')
   r = client.post('/requests/5/status', data={'status': 'O'}, headers={'Origin': 'https://evil.example'})
   assert r.status_code == 403 and not db.writes
   r = client.post('/requests/5/status', data={'status': 'O'}, headers={'Origin': 'http://localhost'})
   assert r.status_code == 302 and db.writes


def test_status_change_db_error(client, db):
   db.fail = True
   client.post('/requests/5/status', data={'status': 'O'})
   db.fail = False
   assert '<div class="error">Request 5: status change failed: no route to host</div>' in client.get('/').data.decode()
