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
    [IC.download, "Downloads", "Excel, CSV or text: all, page or filtered"],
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
      cmd:"/config-editor/\n/config-editor/<page>.php", link:"gdexms.k8s.ucar.edu/config-editor/" },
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
    ["Excel (.xlsx)", "Numbers stay numbers; heading frozen; AutoFilter on"],
    ["CSV (.csv)", "Plain values; formula-like text gets a leading '"],
    ["Text (.txt)", "Aligned columns as on the page, command line on top"],
  ], ["Format", "What you get"], DEEP, DEEP, 12.5);
  reftable(s, 6.85, 2.25, 6.0, [1.9, 4.1], [
    ["Download all", "Every row and the totals; the report runs again"],
    ["Current page", "Shown when the report has more rows than a page"],
    ["Filtered rows", "Shown while a filter is applied"],
  ], ["Button", "Rows"], GREEN, GREEN, 12.5);
  s.addText("File names say what is inside", { x:0.5, y:4.4, w:6.0, h:0.35, fontFace:SANS, bold:true, fontSize:13, color:DEEP, margin:0 });
  code(s, 0.5, 4.8, 12.35, 0.6, "allusage.xlsx      allusage-page2.csv      allusage-filtered.txt", 14);
  strip(s, 0.5, 5.7, 10.9, 0.6, [
    { text:"No rerun for a page or a filter.  ", options:{ bold:true, color:AMBERLT } },
    { text:"The page sends the rows it holds to the server, which builds the file in the chosen format.", options:{ color:"C3D7EE" } },
  ], 11.5);
  foot(s);
  s.addNotes("Download all reruns the report on the server. Current page and filtered rows POST the rows already in the browser to /metrics/<report>/export.");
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
    "  visibility: internal\n" +
    "  middleware: rda-gdexms-auth@kubernetescrd", 12.5);
  strip(s, 0.5, 5.6, 10.9, 0.85, [
    { text:"Trust rule.  ", options:{ bold:true, color:AMBERLT } },
    { text:"An app on this host also receives the GDEXMS session cookie, so host only apps GDEX maintains. Its path must not clash with GDEXMS paths such as /config-editor, /logs or /auth; the longer path wins.", options:{ color:"C3D7EE" } },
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
  s.addText("Thank you \u2014 GDEXMS 1.0.19 and GDEX Usage Reports 1.0.10 are live at gdexms.k8s.ucar.edu.", {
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
