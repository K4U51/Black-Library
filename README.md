https://k4u51.github.io/Black-Library/

# Black Library Chronicle

> **Warhammer 40,000 Literary History Timeline — Chronicle of Events and Audiobooks**

[![Live Site](https://img.shields.io/badge/Live_Demo-GitHub_Pages-8a0303?style=for-the-badge&logo=github)](https://k4u51.github.io/Black-Library/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![GitHub Actions](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/K4U51/Black-Library/actions)

An interactive web application chronicling the **Warhammer 40,000** universe alongside **Black Library** novels, audio dramas, and audiobooks. Explore major galactic eras, key historical turning points, and their corresponding literary releases in chronological order.

🌐 **Live Application:** [https://k4u51.github.io/Black-Library/](https://k4u51.github.io/Black-Library/)

---

## Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Imperial Chronology Overview](#imperial-chronology-overview)
- [Contributing Entries](#contributing-entries)
- [Disclaimer](#disclaimer)

---

## Features

- **Dual-Track Chronicle:** Maps in-universe historical events (`M1` through `M42`) alongside Black Library publications and audiobooks.
- **Interactive Timeline Navigation:** Browse eras, filter by factions or story arcs, and inspect individual lore and audiobook milestones.
- **Automated Deployment:** Changes pushed to `main` automatically build and deploy to GitHub Pages via `.github/workflows`.

---

## Project Structure

```text
Black-Library/
├── .github/
│   └── workflows/       # Automated GitHub Pages build & deploy pipelines
├── public/              # Static assets (icons, cover art, static media)
├── src/                 # Application source code, components, and timeline data
├── .env.example         # Environment variable template
├── index.html           # Vite HTML entry point
├── metadata.json        # Application metadata configuration
├── package.json         # Project dependencies and npm scripts
├── tsconfig.json        # TypeScript compiler configuration
└── vite.config.ts       # Vite bundler & base path configuration
