# cassandraxzhe.github.io

Personal site of Cassandra He: robotics, games and art. Plain HTML, CSS and JavaScript with no build step, published with GitHub Pages.

## What's where

| Path | What it is |
|---|---|
| `index.html` | Home, with the workshop game |
| `work.html` | Experience, research, publications, education |
| `projects.html` | Projects, with filter buttons |
| `gallery.html` | Art wall, larger view, visitor drawings and the easel |
| `teaching.html` | STEM education and mentoring |
| `404.html` | Page shown for broken links |
| `css/site.css` | All styles. Colours and fonts are at the top |
| `js/workshop.js` | The home page game |
| `js/projects.js` | Project filters |
| `js/gallery.js` | Art wall, larger view, visitor drawings, easel |
| `data/art.json` | The list of artworks on the wall |
| `data/guests.json` | Approved visitor drawings |
| `assets/img/` | Images: `projects/`, `art/`, `guests/` |

The header and footer are repeated in each page, so a change to the navigation or contact links needs making in all six HTML files.

## Preview locally

The gallery loads its data with `fetch`, which doesn't work when a page is opened straight from disk. Run a tiny server from this folder instead:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish

1. Commit and push to `main`.
2. One time only: in the repo on GitHub, open **Settings › Pages**, set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. The site appears at https://cassandraxzhe.github.io a minute or two after each push.

## Adding art to the gallery

1. Save the image in `assets/img/art/`. Web size is plenty: about 1600px on the long edge, JPEG for paintings, PNG for flat colour.
2. Fill in an entry in `data/art.json`. The wall starts with 18 empty entries, which show as "Artwork coming soon":

```json
{
  "src": "assets/img/art/lighthouse.jpg",
  "full": "",
  "alt": "A lighthouse at dusk, painted in warm oranges",
  "title": "Lighthouse",
  "year": "2026",
  "medium": "Procreate",
  "note": "A sentence about the piece.",
  "shape": "L"
}
```

- `shape` sets the frame size: `L` large (2×2), `T` tall (1×2), `W` wide (2×1), `R` regular (1×1). Match it to the artwork's proportions.
- `full` is optional: a larger file for the larger view. Leave it empty to reuse `src`.
- `alt` describes the picture for screen readers.
- The first half of the list goes above the easel, the second half below.
- Delete leftover empty entries when you have fewer than 18 pieces.

## Visitor drawings

### Approving a drawing

1. Save the approved image in `assets/img/guests/`.
2. Add it to `data/guests.json`:

```json
[
  { "src": "assets/img/guests/2027-01-03-milo.png", "name": "Milo" }
]
```

Leave `name` empty for "anonymous". Each visit shows up to four, picked at random (`GUESTS_SHOWN` in `js/gallery.js`). To take a drawing down, delete its file and its entry.

### Receiving drawings

Sending is switched off for now: the easel works, and **Send for review** says drawings open soon. To switch it on, put your submission service's address in the easel form in `gallery.html`:

```html
<form class="controls" id="easel-form" data-endpoint="https://your-service.example/submit">
```

The page sends a JSON `POST` with `name`, `image` (a PNG data URL) and `website` (a hidden spam trap: discard anything where it isn't empty). It expects any 2xx response for success. Visitors are limited to three drawings a day per browser. Keep any secret keys in the service's settings, never in this repo, since the repo is public.

## Replacing the stand-in art

- **Self-portrait (home page):** in `index.html`, replace `<span class="monogram" aria-hidden="true">CH</span>` with `<img src="assets/img/portrait.png" alt="Self-portrait of Cassandra">`.
- **Workshop robots:** each robot is an inline `<svg>` inside `<div class="bot">` in `index.html`. Each SVG has an `eyes-closed` group and an `eyes-open` group that swap when the robot wakes. To use your drawings instead, replace an SVG with two images:

```html
<img class="eyes-closed" src="assets/img/robots/arm-asleep.png" alt="Picker arm robot, asleep">
<img class="eyes-open" src="assets/img/robots/arm-awake.png" alt="Picker arm robot, awake">
```

- **Project pictures:** replace a `<div class="placeholder" …>Picture coming soon</div>` with `<img class="card-img" src="…" alt="…" loading="lazy">`. Add the class `contain` for logos and charts that shouldn't be cropped.

## Still to fill in

- [ ] Public email address: the `mailto:` links in the footer of every page and the Teaching page's "Get in touch" button
- [ ] CV PDF link (`work.html`, Download CV button)
- [ ] Thesis link (`work.html`, Read the thesis)
- [ ] Mission statement on the chalkboard (`teaching.html`)
- [ ] GirlsBuild years, description and reach (`teaching.html`)
- [ ] Years, roles and descriptions for dynaMIT, Science Club for Girls and MassRobotics (`teaching.html`)
- [ ] Gallery art (`data/art.json`)
- [ ] Game art, and pictures for TouchForward, FitCheck, ping pong, symptom extractor and the diffusion tutorial (`projects.html`)
- [ ] Self-portrait and robot drawings (`index.html`)
- [ ] Symptom extractor report link, once it's in its repo (`projects.html`)
- [ ] Guest drawing submission service (`gallery.html`)

Placeholders in the pages are written in [square brackets], so searching for `[` finds most of them.
