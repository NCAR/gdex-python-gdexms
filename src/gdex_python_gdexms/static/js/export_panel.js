// gdexms Export popup: the Export button opens this panel to choose the file format
// (Excel, CSV, formatted text or JSON); Download fetches <page>?export=1&format=<fmt>.
// The last choice is remembered in the browser (localStorage gdexmsExportFormat).

function showExportPanel(btn) {
   var old = document.getElementById('gdexmsExportPanel');
   if (old) old.parentNode.removeChild(old);
   var url = btn.getAttribute('data-url');
   var formats = btn.getAttribute('data-formats').split('|').map(function(f) {
      var i = f.indexOf(':');
      return {value: f.slice(0, i), label: f.slice(i + 1)};
   });
   var saved = '';
   try { saved = localStorage.getItem('gdexmsExportFormat') || ''; } catch (e) {}
   if (!formats.some(function(f) { return f.value === saved; })) saved = formats[0].value;

   var overlay = document.createElement('div');
   overlay.id = 'gdexmsExportPanel';
   overlay.setAttribute('style', 'position:fixed; inset:0; z-index:10000; background:rgba(0,0,0,0.35);' +
      'display:flex; align-items:center; justify-content:center;');
   var box = document.createElement('div');
   box.setAttribute('role', 'dialog');
   box.setAttribute('aria-modal', 'true');
   box.setAttribute('aria-labelledby', 'gdexmsExportTitle');
   box.setAttribute('style', 'background:#fff; color:#111; width:min(360px, 92vw); border-radius:6px;' +
      'border:1px solid #8899bb; box-shadow:0 6px 24px rgba(0,0,0,0.3); padding:12px 16px; font-family:sans-serif;');

   var head = document.createElement('div');
   head.id = 'gdexmsExportTitle';
   head.textContent = 'Export';
   head.setAttribute('style', 'font-weight:bold; font-size:15px; margin-bottom:4px;');
   var note = document.createElement('div');
   note.textContent = 'All rows that match the current search, in the chosen format:';
   note.setAttribute('style', 'font-size:13px; color:#444; margin-bottom:8px;');

   var list = document.createElement('div');
   list.setAttribute('role', 'radiogroup');
   list.setAttribute('aria-labelledby', 'gdexmsExportTitle');
   list.setAttribute('style', 'margin:0 0 12px 4px; font-size:14px; line-height:1.9;');
   formats.forEach(function(f) {
      var label = document.createElement('label');
      label.setAttribute('style', 'display:block; cursor:pointer;');
      var radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'gdexmsExportFormat';
      radio.value = f.value;
      radio.checked = f.value === saved;
      radio.setAttribute('style', 'margin-right:6px;');
      radio.ondblclick = download;
      label.appendChild(radio);
      label.appendChild(document.createTextNode(f.label));
      list.appendChild(label);
   });

   var buttons = document.createElement('div');
   buttons.setAttribute('style', 'display:flex; gap:8px; justify-content:flex-end;');
   var okBtn = document.createElement('button');
   okBtn.type = 'button';
   okBtn.textContent = 'Download';
   var cancelBtn = document.createElement('button');
   cancelBtn.type = 'button';
   cancelBtn.textContent = 'Cancel';
   buttons.appendChild(okBtn);
   buttons.appendChild(cancelBtn);

   box.appendChild(head);
   box.appendChild(note);
   box.appendChild(list);
   box.appendChild(buttons);
   overlay.appendChild(box);
   document.body.appendChild(overlay);

   function close() {
      document.removeEventListener('keydown', onKey);
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      btn.focus();
   }
   function download() {
      var picked = list.querySelector('input:checked');
      var fmt = picked ? picked.value : saved;
      try { localStorage.setItem('gdexmsExportFormat', fmt); } catch (e) {}
      close();
      window.location = url + '?export=1&format=' + encodeURIComponent(fmt);
   }
   function onKey(e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); download(); }
   }
   okBtn.onclick = download;
   cancelBtn.onclick = close;
   overlay.onclick = function(e) { if (e.target === overlay) close(); };
   document.addEventListener('keydown', onKey);
   var checked = list.querySelector('input:checked');
   (checked || okBtn).focus();
}
