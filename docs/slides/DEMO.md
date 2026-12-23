# Live demo run sheet: GDEXMS and GDEX Usage Reports

The deck (`gdexms_guide.pptx`) has four **Live demo** slides (dark blue, "LIVE DEMO • n OF 4").
Each lists the clicks to make; the amber links on the right open the live page.
Talking points and what to do if something fails are in each slide's speaker notes.

| Demo | After the slide on | Shows | Time |
|---|---|---|---|
| 1 Sign In and the Two Gates (slide 10) | Giving a New Member Access | Entra sign-in, `/tools/whoami`, your dssgrp row, My Groups | 3 min |
| 2 Dashboard, Editor and Logs (slide 12) | Dashboard, Editor and Logs | `/`, `/?who=all`, a Configuration Editor page, `/logs` | 4 min |
| 3 A Usage Report, End to End (slide 16) | Big Queries Are Stopped | `/metrics`, `/metrics/all`, sorting, paging, downloads | 4 min |
| 4 Where /metrics Lives (slide 24) | Build, Deploy, First Release | the repo, `values.yaml`, Actions, the live footer version | 3 min |

## Before the meeting (Google Meet)

1. **UCAR VPN on** if you are off the NCAR secure network; gdexms.k8s.ucar.edu is internal only.
2. **Sign in once** at https://gdexms.k8s.ucar.edu/ so demo 1 does not stop at MFA. (To show the
   full Entra page instead, use a private window for demo 1.)
3. **Open the tabs ahead** in one browser window: GDEXMS `/`, `/metrics/all`,
   github.com/NCAR/gdex-python-metrics. Close tabs and windows you do not want seen.
4. **Do Not Disturb on** (macOS Focus) and quit Mail, Slack and chat apps: entire-screen
   sharing shows their pop-ups.
5. **Start the slideshow so you can switch away from it.**
   - PowerPoint: Slide Show → Set Up Slide Show → *Browsed by an individual (window)*.
   - Keynote: Play → *In Window*.
   - Either way, ⌘-Tab goes to the browser and back.
6. **Join Meet and present your entire screen** (Present now → *Your entire screen*), not a tab or
   a window. Meet shows only what is shared, so a shared window or tab would hide the browser
   whenever you switch.
7. Two monitors? Share the one with the slides and the browser. Keep the speaker notes (Presenter
   View) on the other.

## During the demos

- **View only.** Do not save records in the Configuration Editor or change a real request status.
- **Keep report conditions small** (one dataset, one month). Do not run a large report to show the
  time limit: it takes 4 minutes. Explain it from the "Big Queries" slide instead.
- Zoom the browser (⌘ +) so table text is readable over Meet.
- The dashboard and reports show real requesters and usage. That is fine for GDEX staff. Do not
  record the meeting or share the screen beyond them without checking.

## If something fails

| Problem | Do this |
|---|---|
| VPN or Entra sign-in does not work | Skip demo 1; slides 7 to 9 cover it. |
| 403 "not in the gdexms access group" | You are signed in as an account outside gdexms-users; use your UCAR login. |
| A page is slow | The dashboard has Refresh and an as-of time; go on with the slides and come back. |
| A report runs long | Leave it; go on with the slides. It stops by itself at 4 minutes. |
| GitHub is slow (demo 4) | Slides 21 to 23 show the same files. |
