"""Export formats for the config-editor Export button: Excel, CSV, formatted text and JSON.

The editor hands over the column titles and the rows as text (the values the table shows,
after any per-column export function); each format turns them into a file body.
"""

import csv
import io
import json
import re

from openpyxl import Workbook
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.styles import Font
from openpyxl.utils import get_column_letter

EXPORT_TYPES = {
   'xlsx': ('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'Excel (.xlsx)'),
   'csv': ('text/csv', 'CSV (.csv)'),
   'txt': ('text/plain', 'Formatted text (.txt)'),
   'json': ('application/json', 'JSON (.json)'),
}

TAG_RE = re.compile(r'<[^>]*>')
BR_RE = re.compile(r'<br\s*/?>', re.I)
# a plain number (no leading zero, so ids such as 007 stay text) is stored as a number in Excel
NUMBER_RE = re.compile(r'-?(0|[1-9]\d{0,14})(\.\d+)?')


def plain_title(title):
   """A column heading without its HTML (a <br> becomes a space)."""
   return ' '.join(TAG_RE.sub('', BR_RE.sub(' ', title)).replace('&nbsp;', ' ').split())


def export_body(fmt, name, titles, rows):
   """The file body for format `fmt`; `titles` and `rows` are lists of text."""
   if fmt == 'xlsx':
      return xlsx_bytes(name, titles, rows)
   if fmt == 'txt':
      return text_body(titles, rows)
   if fmt == 'json':
      heads = [plain_title(t) for t in titles]
      doc = {'table': name, 'titles': heads, 'rows': [dict(zip(heads, r)) for r in rows]}
      return json.dumps(doc, indent=1, ensure_ascii=False) + '\n'
   return csv_body(titles, rows)


def csv_body(titles, rows):
   """The CSV the PHP editor wrote: every value quoted, line breaks dropped, CRLF."""
   def line(values):
      return ','.join('"' + v.replace('\r', '').replace('\n', '').replace('"', '""') + '"' for v in values)
   if not rows:
      return ''
   return '\r\n'.join([line(titles)] + [line(r) for r in rows]) + '\r\n'


def text_body(titles, rows):
   """Aligned columns; numeric columns right-aligned."""
   heads = [plain_title(t) for t in titles]
   body = [[v.replace('\r', '').replace('\n', ' ') for v in r] for r in rows]
   widths = [max([len(h)] + [len(r[i]) for r in body]) for i, h in enumerate(heads)]
   right = [bool(body) and all(NUMBER_RE.fullmatch(r[i]) or r[i] == '' for r in body)
            and any(r[i] for r in body) for i in range(len(heads))]
   def line(cells):
      return '  '.join(c.rjust(widths[i]) if right[i] else c.ljust(widths[i])
                       for i, c in enumerate(cells)).rstrip()
   out = [line(heads), line(['-' * w for w in widths])] + [line(r) for r in body]
   return '\n'.join(out) + '\n'


def xlsx_bytes(name, titles, rows):
   """A workbook: heading row bold and frozen, AutoFilter on, plain numbers as numbers."""
   wb = Workbook()
   ws = wb.active
   ws.title = re.sub(r'[\\/*?:\[\]]', '_', name)[:31] or 'export'
   heads = [plain_title(t) for t in titles]
   ws.append(heads)
   for cell in ws[1]:
      cell.font = Font(bold=True)
   widths = [len(h) for h in heads]
   for n, row in enumerate(rows, 2):
      for col, value in enumerate(row, 1):
         if NUMBER_RE.fullmatch(value):
            cell = ws.cell(row=n, column=col, value=float(value) if '.' in value else int(value))
         else:
            cell = ws.cell(row=n, column=col, value=ILLEGAL_CHARACTERS_RE.sub('', value))
            if value.startswith('='):
               cell.data_type = 's'   # database text, never a formula
         widths[col - 1] = max(widths[col - 1], len(value))
   for i, w in enumerate(widths):
      ws.column_dimensions[get_column_letter(i + 1)].width = min(w + 2, 60)
   ws.freeze_panes = 'A2'
   if heads:
      ws.auto_filter.ref = 'A1:{}{}'.format(get_column_letter(len(heads)), len(rows) + 1)
   buf = io.BytesIO()
   wb.save(buf)
   return buf.getvalue()
