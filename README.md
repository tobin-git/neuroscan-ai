# NeuroScan AI

A React and Electron desktop application that demonstrates a brain-aneurysm scan analysis workflow through an interactive interface.

> **Important:** This repository provides simulated analysis results for software demonstration and UI development. It is not a trained clinical diagnostic model and must not be used for medical decisions.

## Overview

NeuroScan AI presents a scan-upload experience, animated analysis stages, findings, risk summaries, recommendations, and analysis history in a polished desktop interface.

## Features

- Image upload and drag-and-drop input
- Sample scan loading
- Simulated multi-stage analysis progress
- Findings, location, confidence, and risk presentation
- Image zoom controls and in-session analysis history
- Electron desktop packaging support

## Technology

- React 19
- Vite
- Electron
- Electron Builder
- JavaScript
- CSS

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Web development

```bash
npm install
npm run dev
```

Open the local address printed by Vite.

### Electron development

```bash
npm install
npm run electron:dev
```

### Production build

```bash
npm run build
npm run electron:build
```

## Project Structure

```text
neuroscan-ai/
├── electron/          # Electron main and preload processes
├── public/            # Static assets and sample scan
├── src/
│   ├── lib/           # Demonstration analysis logic
│   ├── App.jsx        # Main application interface
│   └── index.css      # Application styling
└── package.json       # Scripts and dependencies
```

## Status

The current detector is a mock implementation that generates randomized demonstration findings. Integrating a validated model, secure image handling, audit logging, and appropriate clinical review would be required for real-world use.

## License

License information has not yet been added.
