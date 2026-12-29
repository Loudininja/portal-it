# Portal IT

[![CI](https://github.com/Loudininja/portal-it/actions/workflows/ci.yml/badge.svg)](https://github.com/Loudininja/portal-it/actions/workflows/ci.yml)

A company portal demo with an animated sign-in page, a calendar and two interactive 3D scenes. Written in TypeScript with Three.js.

**[Try it](https://loudininja.github.io/portal-it/)** with user `admin` and password `admin`.

![Container yard with a crane](docs/yard.webp)

![Sign-in page over an animated port and airport scene](docs/login.webp)

## Features

- Sign-in page over a scene made in Blender. The gate doors open when a vehicle reaches them
- 3D yard: a crane stores and dispatches containers
- 3D globe: choose a city and the globe turns to it by the shortest path
- Calendar, tasks, team search, light and dark themes, and optional Christmas effects

## How it is organized

```
src/
  domain/    calendar, yard, geography and sign-in rules
  scenes/    Three.js scenes, the crane and the shared stage
  pages/     one module per page
  ui/        sign-in, theme and Christmas effects
tests/       the rules in src/domain
```

- Three.js is loaded only when a 3D page is opened, and the scene is disposed when the user leaves it
- The crane follows a queue of steps. The yard rules decide what can be stored or moved: at most three containers per slot, and only the one on top can leave
- Animations are reduced when the system asks for reduced motion

## Run it

Requires Node.js 22 or later.

```
npm install
npm run dev
npm test
```

The sign-in is only a demonstration: there is no server and it protects nothing. All names and data are fictional.
