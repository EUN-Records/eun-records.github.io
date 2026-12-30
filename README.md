<p align="center"><img src="assets/logo.svg" width="280" alt="EUN Records logo"></p>

# EUN Records

**Wir sind Electronic Underground.**

EUN Records is an independent techno label from Berlin, releasing music since 2010. We sign new artists from all over the world and release for an international audience. The label is led by people and driven by technology: we use software and AI to move the creative process forward with artists, never in place of them.

We started in Berlin's club culture and still measure everything against it: the room, the system, the people who stay until the lights come on. Over more than a decade the label has grown into an international network of producers, DJs, promoters and collectives, held together by the same sound and the same values: culture first, sustainable over viral, and no fakery.

This repository holds the source of our website, **[eunrecords.com](https://eunrecords.com)**, served with GitHub Pages.

---

## What we do

- **Releases.** Underground techno, from Berlin to the rest of the world.
- **Artists.** We find and develop new talent wherever it comes from, and we credit everyone who shapes a record.
- **Club culture.** We work with DJs, promoters, venues and collectives to keep the scene sustainable, not just loud.
- **Technology.** We build our own tools and use AI as an instrument in human hands, not as a replacement for them.

## Platforms and partners

We are moving our releases strongly towards platforms built for independent electronic music, and we work with specialist partners from the first demo to the finished record.

| Area | Partner |
| --- | --- |
| Release platforms | [Bandcamp](https://eunrecords.bandcamp.com/), [Subvert](https://subvert.fm/), [Acid Nation](https://www.acidnation.com/) |
| Scouting and A&R | [SEEDJ](https://www.seedj.com) |
| Vinyl pressing | [Deepgrooves](https://deepgrooves.eu/) |
| Vinyl distribution | [DBH Music](https://dbh-music.com/) |
| Digital distribution | [dig dis!](https://digdis.de/en/) |

## EUNR Podcast

Hour-long mixes by guest DJs: [Apple Podcasts](https://podcasts.apple.com/de/podcast/eunr-podcast/id963593368) · [Mixcloud](https://www.mixcloud.com/EunRecords/playlists/eunr-podcast/) · [Tracklists on buymusic.club](https://www.buymusic.club/user/eunrecords)

## Projects

### KlubHub — [klubhub.io](https://klubhub.io)

KlubHub is a project of EUN Records: open tools for the independent music scene, built around ownership, not lock-in.

| Product | What it does | Status |
| --- | --- | --- |
| **KlubHub DJ** | One workspace for the business side of a DJ career: bookings and booking outreach, riders, press kits, release planning, Instagram scheduling, Rekordbox tracklist artwork, invoices with EU e-invoicing (Factur-X, XRechnung), expenses and Resident Advisor import. | Available ([v1.5.1](https://github.com/EUN-Records/klubhub/releases/tag/v1.5.1)) |
| **KlubHub Promoter** | Events with lineups and timetables, guest lists, an offline door app and booking offers to artists. | Self-hosted preview |
| **KlubHub Label** | Tools for releasing music. | Planned |
| **KlubHub Cloud** | Hosted version of KlubHub. | Planned |

**Roadmap** (no fixed dates): a tour manager and a live dashboard for DJ; the first full release of Promoter, then finance, paid ticketing and open-air tools; US invoicing and tax forms later.

The self-hosted edition is free and MIT-licensed. [Try the demo](https://klubhub.io/demo/) · Source: [github.com/EUN-Records/klubhub](https://github.com/EUN-Records/klubhub).

## This repository

A static site with no build step: `index.html` is the whole page, with sections for About, Releases, Artists, Events, Podcast, Demos, KlubHub and Listen. GitHub Pages publishes the `main` branch.

### Background

The moving grid behind the page is **Kinetic Dance**, adapted from the EUN dev lab (`assets/js/kinetic.js`, using the bundled `three.min.js` r99 and `ImprovedNoise.js`). By default the grid is driven by generated waves with a 128 BPM kick pulse. The round camera button in the bottom-right corner switches the source to the visitor's camera (the front camera on phones), shown mirrored and close to the real image, with a light 128 BPM bass pulse; the video is processed in the browser and never uploaded. The button only appears over HTTPS. A button in the footer pauses the background. With "reduce motion" turned on, the page shows a still frame.

### Logo files

| File | Use |
| --- | --- |
| `assets/logo.svg` | Vector logo, white, for dark backgrounds. Scales to any size. |
| `assets/logo-black.svg` | Vector logo, black, for light backgrounds. |
| `assets/logo.png` | Original raster, 2551 × 2551 px, on black. |
| `assets/favicon.png`, `assets/apple-touch-icon.png` | Icon mark only. |

The SVGs were traced from `logo_2021.psd`.

To preview locally:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

### Connecting eunrecords.com

1. At the DNS provider, add `A` records for the apex `eunrecords.com` pointing to GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
2. Add a `CNAME` record for `www` pointing to `eun-records.github.io`.
3. In this repo: **Settings → Pages → Custom domain**, enter `eunrecords.com`, save, then tick **Enforce HTTPS** once the certificate is issued. GitHub commits a `CNAME` file for you.
4. Optional: verify the domain under the organization's **Settings → Pages** so no one else can claim it.

## Contact

Demos: [demo@eunrecords.com](mailto:demo@eunrecords.com). Bookings and collaborations: reach us through [eunrecords.com](https://eunrecords.com).

---

© EUN Records, Berlin. Since 2010.
