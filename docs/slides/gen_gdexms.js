// GDEXMS and GDEX Usage Reports guide: generates gdexms_guide.pptx (edit this file, not the pptx).
// Chrome and helpers come from rda-python-dsquasar docs/slides/gen_dsquasar.js
// (NSF NCAR GDEX 2026 template); the art files in this folder come from there too.
// Needs pptxgenjs, react, react-dom, react-icons and sharp:
//   npm install pptxgenjs react react-dom react-icons sharp   (or NODE_PATH="$(npm root -g)")
//   node gen_gdexms.js
const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";           // 13.333 x 7.5
const W = 13.333, H = 7.5;

// ---- palette (NSF NCAR GDEX Brand template, 2026) ----
const INK   = "00357A";   // NSF NCAR dark blue - headers / strong text
const DEEP  = "0057C2";   // NSF NCAR medium blue - primary
const TEAL  = "0092DB";   // NSF NCAR link blue - secondary / links
const MID   = "011837";   // NSF NCAR deep navy - dark background
const AMBER   = "C25E00"; // Dark orange (from brand orange) - readable emphasis on light
const AMBERLT = "42C0FF"; // Bright cyan - accents on dark backgrounds
const MUTE  = "53565A";   // Cool Gray 11 - muted text
const LIGHT = "FFFFFF";
const TINT  = "DCEBF7";   // light blue - card tint
const TINT2 = "C7E4F5";   // deeper light blue tint
const LINE  = "A9D6F2";   // light blue hairline
const GREEN = "0097A7";   // NSF NCAR teal - accent on light
const MONO  = "Courier New";
const SERIF = "Poppins";  // brand font (headers) - embedded in official template
const SANS  = "Poppins";  // brand font (body) - embedded in official template
// ---- official NSF NCAR logos (from GDEX 2026 template) ----
const LOGO_COLOR = "nsf_ncar_logo_color.png"; // full-colour, for light backgrounds
const LOGO_WHITE = "nsf_ncar_logo_white.png"; // white text, for dark backgrounds
const LOGO_W = 2.05, LOGO_H = 0.56;           // aspect 1005:276
// ---- official GDEX lockup logos (from GDEX 2026 template) ----
const GDEX_COLOR = "gdex_lockup_color.png";   // full-colour, for light backgrounds
const GDEX_WHITE = "gdex_lockup_white.png";   // white text, for dark backgrounds
const GDEX_W = 1.9, GDEX_H = 0.96;            // aspect 1000:505
// ---- cover art from the template "Cover - Blue" layout (slideLayout2) ----
const COVER_EARTH = "cover_earth.jpg";        // GDEX Earth banner, cropped as in template
const COVER_BLUE  = "cover_blue.png";         // NCAR blue wave panel (transparent right edge)
// ---- interior background from the template "Bold Statement" layout (slideLayout4) ----
const INTERIOR_BG = "interior_bg.png";        // cyan wave lines over the dk2 blue field
// ---- interior background from the template content layouts (slideLayout3 / 8) ----
const INTERIOR_LIGHT = "interior_light.jpg";  // white field with faint wave art on the right
const DECK_NAME = "GDEXMS  \u2022  STAFF WEB APPS GUIDE";

// Chrome of the template interior content slides (slides 11 & 12 / slideLayout3, 8):
// white field with faint wave art, NSF NCAR logo top-right, GDEX lockup
// bottom-right, slide number and deck name bottom-left split by a short rule.
// The static part lives on masters so the artwork is embedded only once.
p.defineSlideMaster({
  title: "INTERIOR",
  background: { path: INTERIOR_LIGHT },
  objects: [
    { image: { path: LOGO_COLOR, x:10.59, y:0.44, w:2.07, h:0.57 } },
    { image: { path: GDEX_COLOR, x:11.61, y:6.70, w:1.05, h:0.53 } },
    { line:  { x:0.67, y:7.04, w:0, h:0.22, line:{ color:INK, width:0.75 } } },
  ],
});
// Same chrome without the bottom-right GDEX lockup, for slides whose content
// reaches into that corner (a partly covered logo looks worse than none).
p.defineSlideMaster({
  title: "INTERIOR_NG",
  background: { path: INTERIOR_LIGHT },
  objects: [
    { image: { path: LOGO_COLOR, x:10.59, y:0.44, w:2.07, h:0.57 } },
    { line:  { x:0.67, y:7.04, w:0, h:0.22, line:{ color:INK, width:0.75 } } },
  ],
});
// Same chrome on the blue field of the template "Bold Statement" layout,
// for the occasional dark content slide.
p.defineSlideMaster({
  title: "INTERIOR_DARK",
  background: { color: DEEP },
  objects: [
    { image: { path: INTERIOR_BG, x:0, y:0, w:W, h:H } },
    { image: { path: LOGO_WHITE, x:10.59, y:0.44, w:2.07, h:0.57 } },
    { image: { path: GDEX_WHITE, x:11.61, y:6.70, w:1.05, h:0.53 } },
    { line:  { x:0.67, y:7.04, w:0, h:0.22, line:{ color:LIGHT, width:0.75 } } },
  ],
});

let n = 0;
function foot(s, dark) {
  n++;
  const c = dark ? LIGHT : INK;
  s.addText(String(n), { x:0.28, y:7.05, w:0.4, h:0.3, fontFace:SANS,
    fontSize:9.5, bold:true, color:c, margin:0 });
  s.addText(DECK_NAME, { x:0.86, y:7.05, w:6, h:0.3, fontFace:SANS,
    fontSize:9.5, bold:true, color:c, margin:0 });
}
function kicker(s, txt, color) {
  s.addText(txt.toUpperCase(), { x:0.5, y:0.42, w:9, h:0.3, fontFace:SANS,
    fontSize:12, bold:true, color:color||TEAL, charSpacing:2, margin:0 });
}
function title(s, txt, fs) {
  s.addText(txt, { x:0.5, y:0.72, w:10.2, h:0.7, fontFace:SERIF,
    fontSize:fs||32, bold:true, color:INK, margin:0 });
}
// Chrome of the template "Interior - Bold Statement" layout (slideLayout4):
// blue field + cyan wave art, GDEX lockup top-left, NSF NCAR logo top-right,
// slide number and presentation name bottom-left split by a short white rule.
const BOLD_X = 1.67, BOLD_W = 10.0;   // template title-box left margin / width
function boldStatement(s) {
  s.background = { color: DEEP };
  s.addImage({ path: INTERIOR_BG, x:0, y:0, w:W, h:H });
  s.addImage({ path: GDEX_WHITE, x:0.67, y:0.40, w:1.12, h:0.57 });
  s.addImage({ path: LOGO_WHITE, x:10.59, y:0.43, w:2.07, h:0.57 });
  n++;
  s.addText(String(n), { x:0.28, y:7.05, w:0.4, h:0.3, fontFace:SANS,
    fontSize:9.5, bold:true, color:LIGHT, margin:0 });
  s.addShape(p.ShapeType.line, { x:0.67, y:7.04, w:0, h:0.22,
    line:{color:LIGHT, width:0.75} });
  s.addText(DECK_NAME, { x:0.86, y:7.05, w:6, h:0.3, fontFace:SANS,
    fontSize:9.5, bold:true, color:LIGHT, margin:0 });
}
function circ(s, x, y, d, fill, glyph, gcolor, gsize) {
  s.addShape(p.ShapeType.ellipse, { x,y,w:d,h:d, fill:{color:fill},
    line:{type:"none"} });
  s.addText(glyph, { x, y, w:d, h:d, align:"center", valign:"middle",
    fontFace:SANS, fontSize:gsize||16, bold:true, color:gcolor||LIGHT, margin:0 });
}
// dark code strip with monospace content
function code(s, x, y, w, h, txt, fs) {
  s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius:0.05,
    fill:{color:MID}, line:{type:"none"} });
  s.addText(txt, { x:x+0.14, y, w:w-0.28, h, fontFace:MONO, fontSize:fs||11,
    color:"0097A7", margin:0, valign:"middle", lineSpacingMultiple:1.0 });
}
// two-column reference table with a coloured header row
function reftable(s, x, y, w, colW, rows, hdr, hcolor, kcolor, fs) {
  const rr = [hdr.map(t => ({ text:t, options:{ bold:true, color:LIGHT,
    fill:{color:hcolor}, fontFace: t === hdr[0] ? MONO : SANS } }))];
  rows.forEach((r,i) => {
    const bg = i%2 ? TINT : LIGHT;
    rr.push(r.map((t,j) => ({ text:t, options:{ fill:{color:bg},
      fontFace: j===0 ? MONO : SANS, bold: j===0,
      color: j===0 ? (kcolor||DEEP) : INK } })));
  });
  s.addTable(rr, { x, y, w, colW, rowH:0.4, fontFace:SANS, fontSize:fs||12,
    valign:"middle", border:{type:"solid", color:LINE, pt:0.5},
    margin:[0,0.07,0,0.07] });
}


// ============================================================ icons
// Font Awesome glyphs rendered to white PNGs, set inside the template's coloured circles.
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
async function faPng(Comp) {
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: "#FFFFFF", size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}
function icirc(s, x, y, d, fill, img) {
  s.addShape(p.ShapeType.ellipse, { x, y, w:d, h:d, fill:{color:fill}, line:{type:"none"} });
  const pad = d * 0.26;
  s.addImage({ data:img, x:x+pad, y:y+pad, w:d-2*pad, h:d-2*pad });
}
function card(s, x, y, w, h, opts) {
  s.addShape(p.ShapeType.roundRect, Object.assign({ x, y, w, h, rectRadius:0.08,
    fill:{color:LIGHT}, line:{color:LINE, width:1},
    shadow:{type:"outer", color:"C3D7EE", blur:5, offset:2, angle:90, opacity:0.3} }, opts || {}));
}
function strip(s, x, y, w, h, runs, fs) {
  s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius:0.08, fill:{color:MID}, line:{type:"none"} });
  s.addText(runs, { x:x+0.22, y, w:w-0.44, h, fontFace:SANS, fontSize:fs||11.5, margin:0, valign:"middle" });
}

(async () => {
const IC = {
  gauge: await faPng(fa.FaTachometerAlt), table: await faPng(fa.FaTable), search: await faPng(fa.FaSearch),
  chart: await faPng(fa.FaChartBar), download: await faPng(fa.FaDownload), stop: await faPng(fa.FaStopwatch),
  list: await faPng(fa.FaListAlt), term: await faPng(fa.FaTerminal), db: await faPng(fa.FaDatabase),
  grid: await faPng(fa.FaThList), key: await faPng(fa.FaKey), sync: await faPng(fa.FaSyncAlt),
  life: await faPng(fa.FaLifeRing), user: await faPng(fa.FaUserShield),
};

// ============================================================ 1 TITLE ("Cover - Blue")
(() => {
  const s = p.addSlide(); s.background = { color: MID };
  s.addImage({ path: COVER_EARTH, x:3.37, y:0, w:9.96, h:H });
  s.addImage({ path: COVER_BLUE,  x:0,    y:0, w:9.50, h:H });
  s.addImage({ path: LOGO_WHITE, x:0.92, y:0.83, w:4.15, h:1.14 });
  s.addImage({ path: GDEX_WHITE, x:9.02, y:0.79, w:2.42, h:1.22 });
  s.addShape(p.ShapeType.rect, { x:0, y:2.47, w:0.23, h:3.75, fill:{color:"FAA119"}, line:{type:"none"} });
  const TX = 1.01, TW = 5.5;
  s.addText("UPDATED DECEMBER 2026", { x:TX, y:2.19, w:TW, h:0.3,
    fontFace:SANS, fontSize:11, bold:true, color:LIGHT, charSpacing:1, margin:0 });
  s.addText("GDEXMS and GDEX Usage Reports", {
    x:TX, y:2.55, w:TW, h:1.85, fontFace:SERIF, fontSize:29, bold:true,
    color:LIGHT, lineSpacingMultiple:0.95, margin:0, valign:"top" });
  s.addText("Sign in once \u2192 manage GDEXDB \u2192 run usage reports, on CIRRUS", {
    x:TX, y:4.45, w:TW, h:0.4, fontFace:SANS, fontSize:13, bold:true, color:LIGHT, margin:0 });
  s.addShape(p.ShapeType.line, { x:TX, y:5.01, w:0.88, h:0, line:{color:AMBERLT, width:3} });
  s.addText("Zaihua Ji", { x:TX, y:5.28, w:TW, h:0.35, fontFace:SANS,
    fontSize:16, bold:true, color:LIGHT, margin:0 });
  s.addText("Software Engineer  \u2022  zji@ucar.edu", { x:TX, y:5.63, w:TW, h:0.35,
    fontFace:SANS, fontSize:16, color:LIGHT, margin:0 });
  s.addText("STAFF DASHBOARD \u2022 CONFIGURATION EDITOR \u2022 LOGS \u2022 USAGE REPORTS", {
    x:TX, y:6.08, w:TW, h:0.5, fontFace:SANS, fontSize:9.5, color:LIGHT, lineSpacingMultiple:1.1, margin:0 });
  s.addText("Both apps run at gdexms.k8s.ucar.edu and read GDEXDB through rda_python_common, like the command-line tools.", {
    x:TX, y:6.80, w:TW, h:0.45, fontFace:SANS, fontSize:7, italic:true, color:LIGHT, lineSpacingMultiple:1.1, margin:0 });
  s.addNotes("Two small web apps for GDEX staff at gdexms.k8s.ucar.edu: GDEXMS (dashboard, configuration editor, logs) and the usage reports at /metrics.");
})();

// ============================================================ 2 OVERVIEW
(() => {
  const s = p.addSlide({ masterName:"INTERIOR" });
  kicker(s, "Overview", TEAL); title(s, "What Are GDEXMS and the Usage Reports?", 27);
  s.addText([
    { text:"GDEXMS", options:{ bold:true, color:DEEP } },
    { text:" is the staff web app at ", options:{} },
    { text:"gdexms.k8s.ucar.edu", options:{ bold:true, color:DEEP, fontFace:MONO } },
    { text:": a dashboard, the GDEXDB configuration editor and a logs page. The ", options:{} },
    { text:"usage reports", options:{ bold:true, color:DEEP } },
    { text:" at ", options:{} },
    { text:"/metrics", options:{ bold:true, color:DEEP, fontFace:MONO } },
    { text:" run the view*usage tools as web forms.", options:{} },
  ], { x:0.5, y:1.62, w:5.3, h:1.9, fontFace:SANS, fontSize:15, color:INK,
       lineSpacingMultiple:1.12, margin:0, valign:"top" });
  s.addShape(p.ShapeType.roundRect, { x:0.5, y:3.65, w:5.3, h:2.95, rectRadius:0.1,
    fill:{color:TINT}, line:{color:LINE, width:1} });
  s.addShape(p.ShapeType.rect, { x:0.5, y:3.65, w:0.12, h:2.95, fill:{color:DEEP}, line:{type:"none"} });
  s.addText("One address, one sign-in", { x:0.8, y:3.82, w:4.85, h:0.4, fontFace:SANS,
    bold:true, fontSize:14.5, color:DEEP, margin:0 });
  s.addShape(p.ShapeType.line, { x:0.8, y:4.24, w:4.68, h:0, line:{color:LINE, width:1} });
  const gbul = { indent:15, code:"2022", color:DEEP };
  s.addText([
    { text:"Staff sign in with their UCAR account; a current ", options:{ bullet:gbul } },
    { text:"dssgrp", options:{ fontFace:MONO, bold:true, color:DEEP } },
    { text:" record is required.", options:{ breakLine:true } },
    { text:"The reports reuse the GDEXMS sign-in; they have none of their own.", options:{ bullet:gbul, breakLine:true } },
    { text:"Both read GDEXDB with ", options:{ bullet:gbul } },
    { text:"rda_python_common", options:{ fontFace:MONO, bold:true, color:DEEP } },
    { text:", like the command-line tools.", options:{ breakLine:true } },
    { text:"Every editor change is logged with the login.", options:{ bullet:gbul } },
  ], { x:0.8, y:4.36, w:4.8, h:2.1, fontFace:SANS, fontSize:12, color:INK,
       lineSpacingMultiple:1.06, paraSpaceAfter:7, margin:0, valign:"top" });
  const caps = [
    [IC.gauge, "Dashboard", "your requests, flags and dscheck jobs"],
    [IC.table, "Config Editor", "28 GDEXDB table pages"],
    [IC.search, "Logs", "record changes and errors, 45 days"],
    [IC.chart, "Usage Reports", "9 view*usage tools as forms"],
    [IC.download, "Downloads", "Excel, CSV, text or JSON: all, page or filtered"],
    [IC.stop, "Limits", "big queries stop and cancel in GDEXDB"],
  ];
  const gx0=6.25, gy0=1.65, cw=3.35, ch=1.55, gapx=0.25, gapy=0.2;
  caps.forEach((c,i)=>{
    const col=i%2, row=Math.floor(i/2);
    const x=gx0+col*(cw+gapx), y=gy0+row*(ch+gapy);
    card(s, x, y, cw, ch, { shadow:{type:"outer", color:"C3D7EE", blur:5, offset:2, angle:90, opacity:0.35} });
    icirc(s, x+0.22, y+0.24, 0.62, i%2?TEAL:DEEP, c[0]);
    s.addText(c[1], { x:x+1.0, y:y+0.22, w:cw-1.15, h:0.4, fontFace:SANS, bold:true, fontSize:15, color:INK, margin:0, valign:"middle" });
    s.addText(c[2], { x:x+1.0, y:y+0.66, w:cw-1.15, h:0.78, fontFace:SANS, fontSize:12, color:MUTE, margin:0, valign:"top", lineSpacingMultiple:1.05 });
  });
  foot(s);
  s.addNotes("GDEXMS is the Flask port of the old PHP configuration editor plus a staff dashboard and a logs page. The usage reports run the same view*usage tools staff use on the command line.");
})();

// ============================================================ 3 ARCHITECTURE
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "How it works", TEAL); title(s, "How a Page Request Travels");
  function box(t, sub, x, y, w, h, fill, fg, subc, border) {
    s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius:0.1, fill:{color:fill},
      line: border ? {color:border, width:1.5} : {type:"none"} });
    s.addText([{ text:t, options:{ bold:true, fontSize:15, breakLine:true } }, { text:sub, options:{ fontSize:11, color:subc } }],
      { x, y, w, h, fontFace:SANS, color:fg, align:"center", valign:"middle", margin:0.05 });
  }
  function arrow(x1, y1, x2, y2, col, dash) {
    s.addShape(p.ShapeType.line, { x:Math.min(x1,x2), y:Math.min(y1,y2), w:Math.abs(x2-x1)||0.001, h:Math.abs(y2-y1)||0.001,
      flipV: y2 < y1, line:{ color:col||MUTE, width:1.75, endArrowType:"triangle", dashType:dash||"solid" } });
  }
  box("Browser", "UCAR network or VPN", 0.5, 3.15, 2.0, 1.1, TINT, INK, MUTE, LINE);
  box("Traefik ingress", "gdexms.k8s.ucar.edu", 3.1, 3.15, 2.35, 1.1, TINT, INK, MUTE, LINE);
  box("GDEXMS", "/  \u2022  2 pods", 6.3, 1.75, 2.5, 1.1, DEEP, LIGHT, "D5E8FA");
  box("Usage Reports", "/metrics  \u2022  2 pods", 6.3, 4.55, 2.5, 1.1, DEEP, LIGHT, "D5E8FA");
  box("Entra ID", "UCAR sign-in", 9.85, 1.75, 2.95, 1.1, TINT, INK, MUTE, LINE);
  box("GDEXDB", "rda-db; reports read pgdb02", 9.85, 3.15, 2.95, 1.1, MID, LIGHT, "C3D7EE");
  arrow(2.5, 3.7, 3.1, 3.7);
  arrow(5.45, 3.45, 6.3, 2.45);
  arrow(5.45, 3.95, 6.3, 4.95);
  arrow(8.8, 2.3, 9.85, 2.3);
  arrow(8.8, 2.6, 9.85, 3.45);
  arrow(8.8, 5.0, 9.85, 3.95);
  arrow(7.55, 4.55, 7.55, 2.85, AMBER, "dash");
  s.addText("ForwardAuth: \u201cis this a signed-in GDEX specialist?\u201d", { x:7.7, y:3.25, w:2.0, h:0.95,
    fontFace:SANS, fontSize:10.5, italic:true, bold:true, color:AMBER, margin:0, valign:"middle" });
  strip(s, 0.5, 6.0, 10.9, 0.6, [
    { text:"Same library as the command line.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Both apps reach GDEXDB through rda_python_common, so a query on the web is the query the tools run.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("Every request goes to the CIRRUS Traefik ingress. Paths under /metrics go to the usage-reports pod, but first Traefik asks GDEXMS whether the browser is signed in (ForwardAuth, the dashed arrow). Everything else goes to the two GDEXMS pods, which sign people in with Entra ID.");
})();

// ============================================================ 3a TWO PODS PER APP
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "How it works", TEAL); title(s, "Two Pods per App");
  s.addText("A pod is one running copy of the app's image. In it, gunicorn (the web server) runs the Flask app in 2 worker processes, one request each at a time. Each app keeps two pods, so one is always serving.", {
    x:0.5, y:1.6, w:12.35, h:0.62, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top" });
  // Service -> two pods
  s.addShape(p.ShapeType.roundRect, { x:0.5, y:2.35, w:5.9, h:0.62, rectRadius:0.08, fill:{color:MID}, line:{type:"none"} });
  s.addText([{ text:"Service  ", options:{ bold:true, color:LIGHT } }, { text:"spreads requests over the ready pods", options:{ color:"C3D7EE" } }],
    { x:0.5, y:2.35, w:5.9, h:0.62, fontFace:SANS, fontSize:12.5, align:"center", valign:"middle", margin:0 });
  [["Pod A", 0.5], ["Pod B", 3.6]].forEach(([t, x]) => {
    s.addShape(p.ShapeType.line, { x:x+1.4, y:2.97, w:0.001, h:0.36, line:{ color:MUTE, width:1.5, endArrowType:"triangle" } });
    s.addShape(p.ShapeType.roundRect, { x, y:3.35, w:2.8, h:0.95, rectRadius:0.08, fill:{color:DEEP}, line:{type:"none"} });
    s.addText([{ text:t, options:{ bold:true, fontSize:14, breakLine:true } },
               { text:"gunicorn, 2 workers  \u2022  /healthz", options:{ fontSize:10.5, color:"D5E8FA" } }],
      { x, y:3.35, w:2.8, h:0.95, fontFace:SANS, color:LIGHT, align:"center", valign:"middle", margin:0 });
  });
  code(s, 0.5, 4.5, 5.9, 1.25,
    "replicaCount: 2                 # values.yaml\n" +
    "strategy: RollingUpdate\n" +
    "  maxSurge: 1                   # start a new pod first\n" +
    "  maxUnavailable: 0             # never fewer than 2 ready\n" +
    "readinessProbe: /healthz every 10 s", 11);
  const rows = [
    [IC.sync, DEEP, "Releases without downtime", "Argo CD starts one new pod; only when its /healthz answers does an old pod stop. Then the second, the same way."],
    [IC.life, TEAL, "A pod fails, the other answers", "Kubernetes restarts a pod that stops answering /healthz, or starts a new one elsewhere if its node goes away."],
    [IC.key, GREEN, "Nothing kept in one pod", "Either pod may get your next click: the session is a signed cookie (the same FLASK_SECRET_KEY on both), and the data is in GDEXDB."],
  ];
  rows.forEach(([ic, col, hd, bd], i) => {
    const y = 2.35 + i * 1.17;
    card(s, 6.85, y, 6.0, 1.05);
    icirc(s, 7.05, y+0.22, 0.6, col, ic);
    s.addText(hd, { x:7.85, y:y+0.1, w:4.85, h:0.32, fontFace:SANS, bold:true, fontSize:13, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:7.85, y:y+0.42, w:4.85, h:0.58, fontFace:SANS, fontSize:10.5, color:MUTE, margin:0, valign:"top" });
  });
  strip(s, 0.5, 6.0, 12.35, 0.6, [
    { text:"Which pod answered?  ", options:{ bold:true, color:AMBERLT } },
    { text:"/healthz and /tools/whoami return \u201cpod\u201d; the Logs page shows both pods' output; kubectl -n rda get pods lists them.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("gunicorn is the web server inside each pod: it listens on port 8080 and runs the Flask app through WSGI. Its master process starts the workers and replaces any that crash or hang; each worker is a separate Python process that handles one request at a time. Flask's own server is for development only. Both charts set replicaCount: 2. Each pod runs gunicorn with 2 sync workers (rda_python_common keeps one database connection per process and is not thread-safe), so each app handles up to 4 requests at once. Worker timeout: 30 s for GDEXMS, 300 s for the reports, above their own 240 s report limit so the app's clean message wins. Limits per pod: GDEXMS 512M / 1 CPU, reports 2G / 1 CPU. The rollout needs one spare pod slot under the rda namespace's pod quota. Pod names change with every rollout, e.g. gdex-metrics-<hash>-<suffix>.");
})();

// ============================================================ 4 SIGN-IN
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "How it works", TEAL); title(s, "One Sign-In, Checked on Every Page");
  s.addText("Sign-in belongs to GDEXMS alone. The usage reports never see a password: Traefik asks GDEXMS about each request and passes the login along.", {
    x:0.5, y:1.6, w:10.0, h:0.62, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top", lineSpacingMultiple:1.1 });
  code(s, 0.5, 2.35, 12.35, 0.5, "X-Gdexms-User: <login>            # set by Traefik on every /metrics request", 13.5);
  const steps = [
    ["1", "Sign in", "With your own UCAR account through Entra ID.", DEEP],
    ["2", "Staff check", "GDEXMS needs a current dssgrp record for the login (and the Entra group, if one is set).", TEAL],
    ["3", "Session", "The browser keeps a signed GDEXMS session cookie; both GDEXMS pods share the signing key.", GREEN],
    ["4", "Usage reports", "Traefik calls GDEXMS /auth/check for each /metrics request; signed out, you are sent to sign in and back.", AMBER],
  ];
  let sy = 3.05;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:12.35, h:0.6, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.08, 0.44, col, num, LIGHT, 13);
    s.addText(hd, { x:1.28, y:sy, w:1.85, h:0.6, fontFace:SANS, bold:true, fontSize:12.5, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:3.15, y:sy, w:9.5, h:0.6, fontFace:SANS, fontSize:11, color:MUTE, margin:0, valign:"middle" });
    sy += 0.68;
  });
  strip(s, 0.5, sy+0.1, 10.9, 0.6, [
    { text:"The header cannot be faked.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Traefik replaces any X-Gdexms-User a browser sends, and the reports pod is reachable only through the ingress.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("Entra ID proves who you are; GDEXMS then requires a current specialist record in dssdb.dssgrp. For /metrics, Traefik's ForwardAuth middleware calls GDEXMS /auth/check and passes X-Gdexms-User.");
})();

// ============================================================ 4t TRAEFIK REQUEST FLOW
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "How it works", TEAL); title(s, "Inside Traefik: One /metrics Request");
  s.addText([{ text:"Traefik: ", options:{ bold:true, color:TEAL } },
    { text:"the CIRRUS web proxy that receives every request for gdexms.k8s.ucar.edu and passes it to the right app.", options:{ color:INK } }],
    { x:0.5, y:1.5, w:12.35, h:0.34, fontFace:SANS, fontSize:12.5, margin:0, valign:"middle" });
  s.addText([{ text:"Ingress: ", options:{ bold:true, color:TEAL } },
    { text:"a Kubernetes rule \u201chost + path \u2192 Service\u201d. Ours: / \u2192 GDEXMS, /metrics \u2192 reports; the more specific path wins.", options:{ color:INK } }],
    { x:0.5, y:1.84, w:12.35, h:0.34, fontFace:SANS, fontSize:12.5, margin:0, valign:"middle" });
  const lanes = [
    ["Browser", "UCAR network or VPN", 1.7, TINT, INK, MUTE],
    ["Traefik", "traefik-internal", 4.85, MID, LIGHT, "C3D7EE"],
    ["GDEXMS", "/auth/check", 8.0, DEEP, LIGHT, "D5E8FA"],
    ["Usage Reports", "/metrics pod", 11.15, DEEP, LIGHT, "D5E8FA"],
  ];
  const top = 2.32, bot = 5.72;
  lanes.forEach(([t, sub, cx, fill, fg, subc]) => {
    s.addShape(p.ShapeType.line, { x:cx, y:top+0.55, w:0.001, h:bot-top-0.55, line:{ color:LINE, width:1.25, dashType:"dash" } });
    s.addShape(p.ShapeType.roundRect, { x:cx-1.2, y:top, w:2.4, h:0.58, rectRadius:0.08, fill:{color:fill}, line:{type:"none"} });
    s.addText([{ text:t, options:{ bold:true, fontSize:13, breakLine:true } }, { text:sub, options:{ fontSize:9.5, color:subc } }],
      { x:cx-1.2, y:top, w:2.4, h:0.58, fontFace:SANS, color:fg, align:"center", valign:"middle", margin:0 });
  });
  function msg(x1, x2, y, label, col, dash) {
    s.addShape(p.ShapeType.line, { x:Math.min(x1,x2), y, w:Math.abs(x2-x1), h:0.001, flipH: x2 < x1,
      line:{ color:col||INK, width:1.75, endArrowType:"triangle", dashType:dash||"solid" } });
    const lw = label.length * 0.078 + 0.25;     // white label box sized to the text, so it masks the lifelines
    s.addText(label, { x:(x1+x2)/2 - lw/2, y:y-0.33, w:lw, h:0.27, fontFace:SANS, fontSize:10.5, bold:true,
      color:col||INK, align:"center", valign:"middle", margin:0, fill:{color:LIGHT} });
  }
  const [B, T, G, R] = lanes.map(l => l[2]);
  msg(B, T, 3.24, "1  Open /metrics/all");
  s.addShape(p.ShapeType.roundRect, { x:T-1.45, y:3.36, w:2.9, h:0.44, rectRadius:0.06, fill:{color:TINT}, line:{color:TEAL, width:1} });
  s.addText("2  Route: /metrics; check the sign-in first", { x:T-1.4, y:3.36, w:2.8, h:0.44,
    fontFace:SANS, fontSize:9.5, bold:true, color:INK, align:"center", valign:"middle", margin:0 });
  msg(T, G, 4.22, "3  Is this person signed in?", AMBER);
  msg(G, T, 4.67, "4  Yes: <login>", AMBER, "dash");
  msg(T, R, 5.12, "5  The request, with the login attached", GREEN);
  msg(R, B, 5.57, "6  The report page", MUTE, "dash");
  strip(s, 0.5, 5.9, 12.35, 0.62, [
    { text:"Signed out?  ", options:{ bold:true, color:AMBERLT } },
    { text:"At step 4 GDEXMS says no: the browser is sent to sign in, then back to the page. The reports never see the request.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("Step 1: TLS ends at Traefik with the certificate incommon-cert-gdexms; inside the cluster it is plain HTTP. Step 2: Traefik merges every Ingress for gdexms.k8s.ucar.edu into routers; the more specific (longer) matching path wins, so /metrics/all goes to the metrics Ingress, whose annotation router.middlewares: rda-gdexms-auth@kubernetescrd adds the ForwardAuth step. Step 3: Traefik calls http://gdexms.rda.svc.nwc1.local:8080/auth/check with the browser's cookie and the original URI. Step 4: any 2xx lets the request through, and Traefik copies the authResponseHeaders (X-Gdexms-User) onto it. GDEXMS's own pages on / do not use the middleware; GDEXMS checks its session itself.");
})();

// ============================================================ 4a ACCESS: TWO GATES
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Access", TEAL); title(s, "Who Can Sign In: Two Gates");
  s.addText("A UCAR account is not enough. GDEXMS lets a login in only when it passes both gates, and the reports inherit that.", {
    x:0.5, y:1.6, w:10.0, h:0.5, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top" });
  const gates = [
    { c:DEEP, ic:IC.user, t:"1  UCAR group gdexms-users", sub:"Entra ID security group",
      pts:["Its object ID is OIDC_ALLOWED_GROUP in the Helm values; Entra sends it in the token's groups claim",
           "Owners: Zaihua Ji, Tom Cram, Riley Conroy",
           "Kept in step with dssgrp: all C specialists are being added by a Service Desk ticket; add or remove others the same way until owners can edit it"] },
    { c:GREEN, ic:IC.table, t:"2  GDEXDB dssdb.dssgrp", sub:"GDEX specialist record",
      pts:["A row whose logname is the UCAR login, with stat_flag C (Currently Active GDEX Specialist)",
           "A (active but not in GDEX) and I (inactive) are refused",
           "Edit it in the Configuration Editor: GDEXDB \u2192 Specialist; the name shown comes from this row"] },
  ];
  gates.forEach((g, i) => {
    const x = 0.5 + i * 6.25, y = 2.25, w = 6.0, h = 3.15;
    card(s, x, y, w, h);
    s.addShape(p.ShapeType.rect, { x, y, w, h:0.14, fill:{color:g.c}, line:{type:"none"} });
    icirc(s, x+0.3, y+0.4, 0.66, g.c, g.ic);
    s.addText(g.t, { x:x+1.15, y:y+0.36, w:w-1.35, h:0.42, fontFace:SANS, bold:true, fontSize:16.5, color:INK, margin:0, valign:"middle" });
    s.addText(g.sub, { x:x+1.15, y:y+0.78, w:w-1.35, h:0.3, fontFace:SANS, fontSize:11.5, color:g.c, bold:true, margin:0 });
    s.addText(g.pts.map((t, j) => ({ text:t, options:{ bullet:{ indent:15, code:"2022", color:g.c }, breakLine: j < g.pts.length - 1 } })),
      { x:x+0.3, y:y+1.3, w:w-0.6, h:1.75, fontFace:SANS, fontSize:12, color:INK, paraSpaceAfter:6, margin:0, valign:"top", lineSpacingMultiple:1.05 });
  });
  code(s, 0.5, 5.65, 10.9, 0.55,
    "SELECT logname, fstname, lstname FROM dssdb.dssgrp WHERE logname = <login> AND stat_flag = 'C'", 12);
  foot(s);
  s.addNotes("gdexms-users object ID 5bbe939c-b1b3-4819-b66f-0ed98c06623d. Group owners cannot edit membership yet because of a bug in UCAR IT's group-management (Fischer Identity) system; IT (HELP-64267) asked for Service Desk tickets until it is fixed. A ticket has been submitted to add every dssgrp record with stat_flag C to gdexms-users, so the two gates hold the same people. If a user is in more than 200 groups Entra leaves the groups claim out; the fix is an app role, which gdexms also accepts. The dssgrp check replaced the PHP editor's check, which accepted any dssgrp row.");
})();

// ============================================================ 4b ACCESS: SIGN-IN STEPS
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Access", TEAL); title(s, "Signing In, Step by Step");
  const steps = [
    ["1", "Entra ID", "From the NCAR network or the UCAR VPN, /login sends you to Microsoft Entra ID; Authlib checks the token.", DEEP],
    ["2", "UCAR login", "The preferred_username claim must be <login>@ucar.edu; <login> is the GDEX logname from then on.", TEAL],
    ["3", "Group gate", "The token's groups (or roles) claim must hold gdexms-users.", GREEN],
    ["4", "dssgrp gate", "dssdb.dssgrp must have a current (C) row for <login>.", AMBER],
    ["5", "Session", "A signed session cookie for 12 hours; the login names record locks and the change log.", DEEP],
  ];
  let sy = 1.65;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:12.35, h:0.6, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.08, 0.44, col, num, LIGHT, 13);
    s.addText(hd, { x:1.28, y:sy, w:1.85, h:0.6, fontFace:SANS, bold:true, fontSize:12.5, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:3.15, y:sy, w:9.5, h:0.6, fontFace:SANS, fontSize:11.5, color:MUTE, margin:0, valign:"middle" });
    sy += 0.68;
  });
  code(s, 0.5, sy+0.08, 12.35, 0.62,
    "403  You are not in the gdexms access group. Ask a GDEX group owner to add you.\n" +
    "403  <login> is not a current GDEX specialist (dssdb.dssgrp).", 11);
  strip(s, 0.5, sy+0.9, 10.9, 0.62, [
    { text:"Gates are checked at sign-in.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Removing someone takes effect at their next sign-in (at most 12 hours). A new specialist needs both: the group ticket and a C row.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("A failed gate clears the session and shows the reason. Sign-out (/logout) clears the session at once. GDEXMS_DEV_USER bypasses sign-in only for local development, when OIDC_CLIENT_ID is unset; it is ignored on CIRRUS.");
})();

// ============================================================ 4c ACCESS: ADD A NEW MEMBER
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Access", TEAL); title(s, "Giving a New Member Access");
  const steps = [
    ["1", "Add the dssgrp row", "A signed-in specialist opens Configuration Editor \u2192 GDEXDB \u2192 Specialist \u2192 Add A Specialist, with Status C", GREEN],
    ["2", "Ask for the group", "A gdexms-users owner (Zaihua Ji, Tom Cram, Riley Conroy) files a UCAR IT Service Desk ticket: add <login> to gdexms-users", DEEP],
    ["3", "Wait for IT", "The member is in the group once IT closes the ticket; Entra puts it in the next sign-in token", TEAL],
    ["4", "Sign in", "Off the NCAR secure network, connect the UCAR VPN first; open gdexms.k8s.ucar.edu in a fresh window", AMBER],
  ];
  let sy = 1.65;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:7.3, h:0.95, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.25, 0.45, col, num, LIGHT, 13);
    s.addText(hd, { x:1.3, y:sy+0.08, w:6.3, h:0.32, fontFace:SANS, bold:true, fontSize:13, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:1.3, y:sy+0.4, w:6.35, h:0.5, fontFace:SANS, fontSize:11.5, color:MUTE, margin:0, valign:"top" });
    sy += 1.05;
  });
  s.addText("Add A Specialist (dssdb.dssgrp)", { x:8.2, y:1.65, w:4.65, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:DEEP, margin:0 });
  code(s, 8.2, 2.05, 4.65, 2.2,
    "logname     <UCAR login>  required\n" +
    "lstname     Last name     required\n" +
    "fstname     First name    required\n" +
    "stat_flag   C             default\n" +
    "role        S             default\n" +
    "email_flag  N             Y: weekly email\n" +
    "userno      optional", 12);
  bullets(s, 8.2, 4.45, 4.65, 1.4, [
    "Either step 1 or 2 can come first; access starts when both are done",
    "The name GDEXMS shows comes from this row",
    { text:"Check the members: gdexms-users in My Groups (myaccount.microsoft.com)",
      options:{ hyperlink:{ url:"https://myaccount.microsoft.com/groups/5bbe939c-b1b3-4819-b66f-0ed98c06623d" } } },
  ], 11.5);
  strip(s, 0.5, 5.95, 12.35, 0.6, [
    { text:"Removing someone.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Set the row's Status to I (or A) and have an owner file a ticket to drop the group; an open session lasts at most 12 hours.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("A new member cannot add themselves: someone who already passes both gates enters the dssgrp row. If the sign-in is refused, the 403 message names the gate that failed: 'not in the gdexms access group' means step 2 or 3 is not done; 'not a current GDEX specialist' means the row is missing or its Status is not C. A member refused earlier should sign out of Microsoft or use a private window so a new token is issued. Service Desk tickets are needed until UCAR IT's group-management fix lets owners edit membership themselves.");
})();

// ------------------------------------------------------------ live-demo cue slide: dark, numbered clicks with live links
function demoSlide(num, ttl, sub, steps, notes) {
  const s = p.addSlide(); boldStatement(s);
  s.addText("LIVE DEMO  \u2022  " + num + " OF 4", { x:BOLD_X, y:1.16, w:8, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:AMBERLT, charSpacing:2, margin:0 });
  s.addText(ttl, { x:BOLD_X, y:1.54, w:BOLD_W, h:0.8, fontFace:SERIF, bold:true, fontSize:40, color:LIGHT, margin:0 });
  s.addText(sub, { x:BOLD_X, y:2.38, w:BOLD_W, h:0.4, fontFace:SANS, fontSize:14, color:"D5E8FA", margin:0 });
  let y = 2.98;
  steps.forEach(([act, show, url], i) => {
    s.addShape(p.ShapeType.roundRect, { x:BOLD_X, y, w:BOLD_W, h:0.66, rectRadius:0.08, fill:{color:INK}, line:{color:"2C6FB8", width:1} });
    circ(s, BOLD_X+0.16, y+0.11, 0.44, AMBERLT, String(i+1), INK, 14);
    s.addText(act, { x:BOLD_X+0.78, y, w:url ? 4.95 : 9.0, h:0.66, fontFace:SANS, fontSize:13, color:LIGHT, margin:0, valign:"middle" });
    if (url) {
      // plain amber text with a clear clickable shape on top: a linked run (or a linked text box, once
      // Keynote or Google Slides imports it) is drawn in the theme's dark link colour on this dark slide
      s.addText(show + "  \u2197", { x:BOLD_X+5.85, y, w:4.0, h:0.66, fontFace:MONO, fontSize:11, bold:true, color:AMBERLT,
        margin:0, valign:"middle" });
      s.addShape(p.ShapeType.rect, { x:BOLD_X+5.75, y, w:4.2, h:0.66, fill:{color:INK, transparency:100},
        line:{type:"none"}, hyperlink:{ url, tooltip:url } });
    }
    y += 0.76;
  });
  s.addText("Google Meet: present your entire screen, not a tab. Click a link to open it; \u2318-Tab back to the slides.", {
    x:BOLD_X, y:y+0.05, w:BOLD_W, h:0.35, fontFace:SANS, fontSize:11, italic:true, color:"9FC3E8", margin:0 });
  s.addNotes(notes);
}

// ============================================================ DEMO 1: SIGN IN
demoSlide(1, "Sign In and the Two Gates", "UCAR VPN on if off site. Shows the Entra sign-in, both gates, and the login GDEXMS sees.", [
  ["Open GDEXMS; Entra ID asks you to sign in", "gdexms.k8s.ucar.edu", "https://gdexms.k8s.ucar.edu/"],
  ["See the login Traefik passes to the apps", "/tools/whoami", "https://gdexms.k8s.ucar.edu/tools/whoami"],
  ["Find your C row: Configuration Editor \u2192 GDEXDB \u2192 Specialist", "/config-editor/", "https://gdexms.k8s.ucar.edu/config-editor/"],
  ["The gdexms-users members, in My Groups", "My Groups: gdexms-users", "https://myaccount.microsoft.com/groups/5bbe939c-b1b3-4819-b66f-0ed98c06623d"],
], "Sign in once before the talk so step 1 is quick, or use a private window to show the full Entra page. /tools/whoami shows x_gdexms_user (the header Traefik passes to apps such as /metrics), session_user and the pod that answered. Open the Specialist page only to look; do not save. If the VPN or Entra fails, go back to slides 7 to 9.");

// ============================================================ 5 GDEXMS PAGES
(() => {
  const s = p.addSlide({ masterName:"INTERIOR" });
  kicker(s, "GDEXMS", TEAL); title(s, "Dashboard, Editor and Logs");
  const cards = [
    { c:DEEP, ic:IC.gauge, t:"Staff Dashboard",
      d:"Your data requests with their status, flags for requests that need a look, and your dscheck jobs. Read-only.",
      cmd:"/            # your requests\n/?who=all    # every specialist", link:"gdexms.k8s.ucar.edu/" },
    { c:GREEN, ic:IC.table, t:"Configuration Editor",
      d:"28 table pages for dsarch, dscheck, dsrqst, dsupdt and users: the screens of the old PHP editor.",
      cmd:"/config-editor/<page>.php\n# Export: pick Excel, CSV,\n#   text or JSON in a popup", link:"gdexms.k8s.ucar.edu/config-editor/" },
    { c:AMBER, ic:IC.search, t:"Logs",
      d:"GDEXMS output kept 45 days in CIRRUS Loki. Filter by record changes, errors, login or text.",
      cmd:"/logs\n# no Grafana account needed", link:"gdexms.k8s.ucar.edu/logs" },
  ];
  const y0=1.85, cw=3.94, ch=3.9, gapx=0.26;
  cards.forEach((c,i)=>{
    const x=0.5+i*(cw+gapx);
    card(s, x, y0, cw, ch);
    s.addShape(p.ShapeType.rect, { x, y:y0, w:cw, h:0.14, fill:{color:c.c}, line:{type:"none"} });
    icirc(s, x+0.3, y0+0.42, 0.62, c.c, c.ic);
    s.addText(c.t, { x:x+1.05, y:y0+0.42, w:cw-1.25, h:0.62, fontFace:SANS, bold:true, fontSize:16, color:INK, margin:0, valign:"middle" });
    s.addText(c.d, { x:x+0.3, y:y0+1.24, w:cw-0.6, h:0.9, fontFace:SANS, fontSize:12, color:MUTE, margin:0, valign:"top", lineSpacingMultiple:1.08 });
    code(s, x+0.3, y0+2.2, cw-0.6, 0.82, c.cmd, 10.5);
    s.addShape(p.ShapeType.line, { x:x+0.3, y:y0+ch-0.5, w:cw-0.6, h:0, line:{color:LINE, width:1} });
    s.addText([
      { text:"\u2192  ", options:{ color:c.c, bold:true } },
      { text:c.link, options:{ color:DEEP, bold:true, hyperlink:{ url:"https://" + c.link } } },
    ], { x:x+0.3, y:y0+ch-0.44, w:cw-0.42, h:0.34, fontFace:MONO, fontSize:9.5, margin:0, valign:"middle" });
  });
  s.addText([
    { text:"every change is logged:  ", options:{ bold:true, color:AMBER } },
    { text:"gdexms <login>: <sql> [values] (n rows)", options:{ fontFace:MONO, bold:true } },
    { text:"  \u2014 the Logs page finds it by login or record.", options:{} },
  ], { x:0.5, y:6.0, w:10.9, h:0.4, fontFace:SANS, fontSize:13, color:INK, align:"center", margin:0 });
  foot(s);
  s.addNotes("Dashboard flags: Error requested over 30 days ago, and Online without a purge date. Status changes stay in the editor's Requests page. Old editor URLs answer 308 to the same path under /config-editor, so bookmarks keep working.");
})();

// ============================================================ DEMO 2: GDEXMS PAGES
demoSlide(2, "Dashboard, Editor and Logs", "Read-only tour: nothing is saved during the demo.", [
  ["Your requests, the flags and your dscheck jobs", "gdexms.k8s.ucar.edu/", "https://gdexms.k8s.ucar.edu/"],
  ["Every specialist's requests", "/?who=all", "https://gdexms.k8s.ucar.edu/?who=all"],
  ["Open a table page, view one record, then click Export to show the format popup; close without saving", "/config-editor/", "https://gdexms.k8s.ucar.edu/config-editor/"],
  ["Find your own sign-in and changes by login", "/logs", "https://gdexms.k8s.ucar.edu/logs"],
], "Do not change real request statuses or records during the demo; view only. On the Logs page, filter by your login to show the sign-in from demo 1; a record change shows as gdexms <login>: <sql> [values] (n rows). If a page is slow, the dashboard has a Refresh button and an as-of time.");

// ============================================================ 6 REPORTS: FORM TO TABLE
(() => {
  const s = p.addSlide({ masterName:"INTERIOR" });
  kicker(s, "Usage reports", TEAL); title(s, "From Form to Table");
  code(s, 0.5, 1.65, 12.35, 0.75, "viewallusage -C XTHB -O b -y 2025          # the command line, shown on every result page", 15);
  const cols = [
    { c:DEEP, h:"Form", chip:"-C  -O  -A  -U", d:"Columns, sort, row limit and unit; at least one condition. Built from the tool's own option table." },
    { c:AMBER, h:"Command line", chip:"view*usage ...", d:"The page shows the exact command, so the same report can be rerun in a terminal." },
    { c:GREEN, h:"Run", chip:"GDEXDB view server", d:"The tool runs in a capped child process and queries the read-only pgdb02 copy of GDEXDB." },
    { c:TEAL, h:"Result sheet", chip:"2,000 rows a page", d:"Every row goes to the browser; sorting and filtering cover all of them, one page shown at a time." },
  ];
  const cw=2.9, gap=0.25;
  cols.forEach((c,i)=>{
    const x=0.5+i*(cw+gap), y=2.65, h=2.6;
    s.addShape(p.ShapeType.roundRect, { x, y, w:cw, h, rectRadius:0.08, fill:{color:TINT}, line:{color:c.c, width:1.5} });
    s.addText(c.h, { x:x+0.2, y:y+0.15, w:cw-0.4, h:0.45, fontFace:SANS, bold:true, fontSize:17, color:c.c === AMBER ? AMBER : INK, margin:0, valign:"middle" });
    s.addShape(p.ShapeType.roundRect, { x:x+0.2, y:y+0.7, w:cw-0.4, h:0.36, rectRadius:0.05, fill:{color:c.c}, line:{type:"none"} });
    s.addText(c.chip, { x:x+0.2, y:y+0.7, w:cw-0.4, h:0.36, fontFace:MONO, bold:true, fontSize:10.5, color:LIGHT, align:"center", valign:"middle", margin:0 });
    s.addText(c.d, { x:x+0.2, y:y+1.2, w:cw-0.4, h:1.3, fontFace:SANS, fontSize:11.5, color:INK, margin:0, valign:"top", lineSpacingMultiple:1.05 });
  });
  s.addShape(p.ShapeType.roundRect, { x:0.5, y:5.5, w:10.9, h:0.85, rectRadius:0.08, fill:{color:TINT2}, line:{type:"none"} });
  s.addText([
    { text:"9 reports  ", options:{ bold:true, color:DEEP } },
    { text:"all usage \u2022 web downloads \u2022 data orders \u2022 subset requests \u2022 THREDDS \u2022 OSDF \u2022 AWS \u2022 cloud-optimized data \u2022 dscheck batch usage. Each has a Guide button.", options:{ color:INK } },
  ], { x:0.75, y:5.5, w:10.4, h:0.85, fontFace:SANS, fontSize:12, margin:0, valign:"middle" });
  foot(s);
  s.addNotes("Each form is generated from the tool's option table, so new columns or conditions appear without web changes. Rows per page is adjustable and remembered in the browser.");
})();

// ============================================================ 7 DOWNLOADS
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Usage reports", TEAL); title(s, "Downloads: Pick a Format, Then the Rows");
  s.addText("Choose the format once (the browser remembers it); every button then downloads in that format.", {
    x:0.5, y:1.6, w:10.0, h:0.45, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top" });
  reftable(s, 0.5, 2.25, 5.9, [1.9, 4.0], [
    ["Excel (.xlsx)", "Numbers kept; heading frozen; AutoFilter"],
    ["CSV (.csv)", "Plain values; formula-like text gets a leading '"],
    ["Text (.txt)", "Aligned columns, command line on top"],
    ["JSON (.json)", "One object per row; numbers stay numbers"],
  ], ["Format", "What you get"], DEEP, DEEP, 12.5);
  reftable(s, 6.85, 2.25, 6.0, [1.9, 4.1], [
    ["Download all", "Every row and the totals; the report runs again"],
    ["Current page", "Shown when rows exceed one page"],
    ["Filtered rows", "Shown while a filter is applied"],
  ], ["Button", "Rows"], GREEN, GREEN, 12.5);
  s.addText("File names say what is inside", { x:0.5, y:4.45, w:6.0, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:DEEP, margin:0 });
  code(s, 0.5, 4.85, 12.35, 0.55, "allusage.xlsx    allusage-page2.csv    allusage-filtered.txt    allusage.json", 14);
  strip(s, 0.5, 5.7, 10.9, 0.6, [
    { text:"No rerun for a page or a filter.  ", options:{ bold:true, color:AMBERLT } },
    { text:"The page sends the rows it holds to the server, which builds the file in the chosen format.", options:{ color:"C3D7EE" } },
  ], 11.5);
  s.addText([
    { text:"Config Editor too: ", options:{ bold:true, color:DEEP } },
    { text:"its Export button opens a popup with the same four formats, for every row matching the search.", options:{ color:INK } },
  ], { x:0.5, y:6.4, w:12.35, h:0.35, fontFace:SANS, fontSize:12.5, margin:0, valign:"middle" });
  foot(s);
  s.addNotes("Download all reruns the report on the server. Current page and filtered rows POST the rows already in the browser to /metrics/<report>/export. JSON holds the report title, the command line, the column titles and one object per row keyed by column title; empty cells are null, and a totals object is added when the report has totals. In the Config Editor, Export opens a popup; the last format chosen is preselected next time, and a plain ?export=1 link still gives CSV.");
})();

// ============================================================ 8 LIMITS
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Usage reports", TEAL); title(s, "Big Queries Are Stopped, Not Left Running");
  const lim = [["240 s", "time one report may take", DEEP], ["768 MB", "memory one report may use", TEAL], ["100,000", "rows sent to the browser", GREEN]];
  lim.forEach(([n, l, c], i) => {
    const x = 0.5 + i * 4.2, y = 1.75;
    card(s, x, y, 3.95, 2.1);
    s.addShape(p.ShapeType.rect, { x, y, w:3.95, h:0.14, fill:{color:c}, line:{type:"none"} });
    s.addText(n, { x, y:y+0.3, w:3.95, h:0.95, fontFace:SERIF, bold:true, fontSize:44, color:c, align:"center", valign:"middle", margin:0 });
    s.addText(l, { x, y:y+1.4, w:3.95, h:0.4, fontFace:SANS, fontSize:14, color:MUTE, align:"center", margin:0 });
  });
  const steps = [
    ["1", "Time runs out", "The report process sends PostgreSQL a cancel request, then stops.", DEEP],
    ["2", "GDEXDB is freed", "The query ends in the database too; before 1.0.10 it kept running there.", TEAL],
    ["3", "You get a message", "Reduce the size by changing the conditions: a shorter date range, fewer datasets, or no #UNIQUSER.", AMBER],
  ];
  let sy = 4.25;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:12.35, h:0.66, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.11, 0.44, col, num, LIGHT, 13);
    s.addText(hd, { x:1.28, y:sy, w:2.2, h:0.66, fontFace:SANS, bold:true, fontSize:13, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:3.5, y:sy, w:9.2, h:0.66, fontFace:SANS, fontSize:12, color:MUTE, margin:0, valign:"middle" });
    sy += 0.76;
  });
  foot(s);
  s.addNotes("Each report runs in a forked child process with a memory cap and a time limit, so one large report cannot take the web worker down. All three limits are Helm values (METRICS_REPORT_TIMEOUT, METRICS_REPORT_MEMORY_MB, METRICS_MAX_HTML_ROWS).");
})();

// ============================================================ DEMO 3: A USAGE REPORT
demoSlide(3, "A Usage Report, End to End", "Keep the conditions small (one dataset, one month) so it returns in seconds.", [
  ["Pick a report from the list", "/metrics", "https://gdexms.k8s.ucar.edu/metrics"],
  ["All usage: set a small range and run it", "/metrics/all", "https://gdexms.k8s.ucar.edu/metrics/all"],
  ["Sort, filter and change Rows per page; point out the command line shown", "", ""],
  ["Download Current Page as CSV, Filtered rows as JSON, then all rows as Excel", "", ""],
], "Do not run a large report live to show the time limit: it takes 4 minutes to stop. Describe it from slide 15 (Big Queries) instead. The command line on the result page is the same view*usage command, so staff can rerun it in a terminal. Check the footer version (1.0.11).");

// ============================================================ 9 SHIPPING
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Releases", TEAL); title(s, "Shipping a New Version");
  s.addText("Pushing or merging never deploys by itself. A GitHub release builds the image; merging the deploy PR it opens is the deploy.", {
    x:0.5, y:1.6, w:10.0, h:0.62, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top", lineSpacingMultiple:1.1 });
  const steps = [
    ["1", "Bump", "Version in pyproject.toml and __init__.py, on the work branch.", DEEP],
    ["2", "Pull request", "Work branch to main; merge once the build check passes.", TEAL],
    ["3", "Release", "Create the GitHub release v<version> on main.", GREEN],
    ["4", "Image", "The workflow pushes hub.k8s.ucar.edu/gdex/<app>:<version> and opens a deploy PR.", AMBER],
    ["5", "Deploy", "Merge the deploy PR (image tag only); Argo CD rolls the pods.", DEEP],
  ];
  let sy = 2.4;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:12.35, h:0.6, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.08, 0.44, col, num, LIGHT, 13);
    s.addText(hd, { x:1.28, y:sy, w:1.85, h:0.6, fontFace:SANS, bold:true, fontSize:12.5, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:3.15, y:sy, w:9.5, h:0.6, fontFace:SANS, fontSize:11.5, color:MUTE, margin:0, valign:"middle" });
    sy += 0.68;
  });
  strip(s, 0.5, sy+0.1, 10.9, 0.6, [
    { text:"Done when the footer shows it.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Each page footer (and GDEXMS /healthz) reports the running version, a few minutes after the merge.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("A pushed image version is never overwritten. The deploy PR changes only Chart.yaml appVersion and the image tag in values.yaml.");
})();

// ============================================================ 10 DAY-TO-DAY
(() => {
  const s = p.addSlide({ masterName:"INTERIOR" });
  kicker(s, "Operations", TEAL); title(s, "Day-to-Day Care");
  const items = [
    [IC.key, DEEP, "Secrets", "Kept in OpenBao. After a change, bump secretsVersion in the Helm values so the pods reload them."],
    [IC.search, GREEN, "Logs", "45 days in CIRRUS Loki. The GDEXMS Logs page searches them; record changes carry the login."],
    [IC.sync, TEAL, "Updates", "Dependabot opens monthly PRs for the GitHub Actions and the base image."],
    [IC.life, AMBER, "Help", "New apps and Argo CD access go through the CIRRUS admins; staff have read-only Argo CD."],
  ];
  items.forEach(([img, c, h, d], i) => {
    const x = 0.5 + (i % 2) * 6.25, y = 1.75 + Math.floor(i / 2) * 2.25;
    card(s, x, y, 6.0, 2.0);
    s.addShape(p.ShapeType.rect, { x, y, w:6.0, h:0.14, fill:{color:c}, line:{type:"none"} });
    icirc(s, x+0.3, y+0.45, 0.7, c, img);
    s.addText(h, { x:x+1.25, y:y+0.42, w:4.5, h:0.45, fontFace:SANS, bold:true, fontSize:17, color:INK, margin:0, valign:"middle" });
    s.addText(d, { x:x+1.25, y:y+0.92, w:4.5, h:0.95, fontFace:SANS, fontSize:12.5, color:MUTE, margin:0, valign:"top", lineSpacingMultiple:1.08 });
  });
  foot(s);
  s.addNotes("OpenBao paths: kv/gdex/gdexms (app secrets) and kv/gdex/pgdb01 (database password). The Entra client secret and the Grafana token are renewed in their own consoles first.");
})();


// ============================================================ 11 ADD AN APP: WHAT IT TAKES
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Add an app", AMBER); title(s, "A New App Under the GDEXMS Host");
  s.addText("Any GDEX app can live at its own path on gdexms.k8s.ucar.edu, the way /metrics does, and get the host, the certificate and the sign-in for free.", {
    x:0.5, y:1.6, w:10.0, h:0.62, fontFace:SANS, fontSize:14.5, color:INK, margin:0, valign:"top", lineSpacingMultiple:1.1 });
  s.addText("The app (gdex_python_metrics/app.py)", { x:0.5, y:2.4, w:6.0, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:DEEP, margin:0 });
  code(s, 0.5, 2.8, 6.0, 2.55,
    "PREFIX = '/metrics'          # every route under it\n" +
    "app = Flask(__name__,\n" +
    "  static_url_path=PREFIX + '/static')\n\n" +
    "# the login, set by Traefik\n" +
    "user = request.headers.get('X-Gdexms-User')\n\n" +
    "@app.get('/healthz')         # probes, release check", 12.5);
  s.addText("The Helm values (helm/gdex-metrics/values.yaml)", { x:6.85, y:2.4, w:6.0, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:DEEP, margin:0 });
  code(s, 6.85, 2.8, 6.0, 2.55,
    "path: /metrics\n" +
    "tls:\n" +
    "  fqdn: gdexms.k8s.ucar.edu\n" +
    "  secretName: incommon-cert-gdexms\n" +
    "ingress:\n" +
    "  visibility: internal      # NCAR net / VPN\n" +
    "  middleware: rda-gdexms-auth@kubernetescrd", 12.5);
  strip(s, 0.5, 5.6, 10.9, 0.85, [
    { text:"Trust rule.  ", options:{ bold:true, color:AMBERLT } },
    { text:"An app on this host also receives the GDEXMS session cookie, so host only apps GDEX maintains. Its path must not clash with GDEXMS paths such as /config-editor, /logs or /auth; the more specific path wins.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("No sign-in code in the new app: Traefik's ForwardAuth middleware (deployed by the gdexms chart) checks every request with GDEXMS /auth/check and passes the login in X-Gdexms-User, replacing any value the browser sent. The certificate secret is owned by the gdexms Ingress; the new Ingress only uses it. Django apps use FORCE_SCRIPT_NAME and a RemoteUserMiddleware subclass with header HTTP_X_GDEXMS_USER instead.");
})();

// ============================================================ 12 ADD AN APP: STEPS
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Add an app", AMBER); title(s, "Six Steps, Copying gdex-python-metrics");
  const steps = [
    ["1", "Repository", "New NCAR/gdex-python-<app>; the app serves everything under its path and takes the login from X-Gdexms-User.", DEEP],
    ["2", "Image", "Copy the Dockerfile: gunicorn on port 8080, a non-root user, /healthz for the probes.", TEAL],
    ["3", "Helm chart", "Copy helm/gdex-metrics; change the name, path and image; keep the host, certificate and middleware.", GREEN],
    ["4", "Build workflow", "Copy build-push-image.yml with IMAGE hub.k8s.ucar.edu/gdex/<app>; add the hub_user / hub_password repo secrets.", AMBER],
    ["5", "Secrets", "Put any new values in OpenBao under kv/gdex and list them in the chart's secrets (store rda-ro).", DEEP],
    ["6", "Argo CD", "Ask the CIRRUS admins for an Argo CD application on helm/<app>, namespace rda; then release v1.0.0.", TEAL],
  ];
  let sy = 1.65;
  steps.forEach(([num, hd, bd, col]) => {
    s.addShape(p.ShapeType.roundRect, { x:0.5, y:sy, w:12.35, h:0.62, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 0.68, sy+0.09, 0.44, col, num, LIGHT, 13);
    s.addText(hd, { x:1.28, y:sy, w:1.85, h:0.62, fontFace:SANS, bold:true, fontSize:12.5, color:INK, margin:0, valign:"middle" });
    s.addText(bd, { x:3.15, y:sy, w:9.5, h:0.62, fontFace:SANS, fontSize:11.5, color:MUTE, margin:0, valign:"middle" });
    sy += 0.7;
  });
  strip(s, 0.5, sy+0.1, 10.9, 0.6, [
    { text:"Test it at gdexms.k8s.ucar.edu/<path>.  ", options:{ bold:true, color:AMBERLT } },
    { text:"Signed out you are sent to sign in and back; /tools/whoami shows the login Traefik passes.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("/metrics went this way: Nick (CIRRUS) created the Argo CD application; everything else lives in the repo. The Harbor robot credentials for hub_user/hub_password are set by a person, never committed.");
})();

// ------------------------------------------------------------ step header + bullet helpers (add-an-app detail)
function stepHead(s, x, y, num, col, txt) {
  circ(s, x, y, 0.42, col, num, LIGHT, 13);
  s.addText(txt, { x:x+0.55, y, w:5.4, h:0.42, fontFace:SANS, bold:true, fontSize:15, color:INK, margin:0, valign:"middle" });
}
function bullets(s, x, y, w, h, items, fs) {
  s.addText(items.map((t, i) => (typeof t === "string" ? { text:t, options:{ bullet:true, breakLine: i < items.length-1 } }
      : { text:t.text, options:Object.assign({ bullet:true, breakLine: i < items.length-1 }, t.options) })),
    { x, y, w, h, fontFace:SANS, fontSize:fs||12, color:INK, margin:0, valign:"top", paraSpaceAfter:4 });
}

// ============================================================ 12a ADD AN APP: STEPS 1-2
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Add an app  \u2022  steps 1\u20132", AMBER); title(s, "The App and Its Image");
  stepHead(s, 0.5, 1.6, "1", DEEP, "Repository and app  (app.py)");
  code(s, 0.5, 2.15, 6.0, 2.9,
    "PREFIX = '/metrics'\n" +
    "USER_HEADER = 'X-Gdexms-User'\n" +
    "app = Flask(__name__,\n" +
    "    static_url_path=PREFIX + '/static')\n\n" +
    "@app.before_request            # 401 without a login\n" +
    "def require_user():\n" +
    "    if request.endpoint in ('healthz', 'static'): return\n" +
    "    if not request.headers.get(USER_HEADER): ...401\n\n" +
    "@app.get('/healthz')           # probes, no database\n" +
    "@app.get(PREFIX + '/<name>')   # pages under PREFIX", 11.5);
  bullets(s, 0.5, 5.2, 6.0, 1.5, [
    "New repo NCAR/gdex-python-<app>, package gdex_python_<app>; the version lives in pyproject.toml and __init__.py",
    "No sign-in code: trust only X-Gdexms-User, which Traefik sets",
    "Every route, static file and link starts with PREFIX (url_for adds it)",
  ], 11.5);
  stepHead(s, 6.85, 1.6, "2", TEAL, "Container image  (Dockerfile)");
  code(s, 6.85, 2.15, 6.0, 2.9,
    "FROM python:3.13-slim\n" +
    "WORKDIR /app\n" +
    "COPY pyproject.toml README.md LICENSE ./\n" +
    "COPY src ./src\n" +
    "RUN pip install .\n" +
    "RUN useradd --create-home --uid 10001 metrics\n" +
    "USER 10001                     # never root\n" +
    "EXPOSE 8080\n" +
    "CMD [\"gunicorn\", \"--config\",\n" +
    "  \"python:gdex_python_metrics.gunicorn_conf\",\n" +
    "  \"gdex_python_metrics.app:create_app()\"]", 11.5);
  bullets(s, 6.85, 5.2, 6.0, 1.5, [
    "gunicorn_conf.py: port 8080, 2 workers, timeout 300 s, /healthz kept out of the access log",
    "Try it locally: docker run -p 8080:8080 <image>, then request localhost:8080/<app> with header X-Gdexms-User: <you>",
  ], 11.5);
  foot(s);
  s.addNotes("Copy app.py's create_app() pattern from gdex-python-metrics: PREFIX, the require_user guard, the security headers and /healthz. /healthz sits outside PREFIX and touches no database, so a database outage does not restart the pods. Django apps use FORCE_SCRIPT_NAME and a RemoteUserMiddleware subclass reading HTTP_X_GDEXMS_USER.");
})();

// ============================================================ 12b ADD AN APP: STEPS 3-4
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Add an app  \u2022  steps 3\u20134", AMBER); title(s, "The Helm Chart and Its Secrets");
  stepHead(s, 0.5, 1.6, "3", GREEN, "Copy helm/gdex-metrics to helm/gdex-<app>");
  reftable(s, 0.5, 2.15, 6.0, [2.45, 3.55], [
    ["Chart.yaml", "name; appVersion = image version"],
    ["values.yaml", "everything that differs per app"],
    ["deployment.yaml", "pods, /healthz probes, user 10001"],
    ["service.yaml", "port 8080 inside the cluster"],
    ["ingress.yaml", "host + path + sign-in middleware"],
    ["external_secrets.yaml", "OpenBao values to env vars"],
  ], ["File", "What it holds"], GREEN, DEEP, 11);
  bullets(s, 0.5, 5.15, 6.0, 1.5, [
    "Templates need no edits; only Chart.yaml and values.yaml change",
    "Step 4: list each secret in values.yaml; every property must exist in OpenBao (kv/gdex, store rda-ro) or the pods cannot start",
    "After changing a value in OpenBao, bump secretsVersion",
  ], 11.5);
  s.addText("values.yaml", { x:6.85, y:1.6, w:6.0, h:0.42, fontFace:SANS, bold:true, fontSize:15, color:INK, margin:0, valign:"middle" });
  code(s, 6.85, 2.15, 6.0, 4.3,
    "webapp:\n" +
    "  name: gdex-<app>              # CHANGE\n" +
    "  group: gdexms\n" +
    "  path: /<app>                  # CHANGE\n" +
    "  tls:                          # keep: shared host\n" +
    "    fqdn: gdexms.k8s.ucar.edu\n" +
    "    secretName: incommon-cert-gdexms\n" +
    "  ingress:                      # keep: sign-in\n" +
    "    visibility: internal        # NCAR net / VPN\n" +
    "    middleware: rda-gdexms-auth@kubernetescrd\n" +
    "  container:\n" +
    "    image: hub.k8s.ucar.edu/gdex/gdex-<app>:1.0.0\n" +
    "  env: {...}                    # plain settings\n" +
    "  secretsVersion: 1\n" +
    "  secretStore: rda-ro\n" +
    "  secrets:                      # step 4\n" +
    "    - envVar: PGDB01_DSSDBPASS\n" +
    "      path: gdex/pgdb01\n" +
    "      property: dssdbpass", 11.5);
  foot(s);
  s.addNotes("The certificate secret incommon-cert-gdexms belongs to the gdexms Ingress (cert-manager runs there); the new Ingress only uses it. Traefik sends /<app> to the new service because the more specific path wins over gdexms's '/'. Secret values are entered in OpenBao by a person, never committed.");
})();

// ============================================================ 12c ADD AN APP: STEPS 5-6
(() => {
  const s = p.addSlide({ masterName:"INTERIOR_NG" });
  kicker(s, "Add an app  \u2022  steps 5\u20136", AMBER); title(s, "Build, Deploy, First Release");
  stepHead(s, 0.5, 1.6, "5", AMBER, "GitHub workflows");
  code(s, 0.5, 2.15, 6.0, 1.75,
    "# .github/workflows/build-push-image.yml\n" +
    "on:  release: published\n" +
    "env: IMAGE: hub.k8s.ucar.edu/gdex/gdex-<app>\n" +
    "# check tag == version, on main, not pushed yet\n" +
    "# smoke test /healthz, push <IMAGE>:<version>\n" +
    "# open PR \"Deploy gdex-<app> <version>\"", 12);
  bullets(s, 0.5, 4.1, 6.0, 2.5, [
    "Copy build-push-image.yml and python-app.yml (its \"build\" check runs the tests on every PR); replace gdex-metrics / gdex_python_metrics in both",
    "Repo secrets, set by a person: hub_user and hub_password (the Harbor robot for gdex), GDEX_<APP>_PR_TOKEN (fine-grained: Contents + Pull requests write)",
  ], 11.5);
  stepHead(s, 6.85, 1.6, "6", DEEP, "Argo CD and the first release");
  const flow = [
    ["a", "Ask the CIRRUS admins for an Argo CD app on gdex-python-<app>, path helm/gdex-<app>, namespace rda"],
    ["b", "Set version 1.0.0, PR to main, merge"],
    ["c", "Create release v1.0.0: the image is built and a deploy PR opens"],
    ["d", "Merge the deploy PR: Argo CD syncs and starts the pods"],
    ["e", "Open gdexms.k8s.ucar.edu/<app>: you are signed in, and the footer shows 1.0.0"],
  ];
  let fy = 2.15;
  flow.forEach(([k, t]) => {
    s.addShape(p.ShapeType.roundRect, { x:6.85, y:fy, w:6.0, h:0.74, rectRadius:0.07, fill:{color:TINT}, line:{type:"none"} });
    circ(s, 7.0, fy+0.17, 0.4, TEAL, k, LIGHT, 12);
    s.addText(t, { x:7.55, y:fy, w:5.15, h:0.74, fontFace:SANS, fontSize:11.5, color:INK, margin:0, valign:"middle" });
    fy += 0.84;
  });
  foot(s);
  s.addNotes("/metrics went this way: Nick (CIRRUS) created the Argo CD application; everything else is in the repo. Without the PR token the deploy PR comes from github-actions[bot] and its CI waits for 'Approve and run workflows'. Later releases repeat b to d with the next version.");
})();

// ============================================================ DEMO 4: WHERE /metrics LIVES
demoSlide(4, "Where /metrics Lives", "The repo is the whole recipe for a new app; only Argo CD is set up by CIRRUS.", [
  ["The app, Dockerfile, chart and workflows", "NCAR/gdex-python-metrics", "https://github.com/NCAR/gdex-python-metrics"],
  ["The path, host and sign-in middleware", "helm/.../values.yaml", "https://github.com/NCAR/gdex-python-metrics/blob/main/helm/gdex-metrics/values.yaml"],
  ["A release build and the deploy PR it opened", "Actions", "https://github.com/NCAR/gdex-python-metrics/actions"],
  ["The version that is live now, in the footer", "/metrics", "https://gdexms.k8s.ucar.edu/metrics"],
], "In values.yaml point at path, tls (shared host and certificate) and ingress.middleware (the GDEXMS sign-in). In Actions open the latest 'Build and push image' run: smoke test, push, deploy PR. Then show the merged deploy PR changing only the image tag and appVersion.");

// ============================================================ 13 RECAP
(() => {
  const s = p.addSlide(); boldStatement(s);
  s.addText("RECAP", { x:BOLD_X, y:1.16, w:8, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:AMBERLT, charSpacing:2, margin:0 });
  s.addText("Six Things Worth Remembering", { x:BOLD_X, y:1.54, w:BOLD_W, h:0.8, fontFace:SERIF, bold:true, fontSize:40, color:LIGHT, margin:0 });
  const pts = [
    ["One sign-in guards both apps", "Entra ID plus a current dssgrp record; the reports trust the login Traefik passes."],
    ["GDEXDB through rda_python_common", "The web apps run the same code paths as the command-line tools."],
    ["Every change has a name on it", "Editor changes are logged with the login; a release plus deploy PR ships new versions."],
    ["Reports are the view*usage tools", "Same options, and the command line is on every result page."],
    ["Big queries stop cleanly", "240 s or 768 MB, and the query is cancelled in GDEXDB; change the conditions."],
    ["New apps follow /metrics", "Own path, same host and sign-in: copy its app, chart and workflow; CIRRUS adds Argo CD."],
  ];
  let px = 0.9, py = 2.68;
  pts.forEach(([hd, bd], i) => {
    s.addShape(p.ShapeType.roundRect, { x:px, y:py, w:5.6, h:1.28, rectRadius:0.1, fill:{color:INK}, line:{color:"2C6FB8", width:1} });
    circ(s, px+0.22, py+0.2, 0.44, AMBERLT, String(i+1), INK, 14);
    s.addText(hd, { x:px+0.78, y:py+0.14, w:4.6, h:0.38, fontFace:SANS, bold:true, fontSize:13, color:AMBERLT, margin:0, valign:"middle" });
    s.addText(bd, { x:px+0.78, y:py+0.54, w:4.6, h:0.64, fontFace:SANS, fontSize:10.5, color:"D5E8FA", margin:0, valign:"top", lineSpacingMultiple:1.05 });
    if (i % 2 === 0) { px += 5.95; } else { px = 0.9; py += 1.36; }
  });
})();

// ============================================================ 14 QUESTIONS
(() => {
  const s = p.addSlide(); boldStatement(s);
  s.addText("Any Questions?", { x:BOLD_X, y:1.18, w:BOLD_W, h:3.0, fontFace:SERIF, bold:true, fontSize:54, color:LIGHT, margin:0, valign:"bottom" });
  s.addShape(p.ShapeType.line, { x:BOLD_X, y:4.55, w:0.88, h:0, line:{color:AMBERLT, width:3} });
  s.addText("Thank you \u2014 GDEXMS 1.0.21 and GDEX Usage Reports 1.0.11 are live at gdexms.k8s.ucar.edu.", {
    x:BOLD_X, y:4.85, w:BOLD_W, h:0.5, fontFace:SANS, fontSize:16, color:"D5E8FA", margin:0 });
  s.addShape(p.ShapeType.roundRect, { x:BOLD_X, y:5.65, w:BOLD_W, h:0.75, rectRadius:0.1, fill:{color:INK}, line:{color:AMBERLT, width:1} });
  s.addText([
    { text:"Zaihua Ji   \u2022   zji@ucar.edu   \u2022   ", options:{ color:"D5E8FA" } },
    { text:"NCAR/gdex-python-gdexms", options:{ color:"D5E8FA", hyperlink:{ url:"https://github.com/NCAR/gdex-python-gdexms" } } },
    { text:"   \u2022   ", options:{ color:"D5E8FA" } },
    { text:"NCAR/gdex-python-metrics", options:{ color:"D5E8FA", hyperlink:{ url:"https://github.com/NCAR/gdex-python-metrics" } } },
  ], { x:BOLD_X+0.25, y:5.65, w:BOLD_W-0.5, h:0.75, fontFace:SANS, fontSize:12, valign:"middle", margin:0 });
})();

await p.writeFile({ fileName: "gdexms_guide.pptx" });
console.log("wrote gdexms_guide.pptx");
})();
