<div align="center">

# Rafiq

### A student super app concept for the Hashemite University.

Schedule, campus map, digital ID and the full student portal, redesigned as one
fast, installable mobile app.

<img src="./docs/screenshot.png" width="320" alt="screenshot">

</div>

---

## Why

The official student portal offers about 80 services spread across 9 menus on a
desktop era interface. Rafiq rebuilds the whole experience mobile first, with the
quality of a native iOS app, so a student can do in two taps what used to take ten.

## Features

- **Five tab app shell:** Home, Schedule, Map, Services and Account
- **94 portal services in 10 groups**, each one a dedicated screen, a request form, a printable document preview or an info page
- **Real campus map** built from OpenStreetMap data, with shortest path routing (Dijkstra) between buildings, building aware path smoothing and live GPS
- **Digital student ID** with a QR code
- **Final exam calculator** that tells a student exactly what they need to pass or hit a target grade
- **Requests tracker** that follows every submitted form through its states
- **Live day view:** the home screen knows the current lecture, the next one and where it is
- Installable PWA, full right to left Arabic interface, motion throughout

## Engineering

| Layer | Choice |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS v4 |
| Motion | Motion |
| Maps | OpenStreetMap data, custom graph routing |
| Platform | Vite, PWA |

All 94 services were exercised by an automated script with zero console errors.

## Run locally

```bash
npm install
npm run dev
```

## Note

Rafiq is an independent concept prototype. It is not affiliated with or endorsed by
the Hashemite University, and every student record in it is sample data.
