# Pentacle 2027

Plain HTML, CSS and JavaScript. No installs, no build step.

    pentacle-final/
    ├── index.html        ALL content: text, links, names, photos
    ├── css/style.css     design and animations
    ├── js/main.js        intro video, countdown, effects
    └── assets/
        ├── video/        add intro.mp4 here
        ├── images/       mascot.svg, favicon.svg
        │   ├── logos/    gallery/    team/    icons/
        └── rulebooks/    one PDF per sport

## Run
Unzip, then double-click `index.html`.
Optional local server: `python -m http.server 8000`, then open http://localhost:8000

## Update (all in index.html unless noted)
- Register link: search `REGISTER LINK`; replace `#sports` on the next line with your
  form link and add `target="_blank"`.
- Team photo: copy it into `assets/images/team/`, then replace `dummy.svg` with its
  file name for that person. Change the name text beside it.
- Gallery: copy photos into `assets/images/gallery/` and change `photo-1.svg` etc.
- Rulebooks: replace the PDFs, keeping the same names.
- Intro video: `assets/video/intro.mp4` (MP4 H.264, under 10 MB).
- Countdown time: top part of `js/main.js`.

File names are case-sensitive on Vercel.

## Deploy on Vercel
1. Create a GitHub repository and upload the CONTENTS of this folder
   (index.html at the top level).
2. vercel.com > Add New > Project > import the repository.
3. Framework Preset: Other. No build command. Deploy.
