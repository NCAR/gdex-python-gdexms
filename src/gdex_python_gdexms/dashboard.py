"""GDEX Staff Dashboard: the page at / of gdexms.

Summaries for a specialist: their data requests (a port of the status text of
rda-web-interface php/ckrqst.php, with its status-change links: php/csrqst.php), their
dscheck jobs and their dsupdt update controls, plus links to the GDEX staff tools.
Changing a request's status is the page's only write.
"""

import datetime
from urllib.parse import urlencode, urlsplit
from zoneinfo import ZoneInfo

from flask import abort, flash, redirect, render_template, request, session

from . import __version__
from .editor.db import EditorDBError
from .editor.edit import LOCK_HOST

# request status names, from rda-shared-libraries php/PgRqst.inc request_status()
RSTATUS = {
   'C': "Process", 'E': "Error", 'F': "Offline", 'H': "Hold", 'I': "Interrupt",
   'N': "Not Online", 'O': "Online", 'P': "Purge", 'Q': "Queue", 'R': "Request",
   'U': "Unknown", 'W': "Wait",
}
# request types, from PgRqst.inc request_type()
RTYPE = {
   'M': "Delayed Mode Data", 'S': "Subset Data", 'F': "Format-Conversion Data",
   'A': "Archive-Format Conversion", 'C': "Customized Data", 'D': "CDP Link",
   'Q': "Database Query", 'R': "Realtime Data", 'T': "Subset/Format-Conversion Data",
   'P': "Plot Chart",
}
# dscheck status names, from rda-python-dscheck pg_check.dscheck_status()
CSTATUS = {
   'C': "Created", 'D': "Done", 'E': "Exit", 'F': "Finished", 'H': "Held",
   'I': "Interrupted", 'P': "Pending", 'Q': "Queueing", 'R': "Run", 'S': "Suspended",
}
GDEX = 'https://gdex.ucar.edu'
TZ = ZoneInfo('America/Denver')     # GDEXDB date/time columns are Mountain time
# links from the "DECS Staff Tools" section of the GDEX User Dashboard (gdex.ucar.edu/dashboard/),
# GDEX names in place of DECS/RDA; (group, [(label, url, description)])
STAFF_LINKS = [
   ('GDEXMS tools', [
      ('GDEXMS Configuration', '/config-editor/',
       'GUI for managing GDEXDB information (dsupdt and dsrqst control records, dsarch, etc.)'),
      ('Usage Metrics', '/metrics/', 'Web, order, TDS, OSDF, AWS and more'),
      ('gdexms Logs', '/logs', 'Changes, errors and requests'),
      ('Requests', '/config-editor/dsrqst_request.php', 'Edit requests and change their status'),
      ('dscheck jobs', '/config-editor/dscheck_check.php', 'Edit dscheck records'),
      ('dsupdt controls', '/config-editor/dsupdt_control.php', 'Edit dsupdt update controls'),
   ]),
   ('Dataset stewardship', [
      ('Metadata Manager', GDEX + '/metaman/',
       'Add and update dataset metadata, view metadata change history, enable/disable web access '
       'to dataset files, view a file metadata summary for a dataset'),
      ('Wagtail CMS', GDEX + '/admin/', 'Manage content for the GDEX web server'),
      ('Website alerts (bulletins)', GDEX + '/manage-website-alerts/',
       'How to add and remove alerts on the GDEX website'),
      ('GDEXMS Configuration', '/config-editor/',
       'GUI for managing GDEXDB information (dsupdt and dsrqst control records, dsarch, etc.)'),
   ]),
   ('Documentation', [
      ('Dataset Maintenance', GDEX + '/resources/docs/dsmaint/', 'Guide to creating and maintaining a dataset'),
      ('Metadata utilities man pages', GDEX + '/resources/docs/man-pages/', 'Man pages for GDEX utilities'),
      ('GDEX Grid Subsetter', GDEX + '/resources/docs/man-pages/subconv/',
       'Man page for the GDEX backend grid subsetter (subconv)'),
      ('dsarch', 'https://gdex-docs-dsarch.readthedocs.io/', 'Archives data files and manages the associated metadata'),
      ('dsupdt', 'https://gdex-docs-dsupdt.readthedocs.io/', 'Manages automatic dataset updates'),
      ('dsrqst', 'https://gdex-docs-dsrqst.readthedocs.io/', 'Handles user-requested customized data requests'),
      ('dscheck', 'https://gdex-docs-dscheck.readthedocs.io/', 'Manages delayed mode processes'),
   ]),
]
OLD_ERROR_DAYS = 30
OVERDUE_HOURS = 24      # a dsupdt control not run this long after its control time
ERRMSG_LEN = 200

REQUEST_SQL = """SELECT rindex, rqstid, rqsttype, dsid, email, specialist, date_rqst, time_rqst,
 size_request, fcount, pcount, status, pid, lockhost, hostname, location, date_purge, time_purge
 FROM dsrqst{} ORDER BY rindex"""
# dsrqst jobs of whole requests; otype 'P' jobs build a partition, and their oindex is a
# partition index, not a request index
RQSTCHECK_SQL = """SELECT oindex, runhost, pid, lockhost, bid, stttime FROM dscheck
 WHERE command = 'dsrqst' AND (otype IS NULL OR otype <> 'P') AND oindex = ANY(%s)"""
BUILT_SQL = """SELECT rindex, count(*) AS cnt, sum(size) AS ts FROM wfrqst
 WHERE rindex = ANY(%s) AND status = 'O' GROUP BY rindex"""
UPDATE_SQL = """SELECT cindex, cntlid, dsid, specialist, action, frequency, cntltime, datatime,
 chktime, pid, lockhost, hostname, updtcntl FROM dcupdt{} ORDER BY cindex"""
CHECK_SQL = """SELECT cindex, command, dsid, action, status, specialist, date, time,
 lockhost, pid, runhost, bid, errmsg FROM dscheck{} ORDER BY cindex"""


def status_name(rstat, pid=0, offline=False):
   """PgRqst.inc request_status(): Queue with a process is 'Process', Online elsewhere is 'Offline'."""
   if not rstat: rstat = 'U'
   elif rstat == 'Q' and pid: rstat = 'C'
   elif rstat == 'O' and offline: rstat = 'F'
   elif rstat not in RSTATUS: rstat = 'U'
   return RSTATUS[rstat]


def built_percent(rq, ck, built):
   """ckrqst.php complete_percentage(): -1 while the dscheck job has not started,
   else the share of files (or of the size) built so far, capped at 99 for files."""
   if ck and not ck.get('stttime'): return -1
   if rq.get('fcount'):
      cnt = rq.get('pcount') or (built or {}).get('cnt') or 0
      if cnt <= 0: return 0
      return int(100 * cnt / rq['fcount']) if cnt < rq['fcount'] else 99
   if rq.get('size_request') and built and built.get('ts'):
      return int(100 * built['ts'] / rq['size_request'])
   return 0


def status_text(rq, ck=None, built=None):
   """The status column of ckrqst.php build_rstat() for a specialist, without the
   status-change links (those stay in the editor's request page)."""
   rstat = rq.get('status')
   offline = bool(rq.get('location'))
   note = status_name(rstat, rq.get('pid'), offline)
   purge = ' '.join(str(rq[k]) for k in ('date_purge', 'time_purge') if rq.get(k))
   if rstat == 'O':
      note += " - at {}/{}".format(rq['location'], rq['rqstid']) if offline else " - available"
      if not offline and rq.get('date_purge'): note += " until " + purge
   elif rstat == 'W':
      note += " - to be approved"
   elif rstat == 'H':
      note += " - on hold" + (" at {}/{}".format(rq['location'], rq['rqstid']) if offline else '')
   elif rstat == 'P':
      note += " - by " + purge if rq.get('date_purge') and rq.get('time_purge') else " - in a moment"
   elif rstat == 'Q':
      if rq.get('pid'):
         pct = built_percent(rq, ck, built)
         if pct < 0:
            note += " - pending"
         else:
            note += " - {}% built".format(pct) if pct > 0 else " - building"
         runhost = "/" + ck['runhost'] if pct >= 0 and ck and ck.get('runhost') else ''
         note += " on {}({}{})".format(rq.get('lockhost'), rq['pid'], runhost)
      elif ck and ck.get('pid'):
         note += " - {} on {}({})".format('pending' if ck.get('bid') else 'building', ck.get('lockhost'), ck['pid'])
      else:
         note += " - queued" + (" on " + rq['hostname'] if rq.get('hostname') else '')
   return note


# status-change actions of ckrqst.php build_rstat() (shown to specialists): status -> button label
STATUS_ACTIONS = {'O': "Hold request", 'W': "Grant request", 'E': "Put back to Queue",
                  'H': "Unhold request", 'Q': "Hold request"}


def status_action(rq):
   """The ckrqst.php status-change link label for rq, or '' (none for a request being built)."""
   rstat = rq.get('status')
   if rstat == 'Q' and rq.get('pid'): return ''
   return STATUS_ACTIONS.get(rstat, '')


def new_status(rq, all_online):
   """csrqst.php change_request_status(): Queue/Online -> Hold; Error/Not Online/Wait -> Queue;
   Hold -> Online when every file of the request is built and online, else Queue. None: no change."""
   rstat = rq.get('status')
   if rstat in ('Q', 'O'): return 'H'
   if rstat in ('E', 'N', 'W'): return 'Q'
   if rstat == 'H': return 'O' if all_online else 'Q'
   return None


def request_flag(rq, today):
   """A short warning for requests that need a look, or ''."""
   rstat = rq.get('status')
   if rstat == 'E' and rq.get('date_rqst') and (today - rq['date_rqst']).days > OLD_ERROR_DAYS:
      return "Error, requested over {} days ago".format(OLD_ERROR_DAYS)
   if rstat == 'O' and not rq.get('location') and not rq.get('date_purge'):
      return "Online without a purge date"
   return ''


def size_text(size):
   """Bytes as B/KB/MB/GB/TB (1000-based, like the GDEX request pages)."""
   if not size: return ''
   size = float(size)
   for unit in ('B', 'KB', 'MB', 'GB', 'TB'):
      if size < 1000 or unit == 'TB': break
      size /= 1000
   return "{:.0f} {}".format(size, unit) if unit == 'B' else "{:.1f} {}".format(size, unit)


PURGE_COUNT_SQL = "SELECT count(*) AS n FROM dsrqst WHERE status = 'P'"


def load_requests(db, specialist, purge=True):
   """Requests of the specialist (all specialists when None), with status text and flags."""
   where, vals = (" WHERE specialist = %s", [specialist]) if specialist else ('', None)
   if not purge:      # Purge requests are done: left out of the all-specialists view by default
      where += (" AND" if where else " WHERE") + " (status IS NULL OR status <> 'P')"
   rqsts = db.query(REQUEST_SQL.format(where), vals)
   queued = [rq['rindex'] for rq in rqsts if rq.get('status') == 'Q']
   checks, built = {}, {}
   if queued:
      checks = {r['oindex']: r for r in db.query(RQSTCHECK_SQL, [queued])}
      running = [rq['rindex'] for rq in rqsts if rq.get('status') == 'Q' and rq.get('pid')]
      if running:
         built = {r['rindex']: r for r in db.query(BUILT_SQL, [running])}
   today = datetime.date.today()
   for rq in rqsts:
      rq['type'] = RTYPE.get(rq.get('rqsttype'), "Data")
      rq['state'] = status_name(rq.get('status'), rq.get('pid'), bool(rq.get('location')))
      rq['status_text'] = status_text(rq, checks.get(rq['rindex']), built.get(rq['rindex']))
      rq['flag'] = request_flag(rq, today)
      rq['action'] = status_action(rq)
      rq['size'] = size_text(rq.get('size_request'))
      rq['requested'] = ' '.join(str(rq[k]) for k in ('date_rqst', 'time_rqst') if rq.get(k))
   return rqsts


def load_checks(db, specialist):
   """dscheck jobs of the specialist (all specialists when None)."""
   where, vals = (" WHERE specialist = %s", [specialist]) if specialist else ('', None)
   checks = db.query(CHECK_SQL.format(where), vals)
   for ck in checks:
      ck['state'] = CSTATUS.get(ck.get('status'), "Unknown")
      ck['when'] = ' '.join(str(ck[k]) for k in ('date', 'time') if ck.get(k))
      host = ck.get('runhost') or ck.get('lockhost')
      ck['where'] = "{}({})".format(host, ck['pid']) if ck.get('pid') else ''
      msg = (ck.get('errmsg') or '').strip()
      ck['errmsg'] = msg if len(msg) <= ERRMSG_LEN else msg[:ERRMSG_LEN] + '...'
   return checks


def editor_locked(up):
   """The control is open in the GDEXMS editor: its lock (pid + host rda_config) is not a run."""
   return bool(up.get('pid')) and up.get('lockhost') == LOCK_HOST


def update_state(up, now):
   """'Running', 'Overdue' (control time passed OVERDUE_HOURS ago, not running),
   'Scheduled' or 'Not scheduled' (no control time).

   cntltime is local (Mountain) time even for GMT controls (updtcntl 'G'): dsupdt's
   reset_control_time() clears GMTZ before reading the clock, so now is Mountain time too."""
   if up.get('pid') and not editor_locked(up): return 'Running'
   cntl = up.get('cntltime')
   if not cntl: return 'Not scheduled'
   if now - cntl > datetime.timedelta(hours=OVERDUE_HOURS): return 'Overdue'
   return 'Scheduled'


def load_updates(db, specialist, now=None):
   """dsupdt update controls (dcupdt) of the specialist (all specialists when None)."""
   where, vals = (" WHERE specialist = %s", [specialist]) if specialist else ('', None)
   ups = db.query(UPDATE_SQL.format(where), vals)
   now = now or datetime.datetime.now(TZ).replace(tzinfo=None)
   for up in ups:
      up['state'] = update_state(up, now)
      up['flag'] = "Not run for over {} hours after its control time".format(OVERDUE_HOURS) if up['state'] == 'Overdue' else ''
      if editor_locked(up):
         up['where'] = 'open in the editor'
      else:
         up['where'] = "{}({})".format(up.get('lockhost'), up['pid']) if up.get('pid') else ''
      chk = up.get('chktime')
      up['checked'] = datetime.datetime.fromtimestamp(chk, TZ).strftime('%Y-%m-%d %H:%M:%S') if chk else ''
      for k in ('cntltime', 'datatime'):
         up[k + '_text'] = str(up[k]) if up.get(k) else ''
      # GMT controls keep their data time in UTC (the control time stays local)
      if up['datatime_text'] and 'G' in (up.get('updtcntl') or ''):
         up['datatime_text'] += ' UTC'
   return ups


def counts(rows):
   """[(state, count)] in order of first appearance, most common first."""
   tally = {}
   for r in rows:
      tally[r['state']] = tally.get(r['state'], 0) + 1
   return sorted(tally.items(), key=lambda kv: -kv[1])


RQST_ONE_SQL = "SELECT rindex, dsid, email, status, pid, fcount, ptcount FROM dsrqst WHERE rindex = %s"
ONLINE_COUNT_SQL = "SELECT count(*) AS n FROM wfrqst WHERE rindex = %s AND status = 'O'"
SET_STATUS_SQL = "UPDATE dsrqst SET status = %s WHERE rindex = %s AND status = %s"
# a queued request is held only while no process is building it (a builder may start in between)
IDLE_COND = " AND (pid IS NULL OR pid = 0)"
REQUEUE_PARTS_SQL = "UPDATE ptrqst SET status = 'Q' WHERE rindex = %s AND status = 'E'"


def change_status(db, rindex, shown, user):
   """Change the status of request rindex as csrqst.php does; returns the message to show.

   shown is the status the page showed: the change is refused if the request has moved on
   since (or is being built), so a stale page cannot hold or requeue the wrong state."""
   rq = db.query_one(RQST_ONE_SQL, [rindex])
   if not rq: return "Request {} no longer exists.".format(rindex)
   ostat = rq.get('status')
   oname = status_name(ostat, rq.get('pid'))
   if ostat != shown or not status_action(rq):
      return "Request {} is now {}; its status was not changed. Reload to see it.".format(rindex, oname)
   all_online = False
   if ostat == 'H' and rq.get('fcount'):
      all_online = (db.query_one(ONLINE_COUNT_SQL, [rindex]) or {}).get('n') == rq['fcount']
   nstat = new_status(rq, all_online)
   sqlstr = SET_STATUS_SQL + (IDLE_COND if ostat == 'Q' else '')
   with db.transaction():
      count = db.execute(sqlstr, [nstat, rindex, ostat])
      log_change(db, user, sqlstr, [nstat, rindex, ostat], count)
      if count and ostat == 'E' and nstat == 'Q' and (rq.get('ptcount') or 0) > 1:
         log_change(db, user, REQUEUE_PARTS_SQL, [rindex], db.execute(REQUEUE_PARTS_SQL, [rindex]))
   if not count:
      return "Request {} changed meanwhile; its status was not changed. Reload to see it.".format(rindex)
   msg = "Request {} of {} for {}: status changed from {} to {}.".format(
      rindex, rq.get('dsid'), (rq.get('email') or '').lower(), oname, RSTATUS[nstat])
   if nstat == 'Q':
      msg += " An email notice will be sent to you and the user when the requested data are ready."
   elif nstat == 'H':
      msg += " Unhold it to change the status back."
   return msg


def log_change(db, user, sqlstr, vals, count):
   """Record the change in the log as the editor does (editor.edit log_change), for the Logs page."""
   pglog = getattr(db, 'pglog', None)
   if pglog:
      pglog('gdexms {}: {} {} ({} row(s))'.format(user or '?', ' '.join(sqlstr.split()), vals, count),
            getattr(db, 'MSGLOG', 0))


def same_origin():
   """A POST from this site: its Origin (or Referer) host is this host. Browsers send Origin
   on POSTs; the session cookie is SameSite=Lax as well."""
   source = request.headers.get('Origin') or request.headers.get('Referer')
   return not source or urlsplit(source).netloc == request.host


def init_dashboard(app, current_user):
   """Register the dashboard at / and its request status change on app."""

   @app.post('/requests/<int:rindex>/status')
   def request_status(rindex):
      if not same_origin(): abort(403)
      shown = request.form.get('status', '')
      back = {k: v for k, v in (('who', request.form.get('who')), ('purge', request.form.get('purge')))
              if v in ('all', '1')}
      try:
         db = app.config['GET_DB']()
         db.begin_request()
         flash(change_status(db, rindex, shown, current_user()))
      except EditorDBError as err:
         flash("Request {}: status change failed: {}".format(rindex, err), 'error')
      return redirect('/' + ('?' + urlencode(back) if back else '') + '#requests')

   @app.get('/')
   def dashboard():
      user = current_user()
      show_all = request.args.get('who') == 'all'
      specialist = None if show_all else user
      # the all-specialists view hides Purge requests unless asked (?purge=1)
      show_purge = not show_all or request.args.get('purge') == '1'
      purge_hidden = 0
      rqsts, checks, updates, error = [], [], [], None
      try:
         db = app.config['GET_DB']()
         db.begin_request()
         rqsts = load_requests(db, specialist, purge=show_purge)
         if not show_purge:
            purge_hidden = (db.query(PURGE_COUNT_SQL) or [{}])[0].get('n') or 0
         checks = load_checks(db, specialist)
         updates = load_updates(db, specialist)
      except EditorDBError as err:
         error = "GDEXDB query failed: {}".format(err)
      asof = datetime.datetime.now(TZ).strftime('%Y-%m-%d %H:%M:%S %Z')
      query = request.query_string.decode()
      return render_template('dashboard.html', asof=asof, refresh_url='/' + ('?' + query if query else ''), user=user, name=session.get('name'),
                             signed_in='user' in session, show_all=show_all, rqsts=rqsts,
                             show_purge=show_purge, purge_hidden=purge_hidden,
                             checks=checks, updates=updates, rcounts=counts(rqsts), ccounts=counts(checks),
                             ucounts=counts(updates), overdue=sum(1 for u in updates if u['flag']),
                             flagged=sum(1 for r in rqsts if r['flag']), error=error, links=STAFF_LINKS,
                             version=__version__)
