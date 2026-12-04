# How Westlake Works — Interactive Systems Architecture Guide

A self-contained, interactive engineering explainer demonstrating how **Westlake** runs unmodified ARM64 Android applications natively on **OpenHarmony (OH 6.1 / 7.0+)** with zero VM and zero container.

## Live Site
Published via GitHub Pages at: **https://a2hlab.github.io/westlake-guide/**

## Contents
- `index.html` — 9 interactive chapters covering One-Kernel/Two-Userlands, the 6-Layer Stack, 7-Step Tap-to-Frame Launch (ADR-0008 / ADR-0012), Bionic vs. musl Byte-Level ABI Clash Lab & Dual-Domain Loader (ADR-0011 / ADR-0014), Zero-Copy GPU Pipeline, `SocketBinder`/OH IPC & GMS (`microG + True Board ID`), OH 6.1 → 7.0 & Android 15 → 17 Upgrade Strategy (ADR-0013), the 4-Layer Verification Pyramid + **Live Stage-1 Dual-Board Certification Scorecard (`109/109` L2, `6/6` security, `8/8+7/7` L1, Wave-6 visual proof)** + **Stage-2 ≥ 99% Deterministic Compatibility Roadmap (CN A/B Control + Customer GMS)**, and an interactive "Will My App Run?" Simulator.
- `styles.css` — Light & Dark technical blueprint themes, responsive layout, and SVG/CSS animations.
- `app.js` — Vanilla ES6 state machines and inline SVG visualizers (zero external runtime dependencies).

## Local Preview
```bash
python3 -m http.server 8765 --directory .
```
Open `http://127.0.0.1:8765/`.
