# DEAD CHANNEL — NO SIGNAL

[Open Drop 001](https://isaturnalia.github.io/dead-channel/) · [UNTITLED LAB](https://essencedesign30.github.io/untitledlabagency/)

A fictional streetwear campaign with six lookbook frames and three pieces. The preorder is a local interaction demo. No orders, payments or personal data are collected.

![Drop 001 — Static Hoodie](public/assets/campaign/hero-01.webp)

## Development

Use Node.js 22.23 or later and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for type checking and production output, then `npm run preview` to preview the build.

GitHub Actions publishes the contents of `dist` to GitHub Pages on pushes to `main`. Set `SITE_URL` to the full public site URL for canonical and social preview links in other builds.

## Implementation

React, Vite, TypeScript, GSAP ScrollTrigger and Lenis. Fonts and campaign images are served locally. Reduced motion switches the lookbook to native scrolling. Sound is opt-in.
