# talishalaby.com

My personal site. Plain HTML, CSS and a little JavaScript: no framework, no build step.

## Where things live

| file | what it is |
|---|---|
| `index.html` | home page |
| `work/index.html` | what I've shipped at work |
| `fun/index.html` | what I've built for fun |
| `writing/index.html` | media & writing |
| `assets/site.css` | all styles (the phone layout is the `@media (max-width: 760px)` block at the bottom) |
| `assets/site.js` | click sound, globe spin, photo flipping, the list/entry window |
| `assets/img/`, `assets/video/` | images and the archie demo video |
| `tali-shalaby-cv.pdf` | the CV behind the "cv.pdf" link |
| `og.png` | the preview card shown when the link is shared |

## Editing

- **Change copy:** edit the text directly in the page's `index.html`. Each entry on work / fun / writing is a `<div class="entry" data-id="...">` block.
- **Add an entry:** add a `<button class="row" data-id="new-thing">` to the list and a matching `<div class="entry" data-id="new-thing" data-file="new_thing.txt" hidden>` to the panel. No JavaScript changes needed.
- **Add photos to a carousel:** add another `<img class="slide" data-label="2/3" ...>` inside that `<figure class="carousel">`.
- **Swap the CV:** replace `tali-shalaby-cv.pdf` (keep the file name).

## Run it locally

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Deploy

Hosted on Vercel, connected to this repo. Every push to `main` deploys automatically. No build settings needed (framework preset: "Other").
