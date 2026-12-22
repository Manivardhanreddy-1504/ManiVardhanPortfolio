# Mani Vardhan Reddy — Portfolio V2

A complete replacement static portfolio built from the content of your deployed portfolio.
The visual language and code are original: floating responsive navigation, dark/light themes,
scroll reveals, a gentle cursor halo, and a CSS-based 3D-inspired interactive skill console.

## 1. Install and run locally (Windows / VS Code)

1. Extract this ZIP. Open the **mani-portfolio-v2** directory in VS Code.
2. Install a current Node.js LTS release from https://nodejs.org/ if not already installed.
   Node.js 18+ is required (current LTS recommended).
3. In VS Code, choose Terminal → New Terminal. Make sure the terminal contains this folder's
   package.json:
   
   ```powershell
   dir
   node -v
   npm -v
   npm install
   npm run dev
   ```

4. Visit http://localhost:5173 in Chrome or Edge.
   No external libraries or API keys are required. The dev server is a small Node.js static
   server; save a file and refresh the browser to see changes.
5. Press Ctrl+C to stop the server.

## 2. Structure

```
mani-portfolio-v2/
  public/
    index.html      # All page sections and static hero/about/experience copy
    styles.css      # Themes, responsive layout, CSS 3D-style keycaps
    data.js         # Profile contact/education, 27 skills, 4 projects, 9 certifications
    app.js          # Skill and project filters, interactions, animations, theme
    interactions.js # Temporary letter animation and original 3D mascot behavior
    resume.pdf      # Bundled latest resume; replace this PDF when needed
    assets/         # Original transparent 3D render and eye layout data
  scripts/
    server.mjs      # Local server
    build.mjs       # Copies the site into dist/
    test.mjs        # Automated static/data validation
  package.json
  package-lock.json
  vercel.json
  .gitignore
```

## 3. Personalize

- Edit public/data.js for skills, projects, certifications, contact details and education.
- Edit public/index.html for hero name, introduction, statistics, about and experience.
- Update the CSS variables at the top of public/styles.css for the palette and theme.
- To update your resume, replace public/resume.pdf and keep profile.resume set to './resume.pdf'
  in data.js. Review the PDF before publishing.
- To show GitHub and LinkedIn links, set profile.github and profile.linkedin in data.js
  to your **actual verified** profile URLs. They are deliberately omitted by default.
- Your projects were taken from the existing site; internal projects deliberately have
  no invented demo or source links.
- Your earlier confirmed CGPA (8.45) replaces the 8.50 on your live website.
  Confirm all figures and claims before publishing. CI/CD, GCP and DevOps are described as
  familiarity/exposure/fundamentals, rather than exaggerated hands-on experience.
- Contact works through mailto, telephone and copy-to-clipboard. There is no email form
  backend, no live chat, no analytics, no tracking, no external audio assets.
- Optional synthetic tap sound uses the Web Audio API and is disabled by default.

## 4. Test and build

```powershell
npm test
npm run build
npm run preview
```

Open http://localhost:4173 to inspect the production build. Check:
- Desktop/mobile widths and menu, keyboard navigation, accessible focus, theme toggle.
- All skills (27); filter by category; click/tap or keyboard-select details.
- All project cards (4); Enterprise (2); Full-stack (1); Machine learning (1).
- Email, call link, copy email, optional sound, and section navigation.
- Browser developer tools Console: check for errors and Network for missing files.

## 5. Vercel deployment (use a new repository first)

The original React/Vite portfolio is not modified. This project is standalone.
Keep your existing website live while testing the new site in a separate deployment.

1. Create a new GitHub repository e.g. mani-portfolio-v2.
2. In VS Code terminal:

```powershell
git init
git add .
git commit -m "Build portfolio V2"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/mani-portfolio-v2.git
git push -u origin main
```

Replace YOUR-USERNAME with your actual GitHub username.
3. Open Vercel → Add New → Project → Import your new GitHub repository.
4. Set Framework Preset to Other (static site), Build Command to npm run build,
   and Output Directory to dist if Vercel does not pick up vercel.json.
5. Deploy, review the generated URL on desktop and mobile, and only then
   point your existing domain to the new project if desired. Alternatively,
   back up your original branch before replacing its contents with this standalone
   project and deploying the new branch. Do not mix these files with the old React project.

## 6. Reference-video refinements and resume (latest update)

The refined effects are based on the two supplied reference recordings:

- **Hero name and "Software Engineer" tagline:** each letter stretches, changes
  colour and gently bounces on hover. It returns to its original appearance
  when the pointer leaves. The name's normal gradient continuously transitions.
  On a touchscreen, tap to briefly animate an individual letter; keyboard
  users can focus either text control and press Enter or Space.
- **Navbar avatar:** the original developer mascot smoothly ducks completely
  out of view when the pointer gets close, then reappears when it moves away.
- **Footer avatar:** the same larger, original 3D-rendered character is centred
  at the bottom of the page. Its independently layered irises follow the pointer
  horizontally and vertically. Eye masks clip the iris at the eyelids and keep
  motion natural. The mascot is decorative, not a portrait or a copy of Vinod.
- **Resume:** the View resume button opens your December 14, 2026
  one-page PDF in a new tab. Replace public/resume.pdf with a newer copy whenever
  required. Before deploying, confirm that you want the resume's contact details
  and links accessible publicly.

The optional 3D source is in design/render_mascot.py. The PNG was rendered
offline with Blender, not WebGL or a third-party avatar asset. No Blender
installation is necessary to run the site. The mascot stays static on
touch-only devices and when reduced motion is enabled. Letter colour still
changes in reduced-motion mode without the stretch or gradient motion.

### Updating an existing V2 folder

Back up your existing project. Copy the following files or directories from
the ZIP, merging any personal changes you made:

- public/index.html
- public/styles.css
- public/app.js
- public/interactions.js
- public/assets/
- public/resume.pdf
- public/data.js (only the profile.resume setting changed; keep any other edits)

The complete ZIP also includes the updated tests, README and optional Blender
source. Restart npm run dev and refresh the browser.
Run npm test and npm run build again before redeploying.

## Design references

- Vinod Jangid: https://github.com/vinodjangid07/vinodjangid07.github.io
  — inspiration for portfolio interactions, scroll reveals and theme behavior.
- Naresh Khatri: https://github.com/Naresh-Khatri/3d-portfolio
  — inspiration for interactive keyboard skill tiles.
- Existing portfolio: https://mani-portfolio-lyart-chi.vercel.app/
  — source of your professional content.

Both reference repositories identify an MIT license. No source code or personal images from
either reference were copied; the keyboard is CSS depth styling, not Naresh's WebGL/Chibi
keyboard implementation. This keeps the site lightweight and independent of Next.js,
React, Three.js, GSAP or other third-party libraries.
