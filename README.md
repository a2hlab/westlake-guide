# How Westlake Works — Interactive Systems Architecture Guide

A self-contained, interactive engineering explainer demonstrating how **Westlake** runs unmodified ARM64 Android applications natively on **OpenHarmony (OH 6.1 / 7.0+)** with zero VM and zero container.

## Live Site
Published via GitHub Pages at: **https://a2hlab.github.io/westlake-guide/**

## Contents
- `index.html` — 9 interactive chapters covering One-Kernel/Two-Userlands, the 6-Layer Stack, 7-Step Tap-to-Frame Launch (ADR-0008 / ADR-0012), Bionic vs. musl Byte-Level ABI Clash Lab & Dual-Domain Loader (ADR-0011 / ADR-0014), Zero-Copy GPU Pipeline, `SocketBinder`/OH IPC & GMS (`Official GMS` vs. `microG 0.3.17 + True Board ID`), OH 6.1 → 7.0 & Android 15 → 17 Upgrade Strategy (ADR-0013), the 4-Layer Verification Pyramid + **Live Waves 9–16 Dual-Track Certification Scorecard (`131/131` L2 incl. `framework-contracts 42/42` & `media-contracts 14/14`, `7/7` host security, `8/8+7/7` L1, `650` completed commercial apps/track across Wave-A 300 + Wave-B 350 with 332-app Wave-C running toward 982, and privacy-audited dual-track visual proof)**, and an interactive "Will My App Run?" Simulator.
- `styles.css` — Light & Dark technical blueprint themes, responsive layout, and SVG/CSS animations.
- `app.js` — Vanilla ES6 state machines and inline SVG visualizers (zero external runtime dependencies).

## Local Preview
```bash
python3 -m http.server 8765 --directory .
```
Open `http://127.0.0.1:8765/`.
