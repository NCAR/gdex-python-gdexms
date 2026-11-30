// gdexms message panel: shows warnings and errors from the server in place of alert(),
// with a "Copy details" button that copies the message plus the page, action, time and
// gdexms version, ready to paste into a report.

var gdexmsCurrentAction = '';     // set while a server response is being applied

function showMessagePanel(title, text, action) {
   var old = document.getElementById('gdexmsMessagePanel');
   if (old) old.parentNode.removeChild(old);
   action = action || gdexmsCurrentAction || '';
   var report = ['gdexms ' + (window.gdexmsVersion || '') + ' ' + title,
                 'Time: ' + new Date().toISOString(),
                 'Page: ' + location.pathname,
                 'Action: ' + (action || '(none)'),
                 '',
                 String(text)].join('\n');

   var overlay = document.createElement('div');
   overlay.id = 'gdexmsMessagePanel';
   overlay.setAttribute('style', 'position:fixed; inset:0; z-index:10000; background:rgba(0,0,0,0.35);' +
      'display:flex; align-items:center; justify-content:center;');
   var box = document.createElement('div');
   box.setAttribute('role', 'alertdialog');
   box.setAttribute('aria-label', title);
   box.setAttribute('style', 'background:#fff; color:#111; width:min(640px, 92vw); border-radius:6px;' +
      'border:1px solid #8899bb; box-shadow:0 6px 24px rgba(0,0,0,0.3); padding:12px 16px; font-family:sans-serif;');

   var head = document.createElement('div');
   head.textContent = title;
   head.setAttribute('style', 'font-weight:bold; font-size:15px; margin-bottom:8px;');
   var body = document.createElement('pre');
   body.textContent = String(text);
   body.setAttribute('style', 'white-space:pre-wrap; word-break:break-word; max-height:50vh; overflow:auto;' +
      'margin:0 0 10px 0; padding:8px; background:#f4f6fb; border:1px solid #d4dae8; font-size:13px;');
   var note = document.createElement('div');
   note.textContent = 'Copy details includes the page, action, time and gdexms version.';
   note.setAttribute('style', 'font-size:12px; color:#555; margin-bottom:10px;');

   var buttons = document.createElement('div');
   buttons.setAttribute('style', 'display:flex; gap:8px; justify-content:flex-end;');
   var copyBtn = document.createElement('button');
   copyBtn.type = 'button';
   copyBtn.textContent = 'Copy details';
   var closeBtn = document.createElement('button');
   closeBtn.type = 'button';
   closeBtn.textContent = 'Close';
   buttons.appendChild(copyBtn);
   buttons.appendChild(closeBtn);

   box.appendChild(head);
   box.appendChild(body);
   box.appendChild(note);
   box.appendChild(buttons);
   overlay.appendChild(box);
   document.body.appendChild(overlay);

   function close() {
      document.removeEventListener('keydown', onKey);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
   }
   function onKey(e) { if (e.key === 'Escape') close(); }
   function copied(ok) {
      copyBtn.textContent = ok ? 'Copied' : 'Select the text and copy it';
   }
   function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = report;
      ta.setAttribute('style', 'position:absolute; left:-9999px;');
      box.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      box.removeChild(ta);
      copied(ok);
   }
   copyBtn.onclick = function() {
      if (navigator.clipboard && window.isSecureContext) {
         navigator.clipboard.writeText(report).then(function() { copied(true); }, fallbackCopy);
      } else {
         fallbackCopy();
      }
   };
   closeBtn.onclick = close;
   document.addEventListener('keydown', onKey);
   closeBtn.focus();
}
