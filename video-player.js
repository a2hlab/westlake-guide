/* ==========================================================================
   Westlake Interactive Cinema Video Player — 60 FPS Canvas Engine + Sync
   ========================================================================== */
(function () {
  "use strict";

  const DATA = window.WESTLAKE_VIDEO_DATA;
  if (!DATA) {
    console.error("WESTLAKE_VIDEO_DATA missing");
    return;
  }

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const isZh = () => Boolean(window.WL_I18N && window.WL_I18N.isZh());
  const VZH = () => window.WL_VIDEO_ZH || null;
  const chTitle = (ch) => (isZh() && VZH()?.chapters?.[ch.id]?.title) || ch.title;
  const chShort = (ch) => (isZh() && VZH()?.chapters?.[ch.id]?.short) || ch.short;
  const cueText = (cue, idx) => (isZh() && VZH()?.cues?.[idx]) || cue.text;
  const cpObj = (cp) => (isZh() && VZH()?.checkpoints?.[cp.id]) ? Object.assign({}, cp, VZH().checkpoints[cp.id]) : cp;
  const sBtn = (k, en) => (isZh() && VZH()?.stageBtns?.[k]) || en;

  const W = 1280;
  const H = 720;

  const canvas = $("#cinemaCanvas");
  const ctx = canvas.getContext("2d");
  const audio = $("#narrationAudio");
  audio.src = DATA.audioSrc;

  // Color tokens matching main site
  const C = {
    bg: "#070c17",
    grid: "rgba(51, 65, 85, 0.24)",
    surface: "#111a2e",
    surface2: "#16223b",
    border: "#283959",
    ink: "#f8fafc",
    ink2: "#cbd5e1",
    muted: "#94a3b8",
    android: "#10b981",
    androidSoft: "rgba(16, 185, 129, 0.16)",
    bridge: "#6366f1",
    bridgeSoft: "rgba(99, 102, 241, 0.18)",
    oh: "#f97316",
    ohSoft: "rgba(249, 115, 22, 0.16)",
    kernel: "#1e293b",
    danger: "#ef4444",
    dangerSoft: "rgba(239, 68, 68, 0.20)",
    warn: "#f59e0b",
    warnSoft: "rgba(245, 158, 11, 0.18)",
    cyan: "#0ea5e9",
    purple: "#8b5cf6"
  };

  /* ------------------------------------------------------------------------
     Playback & Interactive State
     ------------------------------------------------------------------------ */
  const state = {
    playing: false,
    started: false,
    time: 0,
    duration: DATA.duration || 660,
    speedIdx: 1,
    speeds: [0.75, 1.0, 1.25, 1.5, 2.0],
    captionsOn: true,
    checkpointsOn: true,
    answeredCheckpoints: new Set(),
    triggeredCheckpoints: new Set(),
    activeCheckpoint: null,
    // Virtual clock fallback if audio not ready/blocked
    useVirtualClock: false,
    lastRaf: performance.now(),
    wallClock: 0,
    // Interactive scene overrides (user can tinker live!)
    focusApproach: null,         // 'vm' | 'container' | 'westlake' | null
    selectedStackLayer: null,    // 0..5 | null
    abiStructOverride: null,     // 'sigaction' | 'addrinfo' | 'opensles' | 'stdio' | null
    abiBridgeMode: false,        // false=naive crash, true=bridge fix
    dualModeOverride: null,      // 'preload' | 'dual' | null
    signalInjectedAt: -99,       // wallClock timestamp of signal spike
    gpuMode: "hwui",             // 'hwui' | 'vulkan' | 'webview'
    gpuManualFrame: 0,
    ipcModeOverride: null,       // 'rpc' | 'secondary' | 'install' | null
    upgOh: null,                 // '61' | '70' | null
    upgAnd: null,                // '15' | '17' | null
    ratchetTriggeredAt: -99,
    hoverBox: null,
    hitRegions: [],              // [{x,y,w,h,onClick,tooltip}]
    lastChapterId: null,
    lastCueIdx: -1
  };

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  /* ------------------------------------------------------------------------
     Drawing Primitives
     ------------------------------------------------------------------------ */
  function roundRect(x, y, w, h, r, fill, stroke, lineWidth = 2) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function drawGrid(accent) {
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);
    // Ambient top radial glow
    const grad = ctx.createRadialGradient(W * 0.5, 40, 20, W * 0.5, 160, 620);
    grad.addColorStop(0, accent + "22");
    grad.addColorStop(1, "rgba(7,12,23,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  function drawHeader(ch, subtitle) {
    ctx.fillStyle = C.muted;
    ctx.font = "700 14px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(isZh() ? `第 ${ch.num} / 10 章` : `CHAPTER ${ch.num} / 10`, 54, 88);

    ctx.fillStyle = C.ink;
    ctx.font = "800 28px 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', Inter, -apple-system, sans-serif";
    ctx.fillText(chTitle(ch), 54, 124);

    if (subtitle) {
      ctx.fillStyle = C.ink2;
      ctx.font = "500 15px Inter, -apple-system, sans-serif";
      ctx.fillText(subtitle, 54, 150);
    }
  }

  function drawFlowLine(x1, y1, x2, y2, color, speed = 42, dashed = true, arrow = true) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    if (dashed) {
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -(state.wallClock * speed);
    }
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving packet dot
    const u = (state.wallClock * 0.55) % 1;
    const px = x1 + (x2 - x1) * u;
    const py = y1 + (y2 - y1) * u;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();

    if (arrow) {
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 11 * Math.cos(ang - 0.42), y2 - 11 * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - 11 * Math.cos(ang + 0.42), y2 - 11 * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function addHit(x, y, w, h, tooltip, onClick) {
    state.hitRegions.push({ x, y, w, h, tooltip, onClick });
  }

  function drawLabelCentered(text, cx, y, font, color) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.fillText(text, cx, y);
  }

  /* ------------------------------------------------------------------------
     10 Synchronized Interactive Scene Renderers
     ------------------------------------------------------------------------ */
  function drawSceneApproach(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "Click any column to focus · Watch how syscalls travel to the ARM64 Linux kernel");

    const phase = cue ? cue.phase : "intro";
    const autoFocus = phase === "vm" ? "vm" : phase === "container" ? "container" : (phase === "westlake" || phase === "thesis") ? "westlake" : null;
    const focus = state.focusApproach || autoFocus;

    // Shared Silicon & Host Kernel bottom bar
    roundRect(54, 576, 1172, 62, 12, C.kernel, "#475569", 1.8);
    drawLabelCentered("PHYSICAL ARM64 SILICON + HOST OPENHARMONY LINUX KERNEL", W / 2, 603, "800 15px Inter, sans-serif", C.ink);
    drawLabelCentered("Direct AArch64 Instructions · Virtual Memory (mmap) · futex · epoll · DMA-BUF GPU", W / 2, 624, "600 12.5px 'JetBrains Mono', monospace", C.muted);

    const cols = [
      {
        id: "vm", x: 54, title: "A. Virtual Machine", tag: "2 Kernels · ~2 GB RAM", accent: C.danger, soft: C.dangerSoft,
        boxes: [
          { t: "Android Apps + ART", s: "Guest userland", c: C.androidSoft, st: C.android },
          { t: "2nd Linux Kernel (Guest)", s: "Duplicate scheduler & cache", c: C.dangerSoft, st: C.danger },
          { t: "Hypervisor + virtio-gpu", s: "VM-exit trap on every I/O", c: C.surface2, st: C.danger }
        ]
      },
      {
        id: "container", x: 454, title: "B. Container (Waydroid)", tag: "1 Kernel · 2 Compositors", accent: C.warn, soft: C.warnSoft,
        boxes: [
          { t: "Android Apps + ART + Bionic", s: "Isolated Linux namespaces", c: C.androidSoft, st: C.android },
          { t: "2nd SystemServer & Init", s: "Separate task & audio stack", c: C.warnSoft, st: C.warn },
          { t: "2nd Compositor (SurfaceFlinger)", s: "OH AppMgr has no control", c: C.surface2, st: C.warn }
        ]
      },
      {
        id: "westlake", x: 854, title: "C. Westlake (ADR-0014)", tag: "1 Kernel · Native Bionic", accent: C.android, soft: C.androidSoft,
        boxes: [
          { t: "Unmodified APK + AOSP 17 ART", s: "Real Bionic linker64 · Zero rewrite", c: C.androidSoft, st: C.android },
          { t: "oh-kit (Bionic) + libmc GPU Island", s: "35 OH Kits · 349-sym GPU Shim", c: C.bridgeSoft, st: C.bridge },
          { t: "Real OH Services (BMS/AppMgr/WMS)", s: "APP_ANDROID · resident zygote-x!", c: C.ohSoft, st: C.oh }
        ]
      }
    ];

    cols.forEach((col) => {
      const isFocused = !focus || focus === col.id;
      ctx.save();
      ctx.globalAlpha = isFocused ? 1 : 0.34;
      roundRect(col.x, 180, 372, 354, 14, C.surface, isFocused ? col.accent : C.border, isFocused ? 2.5 : 1.5);
      drawLabelCentered(col.title, col.x + 186, 214, "800 19px Inter, sans-serif", C.ink);
      roundRect(col.x + 76, 226, 220, 24, 999, col.soft, col.accent, 1.2);
      drawLabelCentered(col.tag, col.x + 186, 242, "700 11.5px 'JetBrains Mono', monospace", col.accent);

      col.boxes.forEach((b, i) => {
        const by = 268 + i * 86;
        roundRect(col.x + 22, by, 328, 66, 10, b.c, b.st, 1.5);
        drawLabelCentered(b.t, col.x + 186, by + 28, "700 14.5px Inter, sans-serif", C.ink);
        drawLabelCentered(b.s, col.x + 186, by + 49, "500 12px 'JetBrains Mono', monospace", C.ink2);
        if (i < 2) {
          drawFlowLine(col.x + 186, by + 66, col.x + 186, by + 86, col.accent, 34, true, false);
        }
      });

      drawFlowLine(col.x + 186, 534, col.x + 186, 574, col.accent, isFocused ? 55 : 22, true, true);
      ctx.restore();

      addHit(col.x, 180, 372, 354, `Focus ${col.title}`, () => {
        state.focusApproach = state.focusApproach === col.id ? null : col.id;
      });
    });
  }

  function drawSceneShared(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "Below the kernel line: shared natively on ARM64 Linux · Above the line: exact Westlake bridges");

    const phase = cue ? cue.phase : "shared_hw";
    const hiBottom = phase === "shared_hw" || phase === "syscalls";
    const hiTop = phase === "diffs" || phase === "services";

    // Kernel Boundary Horizon
    ctx.strokeStyle = C.android;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath(); ctx.moveTo(54, 412); ctx.lineTo(1226, 412); ctx.stroke();
    ctx.setLineDash([]);
    roundRect(455, 396, 370, 30, 999, C.bg, C.android, 1.8);
    drawLabelCentered("LINUX ARM64 SYSCALL BOUNDARY", W / 2, 416, "800 12.5px 'JetBrains Mono', monospace", C.android);

    // Top Userspace Differences (Bridged)
    const bridges = [
      { t: "App Runtime", a: "ART (DEX)", b: "ArkTS" },
      { t: "C / C++ ABI", a: "Bionic + __ndk1", b: "musl + __h" },
      { t: "IPC Transport", a: "Android Binder", b: "OH IPC / AF_UNIX" },
      { t: "Window & GPU", a: "Activity / Surface", b: "WMS / RenderSvc" },
      { t: "System Kits", a: "Android SDK/NDK", b: "OHAudio / NetMgr" }
    ];
    bridges.forEach((br, i) => {
      const bx = 54 + i * 238;
      ctx.save();
      ctx.globalAlpha = hiBottom && !hiTop ? 0.45 : 1;
      roundRect(bx, 182, 220, 188, 12, C.surface, hiTop ? C.bridge : C.border, hiTop ? 2.4 : 1.5);
      drawLabelCentered(br.t, bx + 110, 209, "800 14px Inter, sans-serif", C.ink);
      roundRect(bx + 14, 222, 192, 40, 8, C.androidSoft, C.android, 1.2);
      drawLabelCentered(br.a, bx + 110, 246, "700 12px 'JetBrains Mono', monospace", C.android);
      drawFlowLine(bx + 110, 262, bx + 110, 286, C.bridge, 36, true, true);
      roundRect(bx + 14, 286, 192, 26, 6, C.bridge, null, 0);
      drawLabelCentered("WESTLAKE BRIDGE", bx + 110, 303, "800 10.5px 'JetBrains Mono', monospace", "#fff");
      roundRect(bx + 14, 320, 192, 38, 8, C.ohSoft, C.oh, 1.2);
      drawLabelCentered(br.b, bx + 110, 343, "700 12px 'JetBrains Mono', monospace", C.oh);
      ctx.restore();
    });

    // Bottom Shared Kernel Primitives (Zero Translation)
    const shared = [
      { t: "ARM64 ISA", s: "Native CPU exec" },
      { t: "mmap / VM", s: "Zero page copy" },
      { t: "futex & TIDs", s: "Same scheduler" },
      { t: "FDs & epoll", s: "Unified descriptors" },
      { t: "errno 1..133", s: "Identical codes" },
      { t: "DMA-BUF", s: "Shared GPU RAM" }
    ];
    shared.forEach((sh, i) => {
      const sx = 54 + i * 198;
      ctx.save();
      ctx.globalAlpha = hiTop && !hiBottom ? 0.5 : 1;
      roundRect(sx, 456, 182, 146, 12, C.androidSoft, C.android, hiBottom ? 2.4 : 1.5);
      drawLabelCentered("SHARED NATIVELY", sx + 91, 482, "800 10px 'JetBrains Mono', monospace", C.android);
      drawLabelCentered(sh.t, sx + 91, 520, "800 16px Inter, sans-serif", C.ink);
      drawLabelCentered(sh.s, sx + 91, 546, "600 12px 'JetBrains Mono', monospace", C.ink2);
      drawLabelCentered("0% Overhead", sx + 91, 580, "700 11.5px 'JetBrains Mono', monospace", C.android);
      ctx.restore();
    });
  }

  function drawSceneStack(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "Click any layer to inspect · One Bionic-Native OH Process + oh-kit + Narrow libmc GPU Island");

    const layers = [
      { name: "1. Unmodified Android APK", sub: "DEX bytecode · Resources · ARM64 .so (zero rewrite)", c: C.androidSoft, st: C.android, detail: "Zero recompilation, zero .so rewriting. Loaded as-is by AOSP's own /system/android/bin/linker64 from BMS APP_ANDROID base.apk." },
      { name: "2. AOSP 17 ART + Real Bionic libc + Framework", sub: "libart.so (3 patches) · linker64 · 14-seg boot image · HWUI/WebView", c: C.androidSoft, st: C.android, detail: "Real AOSP 17 ART, real Bionic libc/pthreads/stdio/signals, std::__ndk1, HWUI, and WebView run natively on Bionic with zero app-side musl shim." },
      { name: "3. Bionic oh-kit & Musl GPU Island (ADR-0014)", sub: "oh-kit (35 OH subsystems) · libmc (349 musl→Bionic syms) · egl-glue", c: C.bridgeSoft, st: C.bridge, detail: "Inverts the boundary: 35 OH clients are rebuilt for Bionic (oh-kit), while proprietary musl GPU blobs (27 Mali libs or Mesa) stay isolated behind libmc." },
      { name: "4. zygote-x, app-bridge & OH IPC Binder", sub: "BMS APP_ANDROID · resident zygote-x · app-bridge · liboh_binder_transport", c: C.bridgeSoft, st: C.bridge, detail: "AppMgr spawns APP_ANDROID via resident zygote-x (normal_hap + TokenID); app-bridge drives SceneBoard ISession; Binder converges onto OH IPC." },
      { name: "5. OpenHarmony Host Services", sub: "AppMgr · BMS · SceneBoard · RenderService · OHAudio · NetManager", c: C.ohSoft, st: C.oh, detail: "The exact same OH 7.0 system services ArkTS HAPs use—unified kernel UIDs, AccessTokens, focus, MMI/IMF input, GPU compositing, and audio." },
      { name: "6. Shared Linux ARM64 Kernel", sub: "AArch64 CPU · mmap · futex · epoll · DMA-BUF · OH IPC · SELinux", c: C.kernel, st: "#64748b", detail: "Direct native ARM64 execution and syscall servicing with zero hypervisor and zero guest kernel duplication." }
    ];

    const phaseMap = { bottom_up: 5, l6_l5: 4, l4: 3, l3: 2, l2_l1: 0, wrap: 2 };
    const activeIdx = state.selectedStackLayer !== null ? state.selectedStackLayer : (cue && phaseMap[cue.phase] !== undefined ? phaseMap[cue.phase] : 2);

    layers.forEach((l, i) => {
      const y = 178 + i * 74;
      const isAct = i === activeIdx;
      roundRect(54, y, 710, 62, 11, isAct ? l.c : C.surface, isAct ? l.st : C.border, isAct ? 2.8 : 1.4);
      ctx.fillStyle = l.st;
      ctx.fillRect(54, y + 10, 6, 42);
      ctx.textAlign = "left";
      ctx.fillStyle = C.ink;
      ctx.font = "800 16px Inter, sans-serif";
      ctx.fillText(l.name, 78, y + 28);
      ctx.fillStyle = C.ink2;
      ctx.font = "500 12.5px 'JetBrains Mono', monospace";
      ctx.fillText(l.sub, 78, y + 48);

      if (i < layers.length - 1) {
        drawFlowLine(409, y + 62, 409, y + 74, isAct ? l.st : "#475569", 36, true, false);
      }

      addHit(54, y, 710, 62, `Inspect ${l.name}`, () => { state.selectedStackLayer = i; });
    });

    // Right Inspector Card
    const cur = layers[activeIdx];
    roundRect(796, 178, 430, 432, 14, C.surface, cur.st, 2.2);
    roundRect(820, 204, 150, 26, 999, cur.c, cur.st, 1.2);
    drawLabelCentered(`LAYER ${activeIdx + 1} ACTIVE`, 895, 221, "800 11px 'JetBrains Mono', monospace", cur.st);

    ctx.textAlign = "left";
    ctx.fillStyle = C.ink;
    ctx.font = "800 20px Inter, sans-serif";
    wrapText(ctx, cur.name, 820, 264, 382, 26);

    ctx.fillStyle = C.ink2;
    ctx.font = "500 15px Inter, sans-serif";
    wrapText(ctx, cur.detail, 820, 326, 382, 24);

    roundRect(820, 492, 382, 92, 10, C.surface2, C.border, 1.2);
    ctx.fillStyle = C.muted;
    ctx.font = "700 11px 'JetBrains Mono', monospace";
    ctx.fillText("KEY COMPONENTS", 838, 518);
    ctx.fillStyle = C.ink;
    ctx.font = "600 13px 'JetBrains Mono', monospace";
    wrapText(ctx, cur.sub, 838, 544, 346, 20);
  }

  function drawSceneLifecycle(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "ADR-0008 / 0012 / 0014: Native BMS APP_ANDROID → Resident Bionic zygote-x → normal_hap");

    const phase = cue ? cue.phase : "tap_start";
    const stepMap = { tap_start: 0, spawner: 1, registry: 2, confine: 3, ownership: 4, window: 5 };
    const step = stepMap[phase] !== undefined ? stepMap[phase] : 0;

    const nodes = [
      { id: "home", x: 54, y: 196, w: 185, h: 92, t: "OH Home", s: "StartAbility(pkg)", c: C.ohSoft, st: C.oh, on: step >= 0 },
      { id: "appmgr", x: 300, y: 196, w: 225, h: 92, t: "OH AppMgr / BMS", s: "APP_ANDROID · UID", c: C.ohSoft, st: C.oh, on: step >= 0 },
      { id: "spawner", x: 590, y: 186, w: 295, h: 112, t: "zygote-x (Resident Bionic)", s: "AndroidSpawnClient · AT_SECURE", c: C.bridgeSoft, st: C.bridge, on: step >= 1 },
      { id: "reg", x: 940, y: 186, w: 286, h: 112, t: "/system/android & BMS", s: "14-seg ART 17 · RO base.apk", c: C.surface2, st: "#94a3b8", on: step >= 2 },
      { id: "child", x: 360, y: 392, w: 320, h: 124, t: "Bionic App Process", s: "normal_hap · TokenID · linker64", c: C.androidSoft, st: C.android, on: step >= 3 },
      { id: "wms", x: 750, y: 392, w: 225, h: 124, t: "SceneBoard WMS", s: "ISession::Connect", c: C.ohSoft, st: C.oh, on: step >= 5 },
      { id: "rs", x: 1010, y: 392, w: 216, h: 124, t: "OH RenderService", s: "60/120 Hz First Frame", c: C.ohSoft, st: C.oh, on: step >= 5 }
    ];

    // Ownership Firewall Banner
    roundRect(54, 332, 1172, 34, 8, step === 4 ? C.androidSoft : C.surface2, step === 4 ? C.android : C.border, step === 4 ? 2.2 : 1.2);
    drawLabelCentered("▲ SYSTEM READ-ONLY ZONE (/system/android · BMS APP_ANDROID · unmodified base.apk)   |   ▼ APP SANDBOX ZONE (app_uid · normal_hap:s0 · TokenID · 0700 data)", W / 2, 353, "700 11.5px 'JetBrains Mono', monospace", step === 4 ? C.android : C.ink2);

    nodes.forEach((n) => {
      ctx.save();
      ctx.globalAlpha = n.on ? 1 : 0.3;
      roundRect(n.x, n.y, n.w, n.h, 12, n.c, n.st, n.on ? 2.3 : 1.3);
      drawLabelCentered(n.t, n.x + n.w / 2, n.y + n.h / 2 - 6, "800 15.5px Inter, sans-serif", C.ink);
      drawLabelCentered(n.s, n.x + n.w / 2, n.y + n.h / 2 + 18, "600 12px 'JetBrains Mono', monospace", C.ink2);
      ctx.restore();
    });

    if (step >= 0) drawFlowLine(239, 242, 300, 242, C.oh, 42);
    if (step >= 1) drawFlowLine(525, 242, 590, 242, C.bridge, 45);
    if (step >= 2) drawFlowLine(885, 242, 940, 242, "#94a3b8", 45);
    if (step >= 3) drawFlowLine(675, 298, 550, 392, C.android, 50);
    if (step >= 5) {
      drawFlowLine(680, 454, 750, 454, C.bridge, 48);
      drawFlowLine(975, 454, 1010, 454, C.oh, 48);
    }

    // Bottom Status Strip
    const hudItems = [
      ["LAUNCH", "AppMgr → AndroidSpawnClient"],
      ["SCRIPTS", "0 shell scripts · 0 HAP clones"],
      ["SANDBOX", step >= 3 ? "normal_hap:s0 + TokenID" : "Preparing..."],
      ["LINKER", step >= 4 ? "/system/android/bin/linker64" : "Preloaded in zygote-x"],
      ["WINDOW", step >= 5 ? "SceneBoard ISession Live" : "Pending Attach"]
    ];
    hudItems.forEach(([k, v], i) => {
      const hx = 54 + i * 238;
      roundRect(hx, 554, 224, 68, 10, C.surface, C.border, 1.3);
      ctx.textAlign = "left";
      ctx.fillStyle = C.muted;
      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillText(k, hx + 14, 578);
      ctx.fillStyle = C.ink;
      ctx.font = "700 13px 'JetBrains Mono', monospace";
      ctx.fillText(v, hx + 14, 603);
    });
  }

  function drawSceneAbiClash(ch, cue) {
    const phase = cue ? cue.phase : "sigaction";
    const autoStruct = phase === "addrinfo" ? "addrinfo" : phase === "opensles" ? "opensles" : phase === "stdio_cpp" ? "stdio" : "sigaction";
    const activeStruct = state.abiStructOverride || autoStruct;
    const isFix = state.abiBridgeMode;

    drawGrid(isFix ? C.android : C.danger);
    drawHeader(ch, "Use the live buttons in the top-right corner to toggle Crash vs. Bridge Mode or switch structs!");

    const configs = {
      sigaction: {
        title: "struct sigaction & sigset_t (32 B vs. 152 B)",
        topLabel: isFix ? "Android Stack Frame — Untouched Neighbors (32 B Exact)" : "Android Stack Frame — 120-BYTE STACK OVERFLOW!",
        topSegs: isFix
          ? [
              { w: 0.14, t: "sa_flags", s: "4B +0", c: C.androidSoft, st: C.android },
              { w: 0.18, t: "sa_handler", s: "8B +8", c: C.androidSoft, st: C.android },
              { w: 0.16, t: "sa_mask", s: "8B +16", c: C.androidSoft, st: C.android },
              { w: 0.14, t: "restorer", s: "8B +24", c: C.androidSoft, st: C.android },
              { w: 0.20, t: "Local Vars", s: "SAFE", c: C.surface2, st: C.border },
              { w: 0.18, t: "Saved LR (x30)", s: "SAFE", c: C.surface2, st: C.border }
            ]
          : [
              { w: 0.12, t: "flags", s: "+0", c: C.androidSoft, st: C.android },
              { w: 0.15, t: "handler", s: "+8", c: C.androidSoft, st: C.android },
              { w: 0.13, t: "mask 8B", s: "+16", c: C.androidSoft, st: C.android },
              { w: 0.11, t: "rest", s: "+24", c: C.androidSoft, st: C.android },
              { w: 0.26, t: "SMASHED LOCALS!", s: "+32..+135", c: C.danger, st: "#fff", pulse: true },
              { w: 0.23, t: "SMASHED LR → SIGSEGV!", s: "+136..+151", c: C.danger, st: "#fff", pulse: true }
            ],
        botLabel: isFix ? "Real AOSP Bionic libc.so (ADR-0014 Bionic-Native — Zero Translation Needed)" : "OH musl sigaction() Writes 152 Bytes Directly Into 32-Byte Android Buffer",
        botSegs: isFix
          ? [
              { w: 0.34, t: "Native Bionic sigaction()", s: "Direct 32 B struct", c: C.androidSoft, st: C.android },
              { w: 0.33, t: "Direct ARM64 rt_sigaction", s: "Same Linux kernel ABI", c: C.bridgeSoft, st: C.bridge },
              { w: 0.33, t: "Native ART sigchain", s: "0 locks · 0 dladdr()", c: C.androidSoft, st: C.android }
            ]
          : [
              { w: 0.16, t: "sa_handler", s: "8B +0 (swapped!)", c: C.ohSoft, st: C.oh },
              { w: 0.13, t: "sa_flags", s: "8B +8", c: C.ohSoft, st: C.oh },
              { w: 0.13, t: "restorer", s: "8B +16", c: C.ohSoft, st: C.oh },
              { w: 0.58, t: "OH musl sigset_t — 128 BYTES OVERFLOWING STACK!", s: "+24..+151", c: C.dangerSoft, st: C.danger, pulse: true }
            ]
      },
      addrinfo: {
        title: "struct addrinfo (Same 48 B Size — Swapped Pointers at +32 & +40!)",
        topLabel: isFix ? "Real AOSP Bionic getaddrinfo() — Native Layout & BSD Codes" : "OH musl addrinfo (+32 = ai_addr, +40 = ai_canonname)",
        topSegs: [
          { w: 0.34, t: "flags / family / socktype / len", s: "24 B (+0..+23)", c: isFix ? C.androidSoft : C.ohSoft, st: isFix ? C.android : C.oh },
          { w: 0.30, t: isFix ? "ai_canonname (char*)" : "ai_addr (sockaddr*)", s: "+32", c: isFix ? C.androidSoft : C.danger, st: isFix ? C.android : "#fff", pulse: !isFix },
          { w: 0.24, t: isFix ? "ai_addr (sockaddr*)" : "ai_canonname (char*)", s: "+40", c: isFix ? C.androidSoft : C.danger, st: isFix ? C.android : "#fff", pulse: !isFix },
          { w: 0.12, t: "next", s: "+48", c: C.surface2, st: C.border }
        ],
        botLabel: isFix ? "Every Android DSO Calls Native Bionic + OH NetManager via Bionic oh-kit" : "Android DSO Reads Hostname as IP Address & Crashes in freeaddrinfo()!",
        botSegs: isFix
          ? [
              { w: 0.34, t: "Real Bionic DNS Resolver", s: "Native AI_* & EAI_*", c: C.androidSoft, st: C.android },
              { w: 0.33, t: "OH DNS via oh-kit/netconn", s: "Bionic-rebuilt client", c: C.bridgeSoft, st: C.bridge },
              { w: 0.33, t: "Native Bionic freeaddrinfo()", s: "Zero pointer swap", c: C.androidSoft, st: C.android }
            ]
          : [
              { w: 0.50, t: "Reads binary IP bytes as UTF-8 string!", s: "ICU / folly abort", c: C.dangerSoft, st: C.danger, pulse: true },
              { w: 0.50, t: "freeaddrinfo() frees interior aibuf pointer!", s: "Heap corruption", c: C.dangerSoft, st: C.danger, pulse: true }
            ]
      },
      opensles: {
        title: "OpenSL ES SLuint32 (Android 4-Byte uint32 vs. OH 8-Byte unsigned long)",
        topLabel: "Android Game SLDataFormat_PCM (4-Byte Fields)",
        topSegs: [
          { w: 0.18, t: "type=PCM", s: "4B +0", c: C.androidSoft, st: C.android },
          { w: 0.18, t: "ch = 2", s: "4B +4", c: C.androidSoft, st: C.android },
          { w: 0.24, t: "48,000,000 mHz", s: "4B +8", c: C.androidSoft, st: C.android },
          { w: 0.20, t: "16-bit", s: "4B +12", c: C.androidSoft, st: C.android },
          { w: 0.20, t: "mask/end", s: "8B +16", c: C.androidSoft, st: C.android }
        ],
        botLabel: isFix ? "Two-Faced libOpenSLES Adapter Widens 4B → 8B + Push→Pull Buffer Queue" : "OH Reads Adjacent 4B Fields Fused Into One 64-Bit Garbage Integer!",
        botSegs: isFix
          ? [
              { w: 0.34, t: "4B Android Vtables", s: "SL_IID_ANDROIDSIMPLEBQ", c: C.androidSoft, st: C.android },
              { w: 0.33, t: "Widen 4B → 8B + Canon IIDs", s: "Push → OH Pull queue", c: C.bridgeSoft, st: C.bridge },
              { w: 0.33, t: "OH 8B SLDataFormat_PCM", s: "Clean OHAudio playback", c: C.ohSoft, st: C.oh }
            ]
          : [
              { w: 0.36, t: "type = (2<<32) | PCM !", s: "+0..+7 fused", c: C.danger, st: "#fff", pulse: true },
              { w: 0.34, t: "channels = 0x1002dc6c00 !", s: "+8..+15 fused", c: C.danger, st: "#fff", pulse: true },
              { w: 0.30, t: "Out-param writes 8B→4B!", s: "Stack clobber", c: C.dangerSoft, st: C.danger, pulse: true }
            ]
      },
      stdio: {
        title: "Legacy __sF[3] (152 B Inline FILEs) & C++ libc++ (std::__ndk1 vs std::__h)",
        topLabel: isFix ? "Real AOSP Bionic OpenBSD stdio (__sF[3]) Natively Inside Bionic Process" : "Untranslated &__sF[2] Passed Directly to OH musl vfprintf()",
        topSegs: isFix
          ? [
              { w: 0.50, t: "Native AOSP Bionic libc + __sF[3]", s: "Full OpenBSD stdio out of the box", c: C.androidSoft, st: C.android },
              { w: 0.50, t: "Direct Linux FDs (0, 1, 2, files)", s: "Zero musl FILE* mismatch", c: C.bridgeSoft, st: C.bridge }
            ]
          : [
              { w: 0.42, t: "Android &__sF[2] (152 B struct)", s: "Not a musl FILE*", c: C.androidSoft, st: C.android },
              { w: 0.58, t: "musl dereferences f->write at wrong offset → SIGSEGV!", s: "Instant crash", c: C.danger, st: "#fff", pulse: true }
            ],
        botLabel: isFix ? "AOSP linker64 Keeps std::__ndk1 Native & Quarantines OH std::__h in GPU Island" : "OH Global Linker Scope Binds APK C++ Imports to OH std::__h",
        botSegs: isFix
          ? [
              { w: 0.50, t: "APK binds to real libc++_shared.so (std::__ndk1)", s: "Default Bionic app namespace", c: C.androidSoft, st: C.android },
              { w: 0.50, t: "OH libc++ (std::__h) isolated in GPU Island", s: "Only Mali/Mesa 27 vendor libs via libmc", c: C.ohSoft, st: C.oh }
            ]
          : [
              { w: 0.50, t: "APK expects std::__ndk1::string", s: "Android NDK ABI", c: C.androidSoft, st: C.android },
              { w: 0.50, t: "OH exports std::__h::string → Symbol Missing!", s: "dlopen() fails", c: C.dangerSoft, st: C.danger, pulse: true }
            ]
      }
    };

    const cfg = configs[activeStruct];
    roundRect(54, 178, 1172, 42, 10, C.surface, isFix ? C.android : C.danger, 1.8);
    drawLabelCentered(cfg.title, W / 2, 205, "800 18px Inter, sans-serif", C.ink);

    function drawMemStrip(y, label, segs) {
      ctx.textAlign = "left";
      ctx.fillStyle = C.ink2;
      ctx.font = "700 14px 'JetBrains Mono', monospace";
      ctx.fillText(label, 54, y - 12);

      let cx = 54;
      const totalW = 1172;
      segs.forEach((sg) => {
        const sw = Math.round(totalW * sg.w);
        const pulseAlpha = sg.pulse ? 0.72 + 0.28 * Math.sin(state.wallClock * 7) : 1;
        ctx.save();
        ctx.globalAlpha = pulseAlpha;
        roundRect(cx + 2, y, sw - 4, 110, 9, sg.c, sg.st, sg.pulse ? 2.6 : 1.6);
        drawLabelCentered(sg.t, cx + sw / 2, y + 48, "800 14px 'JetBrains Mono', monospace", sg.st === "#fff" ? "#fff" : C.ink);
        drawLabelCentered(sg.s, cx + sw / 2, y + 76, "600 12px 'JetBrains Mono', monospace", sg.st === "#fff" ? "#fee2e2" : C.ink2);
        ctx.restore();
        cx += sw;
      });
    }

    drawMemStrip(264, cfg.topLabel, cfg.topSegs);
    drawMemStrip(434, cfg.botLabel, cfg.botSegs);

    // Status footer banner
    roundRect(54, 574, 1172, 54, 10, isFix ? C.androidSoft : C.dangerSoft, isFix ? C.android : C.danger, 1.8);
    drawLabelCentered(
      isFix ? "✓ BIONIC-NATIVE (ADR-0014): Apps execute real AOSP Bionic directly — zero Bionic-on-musl struct translation!" : "💥 NAIVE MODE: Incompatible userspace byte layouts corrupt stack frames, pointers, or audio buffers!",
      W / 2, 606, "700 15px Inter, sans-serif", isFix ? C.android : "#fecaca"
    );
  }

  function drawSceneDualDomain(ch, cue) {
    const phase = cue ? cue.phase : "why_preload_fails";
    const autoMode = (phase === "why_preload_fails" || phase === "deadlock" || phase === "undecidable") ? "preload" : "dual";
    const mode = state.dualModeOverride || autoMode;
    const sigAge = state.wallClock - state.signalInjectedAt;
    const sigActive = sigAge >= 0 && sigAge < 4.0;

    drawGrid(mode === "dual" ? C.android : C.danger);
    drawHeader(ch, mode === "preload"
      ? "Why musl-host + LD_PRELOAD + dladdr() fails: signal deadlocks & endless APK shim chasing"
      : "ADR-0014 Inverted Boundary: Bionic-Native App Process + Bionic oh-kit + Bounded libmc GPU Island");

    if (mode === "preload") {
      roundRect(54, 178, 1172, 444, 14, C.surface, C.danger, 2);
      drawLabelCentered("ONE SHARED OH ld-musl GLOBAL SCOPE + LD_PRELOAD INTERPOSER", W / 2, 212, "800 14px 'JetBrains Mono', monospace", C.danger);

      roundRect(100, 244, 300, 96, 11, C.androidSoft, C.android, 1.8);
      drawLabelCentered("Thread A: Android .so", 250, 282, "800 16px Inter, sans-serif", C.ink);
      drawLabelCentered("Signal arrives → calls sigaction()", 250, 308, "600 12.5px 'JetBrains Mono', monospace", C.ink2);

      roundRect(880, 244, 300, 96, 11, C.ohSoft, C.oh, 1.8);
      drawLabelCentered("Thread B: OH / ART Thread", 1030, 282, "800 16px Inter, sans-serif", C.ink);
      drawLabelCentered("Inside dlopen() — HOLDS LOADER LOCK", 1030, 308, "600 12.5px 'JetBrains Mono', monospace", C.oh);

      const deadlocked = sigActive || phase === "deadlock";
      roundRect(410, 392, 460, 108, 12, deadlocked ? C.danger : C.dangerSoft, C.danger, 2.5);
      drawLabelCentered("LD_PRELOAD sigaction() calls dladdr()", W / 2, 434, "800 17px Inter, sans-serif", deadlocked ? "#fff" : C.ink);
      drawLabelCentered(deadlocked ? "⛔ DEADLOCK! Waits forever on musl loader lock!" : "Tries to acquire musl loader lock inside signal handler", W / 2, 466, "700 13.5px 'JetBrains Mono', monospace", deadlocked ? "#fee2e2" : C.danger);

      drawFlowLine(250, 340, 520, 392, C.danger, 55);
      drawFlowLine(1030, 340, 760, 392, C.oh, 55);

      roundRect(140, 534, 1000, 62, 10, C.surface2, C.border, 1.4);
      drawLabelCentered("Also fails on: tail calls · function pointers · /proc/self/fd/N · 506+ musl shim chasing infinite APKs", W / 2, 570, "700 14px 'JetBrains Mono', monospace", C.warn);
    } else {
      // Left (Main World): Bionic-Native App Process
      roundRect(54, 178, 720, 444, 14, C.androidSoft, C.android, 2.2);
      drawLabelCentered("BIONIC-NATIVE APP PROCESS (/system/android/bin/linker64)", 414, 210, "800 14px 'JetBrains Mono', monospace", C.android);

      roundRect(84, 232, 660, 96, 10, C.surface, C.android, 1.6);
      drawLabelCentered("Unmodified APKs · AOSP 17 ART (3 patches) · WebView", 414, 266, "800 17px Inter, sans-serif", C.ink);
      drawLabelCentered("Real Bionic libc · RELR · APS2 · IFUNC · DF_STATIC_TLS · std::__ndk1 · Zero .so rewrite", 414, 296, "600 12px 'JetBrains Mono', monospace", C.ink2);

      roundRect(84, 352, 660, 120, 10, C.bridgeSoft, C.bridge, 2);
      drawLabelCentered("Bionic oh-kit (35 OH Client Subsystems Rebuilt for Bionic)", 414, 384, "800 16.5px Inter, sans-serif", C.ink);
      drawLabelCentered("samgr · ipc · wms · rs · mmi · imf · audio · camera · bms · ability · datashare", 414, 412, "600 12px 'JetBrains Mono', monospace", C.ink2);
      drawLabelCentered(sigActive ? "✓ Native Bionic sigaction() in 12 ns — ZERO dladdr(), ZERO musl lock!" : "~12.3k OH 7.0 files + 98 patches · Bounded per-OH-release refresh (ADR-0014 S1)", 414, 444, "700 12.5px 'JetBrains Mono', monospace", sigActive ? C.android : "#c7d2fe");

      roundRect(84, 498, 660, 92, 10, C.kernel, "#64748b", 1.6);
      drawLabelCentered("Direct Linux ARM64 Syscalls + OH Kernel IPC / Sockets / DMA-BUF", 414, 534, "800 15px Inter, sans-serif", C.ink);
      drawLabelCentered("Real Bionic libc executes directly on kernel — zero app-side musl shim!", 414, 562, "600 12px 'JetBrains Mono', monospace", C.android);

      drawFlowLine(414, 328, 414, 352, C.android, 46);
      drawFlowLine(414, 472, 414, 498, C.bridge, 46);

      // Right: Narrow Bounded Musl GPU Island
      roundRect(814, 178, 412, 444, 14, C.ohSoft, C.oh, 2);
      drawLabelCentered("BOUNDED MUSL GPU ISLAND", 1020, 210, "800 14px 'JetBrains Mono', monospace", C.oh);

      roundRect(842, 236, 356, 112, 10, C.surface, C.oh, 1.5);
      drawLabelCentered("Mali / Mesa GPU Driver Blob", 1020, 272, "800 16px Inter, sans-serif", C.ink);
      drawLabelCentered("D600: libGLES_mali + 27 musl vendor libs", 1020, 298, "600 12px 'JetBrains Mono', monospace", C.ink2);
      drawLabelCentered("+ OH libc++ (std::__h quarantined here)", 1020, 322, "600 12px 'JetBrains Mono', monospace", C.oh);

      roundRect(842, 376, 356, 102, 10, C.bridgeSoft, C.bridge, 1.8);
      drawLabelCentered("libmc + egl-glue", 1020, 412, "800 16.5px Inter, sans-serif", C.ink);
      drawLabelCentered("349 musl → Bionic symbols only", 1020, 440, "700 13px 'JetBrains Mono', monospace", C.android);
      drawLabelCentered("Bounded per-SoC GPU island", 1020, 462, "600 11.5px 'JetBrains Mono', monospace", C.ink2);

      roundRect(842, 504, 356, 86, 10, C.surface, C.oh, 1.4);
      drawLabelCentered("Isolated Linker Namespace", 1020, 538, "800 15px Inter, sans-serif", C.ink);
      drawLabelCentered("Zero musl libc leak into APK world", 1020, 564, "600 12px 'JetBrains Mono', monospace", C.ink2);

      drawFlowLine(1020, 348, 1020, 376, C.oh, 40);
      drawFlowLine(1020, 478, 1020, 504, C.bridge, 40);
      drawFlowLine(744, 412, 842, 412, C.bridge, 44);
    }
  }

  function drawSceneGraphics(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "Switch between HWUI / Vulkan / WebView in the top-right corner · Watch DMA-BUF slots cycle");

    const modeTitles = {
      hwui: ["Android Views / Compose", "HWUI + Skia RenderThread"],
      vulkan: ["Unity / Unreal / Godot 3D", "VK_KHR_android_surface / GLES3"],
      webview: ["Chromium / WebView", "Viz Compositor + ASurfaceTransaction"]
    };
    const [mTop, mSub] = modeTitles[state.gpuMode];
    const fIdx = Math.floor(state.wallClock * 0.85) + state.gpuManualFrame;

    // 3 Pipeline Blocks
    roundRect(54, 192, 330, 178, 14, C.androidSoft, C.android, 2);
    drawLabelCentered(mTop, 219, 238, "800 18px Inter, sans-serif", C.ink);
    drawLabelCentered(mSub, 219, 268, "600 13px 'JetBrains Mono', monospace", C.ink2);
    roundRect(96, 300, 246, 42, 8, C.android, null, 0);
    drawLabelCentered(`GPU Rendering → Slot #${(fIdx % 3) + 1}`, 219, 326, "800 13.5px 'JetBrains Mono', monospace", "#052e16");

    roundRect(474, 192, 332, 178, 14, C.bridgeSoft, C.bridge, 2.2);
    drawLabelCentered("Westlake Two-Faced NDK Shim", 640, 236, "800 18px Inter, sans-serif", C.ink);
    drawLabelCentered("ANativeWindow ↔ OHNativeWindow", 640, 266, "600 12.5px 'JetBrains Mono', monospace", C.ink2);
    drawLabelCentered("AHardwareBuffer ↔ OH_NativeBuffer", 640, 288, "600 12.5px 'JetBrains Mono', monospace", C.ink2);
    drawLabelCentered("0 PIXELS COPIED · SyncFence FD", 640, 332, "800 15px 'JetBrains Mono', monospace", C.android);

    roundRect(896, 192, 330, 178, 14, C.ohSoft, C.oh, 2);
    drawLabelCentered("OH RenderService", 1061, 238, "800 18px Inter, sans-serif", C.ink);
    drawLabelCentered("Hardware Compositor (60/120 Hz)", 1061, 268, "600 13px 'JetBrains Mono', monospace", C.ink2);
    roundRect(938, 300, 246, 42, 8, C.oh, null, 0);
    drawLabelCentered(`Scanning Out ← Slot #${((fIdx + 1) % 3) + 1}`, 1061, 326, "800 13.5px 'JetBrains Mono', monospace", "#fff");

    drawFlowLine(384, 281, 474, 281, C.android, 55);
    drawFlowLine(806, 281, 896, 281, C.oh, 55);

    // 3-Slot Kernel DMA-BUF Swapchain Ring
    roundRect(54, 412, 1172, 210, 14, C.surface, C.border, 1.6);
    drawLabelCentered("SHARED KERNEL GPU VRAM (DMA-BUF TRIPLE-BUFFER SWAPCHAIN RING)", W / 2, 444, "800 13px 'JetBrains Mono', monospace", C.muted);

    const roleInfo = [
      { lbl: "RENDERING (Android GPU)", c: C.androidSoft, st: C.android, sub: "GPU shader writing directly" },
      { lbl: "QUEUED (SyncFence FD)", c: C.bridgeSoft, st: C.bridge, sub: "Handle passed · 0 B copied" },
      { lbl: "DISPLAYING (OH VSync)", c: C.ohSoft, st: C.oh, sub: "RenderService scanning out" }
    ];
    for (let s = 0; s < 3; s++) {
      const r = roleInfo[(s + fIdx) % 3];
      const sx = 94 + s * 372;
      roundRect(sx, 466, 336, 128, 12, r.c, r.st, 2.2);
      drawLabelCentered(`DMA-BUF Slot #${s + 1}`, sx + 168, 502, "800 17px 'JetBrains Mono', monospace", C.ink);
      drawLabelCentered(r.lbl, sx + 168, 534, "800 14px Inter, sans-serif", r.st);
      drawLabelCentered(r.sub, sx + 168, 564, "600 12.5px 'JetBrains Mono', monospace", C.ink2);
    }
  }

  function drawSceneIpc(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "Click top-right buttons to trigger Binder RPC, Secondary Process Spawn, or Play Install Session");

    const phase = cue ? cue.phase : "socketbinder";
    const autoIpc = phase === "install_flow" ? "install" : phase === "play_multi" ? "secondary" : "rpc";
    const mode = state.ipcModeOverride || autoIpc;

    const specs = {
      rpc: {
        left: ["Isolated Bionic App", "uid=20010042 (normal_hap)", "IBinder.transact()", "Parcel + sealed memfd"],
        mid: ["OH IPC / SocketBinder", "liboh_binder_transport.so", "+ FD / F_SEAL_SHRINK", "+ Kernel GetCallingUid()", "2,000-call stress contract"],
        right: ["Shared Play / microG Host", "uid=20010008 (APP_ANDROID)", "Route A: OP6/N30/8T Play", "Route B: D600 microG"]
      },
      secondary: {
        left: ["Primary Bionic Process", "uid=20010042 (normal_hap)", "Declares :persistent", "or isolatedProcess"],
        mid: ["OH AppMgr + zygote-x", "Checks BMS manifest", "APP_ANDROID processes", "AppMgr Sibling Record", "Isolated UID if isolated"],
        right: ["Secondary / Isolated Proc", "com.app:persistent", "normal_hap · OH IPC", "Survives UI; ends on stop"]
      },
      install: {
        left: ["Play / Aurora (Unpriv)", "Downloads APK + splits", "Closes write FDs", "User confirms install"],
        mid: ["OH BMS + libapk_installer", "Verifies APK v2/v3 certs", "Copies base.apk unmodified", "Zero HAP clone / .so edit", "Registers APP_ANDROID"],
        right: ["OH Home + AppMgr", "Kernel UID + TokenID", "Adds Home Screen Icon", "Ready for zygote-x!"]
      }
    };
    const sp = specs[mode];

    roundRect(54, 210, 326, 286, 14, C.androidSoft, C.android, 2);
    drawLabelCentered(sp.left[0], 217, 260, "800 18px Inter, sans-serif", C.ink);
    sp.left.slice(1).forEach((ln, i) => drawLabelCentered(ln, 217, 310 + i * 44, "600 14px 'JetBrains Mono', monospace", C.ink2));

    roundRect(454, 196, 372, 314, 14, C.bridgeSoft, C.bridge, 2.4);
    drawLabelCentered(sp.mid[0], 640, 246, "800 19px Inter, sans-serif", C.ink);
    sp.mid.slice(1).forEach((ln, i) => drawLabelCentered(ln, 640, 294 + i * 44, "700 13.5px 'JetBrains Mono', monospace", "#e0e7ff"));

    roundRect(900, 210, 326, 286, 14, C.ohSoft, C.oh, 2);
    drawLabelCentered(sp.right[0], 1063, 260, "800 18px Inter, sans-serif", C.ink);
    sp.right.slice(1).forEach((ln, i) => drawLabelCentered(ln, 1063, 310 + i * 44, "600 14px 'JetBrains Mono', monospace", C.ink2));

    drawFlowLine(380, 353, 454, 353, C.bridge, 52);
    drawFlowLine(826, 353, 900, 353, C.oh, 52);

    roundRect(54, 540, 1172, 74, 12, C.surface, C.border, 1.4);
    drawLabelCentered("Zero /dev/binder kernel driver needed · Kernel-authenticated credentials · Sealed shared memory · Atomic commits", W / 2, 583, "700 15px Inter, sans-serif", C.ink2);
  }

  function drawSceneUpgrades(ch, cue) {
    const phase = cue ? cue.phase : "upgrade_q";
    const isOH7 = state.upgOh ? state.upgOh === "70" : (phase === "oh_churn" || phase === "bottom_face" || phase === "a17_delta");
    const isA17 = state.upgAnd ? state.upgAnd === "17" : (phase === "android_compat" || phase === "a17_delta");

    drawGrid(isOH7 ? C.oh : C.warn);
    drawHeader(ch, "Toggle OH 6.1 ↔ 7.0 and Android 15 ↔ 17 live in the top-right corner!");

    // Layer 1: Existing APKs (always green & safe!)
    roundRect(54, 184, 1172, 86, 12, C.androidSoft, C.android, 2.2);
    drawLabelCentered("Existing Android APKs (targetSdk ≤ 35) — PRESERVED VIA COMPATIBILITY GATES", W / 2, 218, "800 18px Inter, sans-serif", C.ink);
    drawLabelCentered(isA17 ? "CompatChanges isolate new API 37 rules · New API 37 Play Store apps gain LIBC_36/37, 16KB pages, adaptive resize, Vulkan+ANGLE" : "Android preserves strong backward compatibility across annual releases", W / 2, 248, "600 13px 'JetBrains Mono', monospace", C.ink2);

    // Layer 2: Top Boundary
    roundRect(54, 296, 1172, 92, 12, C.bridgeSoft, isA17 ? C.android : C.bridge, isA17 ? 2.8 : 1.8);
    drawLabelCentered(`TOP BOUNDARY · Native Bionic + AOSP ${isA17 ? "17 r1 (Soong · 3 ART Patches)" : "15 (API 35)"}`, W / 2, 332, "800 17px Inter, sans-serif", C.ink);
    drawLabelCentered(isA17 ? "Native LIBC_36/37 · 16 KB page-size safe · Safer Native DCL · SDK_INT 37 gated on Play + D600 resize" : "LIBC..LIBC_35 verified · Minimal mirrored AOSP patches (68 files) make rebases routine", W / 2, 362, "600 12.5px 'JetBrains Mono', monospace", "#e0e7ff");

    // Layer 3: Bottom Boundary (Shock Absorber)
    const shockPulse = isOH7 ? 0.78 + 0.22 * Math.sin(state.wallClock * 6) : 1;
    ctx.save();
    ctx.globalAlpha = shockPulse;
    roundRect(54, 414, 1172, 92, 12, C.bridgeSoft, isOH7 ? C.oh : C.bridge, isOH7 ? 3 : 1.8);
    drawLabelCentered(`BOTTOM BOUNDARY · Bionic oh-kit + libmc GPU Island (${isOH7 ? "OH 7.0.0.39 — Absorbing Churn!" : "OH 6.1 Profile"})`, W / 2, 450, "800 17px Inter, sans-serif", C.ink);
    drawLabelCentered(isOH7 ? "35 Bionic oh-kit subsystems + 38 ohos_patches + 349-sym libmc isolate OH innerkits from Android APKs!" : "Bounded oh-kit + mirrored patches decouple OH innerkits from Bionic apps", W / 2, 480, "600 12.5px 'JetBrains Mono', monospace", isOH7 ? "#fed7aa" : C.ink2);
    ctx.restore();

    // Layer 4: OH Firmware
    roundRect(54, 532, 1172, 90, 12, isOH7 ? C.warnSoft : C.ohSoft, C.oh, 2);
    drawLabelCentered(`OpenHarmony ${isOH7 ? "7.0" : "6.1"} Host Firmware (musl + OH Innerkits + Linux ARM64)`, W / 2, 568, "800 17px Inter, sans-serif", C.ink);
    drawLabelCentered(isOH7 ? "Measured Reality: 28 / 48 linked OH libraries removed C++ symbols from OH 6.1 → 7.0 (42/48 any change)!" : "OH 6.1 host firmware ABI baseline (48 libraries tracked in oh61-firmware-abi.json)", W / 2, 598, "700 13px 'JetBrains Mono', monospace", isOH7 ? C.warn : C.ink2);

    drawFlowLine(320, 270, 320, 296, C.android, 40);
    drawFlowLine(640, 388, 640, 414, C.bridge, 40);
    drawFlowLine(960, 506, 960, 532, C.oh, 48);
  }

  function drawSceneVerification(ch, cue) {
    drawGrid(ch.color);
    drawHeader(ch, "ADR-0010: Contract layers + HK1000 function journeys — click 'Trigger Bug Ratchet' to watch self-hardening!");

    const phase = cue ? cue.phase : "million_myth";
    const rAge = state.wallClock - state.ratchetTriggeredAt;
    const ratchetStep = (rAge >= 0 && rAge < 6.0) ? Math.floor(rAge / 1.4) : (phase === "ratchet" ? Math.floor(state.wallClock % 4) : -1);

    const tiers = [
      { n: 4, w: 500, y: 192, c: C.ohSoft, st: C.oh, t: "Layer 4 · HK1000 Function Journeys (Primary Metric)", s: "Compared vs. stock Android 15 + bug ratchet" },
      { n: 3, w: 690, y: 288, c: C.androidSoft, st: C.android, t: "Layer 3 · Cluster-Derived Reference Apps", s: "Compose · Flutter · Unity · WebView · GMS · Meta · WebRTC" },
      { n: 2, w: 890, y: 384, c: C.bridgeSoft, st: C.bridge, t: "Layer 2 · Upstream Conformance & Security Suites", s: "AOSP bionic-unit-tests · ART · dEQP · Targeted CTS · Red-Team" },
      { n: 1, w: 1120, y: 480, c: C.surface2, st: "#14b8a6", t: "Layer 1 · Build-Time Static & ABI Proofs (0s Device Time)", s: "All NDK .map.txt & _SC_* gates · OH host behavioral probe · scanner.py" }
    ];

    tiers.forEach((tr, i) => {
      const tx = (W - tr.w) / 2;
      const isLit = ratchetStep === i || (ratchetStep === -1 && ((phase === "l1_l2" && tr.n <= 2) || (phase === "l3_l4" && tr.n >= 3) || phase === "closing"));
      roundRect(tx, tr.y, tr.w, 80, 12, isLit ? tr.c : C.surface, isLit ? tr.st : C.border, isLit ? 2.8 : 1.5);
      drawLabelCentered(tr.t, W / 2, tr.y + 34, "800 16.5px Inter, sans-serif", C.ink);
      drawLabelCentered(tr.s, W / 2, tr.y + 59, "600 12.5px 'JetBrains Mono', monospace", C.ink2);
    });

    // Bug-to-Contract Ratchet Curved Arrow on Left
    if (ratchetStep >= 0) {
      drawFlowLine(124, 232, 124, 520, C.android, 70);
      roundRect(54, 342, 140, 52, 8, C.android, null, 0);
      drawLabelCentered("BUG RATCHET", 124, 364, "800 12px 'JetBrains Mono', monospace", "#052e16");
      drawLabelCentered("App Crash → CI Gate", 124, 382, "700 10.5px 'JetBrains Mono', monospace", "#052e16");
    }

    roundRect(80, 582, 1120, 46, 10, C.surface, "#14b8a6", 1.5);
    drawLabelCentered("Honest Platform Tiers: Tier 0 (ABI+Launch) → Tier 1 (64-bit Apps) → Tier 2 (ADR-0009 + A17)  |  Excludes: 32-bit-only, Widevine L1, Strong Integrity", W / 2, 610, "600 12.5px 'JetBrains Mono', monospace", C.ink2);
  }

  function wrapText(context, text, x, y, maxW, lineH) {
    const words = text.split(" ");
    let line = "";
    let cy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (context.measureText(test).width > maxW && line) {
        context.fillText(line, x, cy);
        line = words[i];
        cy += lineH;
      } else {
        line = test;
      }
    }
    if (line) context.fillText(line, x, cy);
  }

  /* ------------------------------------------------------------------------
     On-Stage Live Interactive Control Buttons per Scene
     ------------------------------------------------------------------------ */
  function renderStageLiveControls(ch) {
    const wrap = $("#stageLiveControls");
    if (!ch) { wrap.innerHTML = ""; return; }

    if (ch.scene === "abiclash") {
      const curS = state.abiStructOverride || "sigaction";
      wrap.innerHTML = `
        <button class="stage-btn ${!state.abiBridgeMode ? "danger" : ""}" data-act="abi-naive">${sBtn("abi-naive", "💥 Naive Crash")}</button>
        <button class="stage-btn ${state.abiBridgeMode ? "emerald" : ""}" data-act="abi-fix">${sBtn("abi-fix", "✓ Native Bionic (ADR-0014)")}</button>
        <button class="stage-btn ${curS === "sigaction" ? "active" : ""}" data-act="s-sigaction">sigaction</button>
        <button class="stage-btn ${curS === "addrinfo" ? "active" : ""}" data-act="s-addrinfo">addrinfo</button>
        <button class="stage-btn ${curS === "opensles" ? "active" : ""}" data-act="s-opensles">OpenSL</button>
        <button class="stage-btn ${curS === "stdio" ? "active" : ""}" data-act="s-stdio">__sF/C++</button>
      `;
    } else if (ch.scene === "dualdomain") {
      wrap.innerHTML = `
        <button class="stage-btn ${state.dualModeOverride === "preload" ? "danger" : ""}" data-act="d-preload">${sBtn("d-preload", "musl + LD_PRELOAD")}</button>
        <button class="stage-btn ${state.dualModeOverride === "dual" ? "emerald" : ""}" data-act="d-dual">${sBtn("d-dual", "ADR-0014 Native Bionic")}</button>
        <button class="stage-btn" data-act="d-signal">${sBtn("d-signal", "⚡ Inject Signal During dlopen()")}</button>
      `;
    } else if (ch.scene === "graphics") {
      wrap.innerHTML = `
        <button class="stage-btn ${state.gpuMode === "hwui" ? "active" : ""}" data-act="g-hwui">HWUI</button>
        <button class="stage-btn ${state.gpuMode === "vulkan" ? "active" : ""}" data-act="g-vulkan">Vulkan/GLES3</button>
        <button class="stage-btn ${state.gpuMode === "webview" ? "active" : ""}" data-act="g-webview">WebView</button>
        <button class="stage-btn" data-act="g-step">${sBtn("g-step", "Step VSync →")}</button>
      `;
    } else if (ch.scene === "ipc") {
      wrap.innerHTML = `
        <button class="stage-btn ${state.ipcModeOverride === "rpc" ? "active" : ""}" data-act="i-rpc">${sBtn("i-rpc", "Fire Binder RPC")}</button>
        <button class="stage-btn ${state.ipcModeOverride === "secondary" ? "active" : ""}" data-act="i-secondary">${sBtn("i-secondary", "Spawn Secondary")}</button>
        <button class="stage-btn ${state.ipcModeOverride === "install" ? "active" : ""}" data-act="i-install">${sBtn("i-install", "Commit Install")}</button>
      `;
    } else if (ch.scene === "upgrades") {
      wrap.innerHTML = `
        <button class="stage-btn ${state.upgOh === "70" ? "active" : ""}" data-act="u-oh">${sBtn("u-oh", "Toggle OH 6.1 ↔ 7.0")}</button>
        <button class="stage-btn ${state.upgAnd === "17" ? "emerald" : ""}" data-act="u-and">${sBtn("u-and", "Toggle Android 15 ↔ 17")}</button>
      `;
    } else if (ch.scene === "verification") {
      wrap.innerHTML = `<button class="stage-btn emerald" data-act="v-ratchet">${sBtn("v-ratchet", "⟳ Trigger Bug-to-Contract Ratchet")}</button>`;
    } else {
      wrap.innerHTML = `<span class="stage-btn" style="cursor:default; opacity:0.85;">${sBtn("clickHint", "Click canvas elements to explore")}</span>`;
    }

    $$("[data-act]", wrap).forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const a = btn.dataset.act;
        if (a === "abi-naive") state.abiBridgeMode = false;
        else if (a === "abi-fix") state.abiBridgeMode = true;
        else if (a.startsWith("s-")) state.abiStructOverride = a.slice(2);
        else if (a === "d-preload") state.dualModeOverride = "preload";
        else if (a === "d-dual") state.dualModeOverride = "dual";
        else if (a === "d-signal") state.signalInjectedAt = state.wallClock;
        else if (a.startsWith("g-") && a !== "g-step") state.gpuMode = a.slice(2);
        else if (a === "g-step") state.gpuManualFrame++;
        else if (a.startsWith("i-")) state.ipcModeOverride = a.slice(2);
        else if (a === "u-oh") state.upgOh = state.upgOh === "70" ? "61" : "70";
        else if (a === "u-and") state.upgAnd = state.upgAnd === "17" ? "15" : "17";
        else if (a === "v-ratchet") state.ratchetTriggeredAt = state.wallClock;
        renderStageLiveControls(ch);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Timeline Lookup, Checkpoints & Sidebar Sync
     ------------------------------------------------------------------------ */
  function getCurrentChapter(t) {
    for (let i = DATA.chapters.length - 1; i >= 0; i--) {
      if (t >= DATA.chapters[i].start) return DATA.chapters[i];
    }
    return DATA.chapters[0];
  }

  function getCurrentCueIndex(t) {
    for (let i = 0; i < DATA.cues.length; i++) {
      if (t >= DATA.cues[i].start && t <= DATA.cues[i].end + 0.35) return i;
    }
    return -1;
  }

  function openCheckpoint(rawCp) {
    const cp = cpObj(rawCp);
    pausePlayback();
    state.activeCheckpoint = cp;
    $("#cpQuestion").textContent = cp.question;
    $("#cpFeedback").style.display = "none";
    $("#cpContinueBtn").style.display = "none";
    $("#cpOptions").innerHTML = cp.options
      .map((opt, idx) => `<button class="cp-opt" data-cpopt="${idx}" type="button"><strong>${String.fromCharCode(65 + idx)}.</strong> ${opt}</button>`)
      .join("");

    $$("[data-cpopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.cpopt);
        $$("[data-cpopt]").forEach((b, i) => {
          b.disabled = true;
          if (i === cp.correct) b.classList.add("correct");
          else if (i === chosen) b.classList.add("wrong");
        });
        state.answeredCheckpoints.add(cp.id);
        const fb = $("#cpFeedback");
        fb.style.display = "block";
        fb.className = `callout ${chosen === cp.correct ? "android" : "oh"}`;
        fb.textContent = (chosen === cp.correct ? (isZh() ? "✓ 回答正确！" : "✓ Correct! ") : (isZh() ? "很接近了——" : "Good try — ")) + cp.explanation;
        $("#cpContinueBtn").style.display = "inline-flex";
        buildSidebarChapters();
      });
    });
    $("#checkpointOverlay").classList.add("open");
  }

  function closeCheckpointAndResume() {
    $("#checkpointOverlay").classList.remove("open");
    state.activeCheckpoint = null;
    startPlayback();
  }

  $("#cpSkipBtn").addEventListener("click", closeCheckpointAndResume);
  $("#cpContinueBtn").addEventListener("click", closeCheckpointAndResume);

  function seekTo(sec) {
    const clamped = Math.max(0, Math.min(state.duration - 0.05, sec));
    state.time = clamped;
    if (!state.useVirtualClock && isFinite(audio.duration)) {
      try { audio.currentTime = clamped; } catch (_) {}
    } else if (audio.readyState >= 1) {
      try { audio.currentTime = clamped; } catch (_) {}
    }
    // Reset per-chapter transient overrides on chapter change
    const ch = getCurrentChapter(clamped);
    if (ch.id !== state.lastChapterId) {
      state.abiStructOverride = null;
      state.dualModeOverride = null;
      state.ipcModeOverride = null;
    }
    updateTransportUI();
  }

  function startPlayback() {
    state.started = true;
    $("#centerPlay").classList.add("hidden");
    state.playing = true;
    $("#playPauseBtn").textContent = isZh() ? "⏸ 暂停" : "⏸ Pause";
    audio.playbackRate = state.speeds[state.speedIdx];
    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        // Fallback to smooth virtual clock if browser blocks audio
        state.useVirtualClock = true;
      });
    }
  }

  function pausePlayback() {
    state.playing = false;
    $("#playPauseBtn").textContent = isZh() ? "▶ 播放" : "▶ Play";
    try { audio.pause(); } catch (_) {}
  }

  function togglePlay() {
    if (state.activeCheckpoint) return;
    if (state.playing) pausePlayback(); else startPlayback();
  }

  /* ------------------------------------------------------------------------
     Build Timeline Scrubber & Sidebars
     ------------------------------------------------------------------------ */
  function buildScrubber() {
    const segsEl = $("#scrubberSegments");
    const marksEl = $("#scrubberMarkers");
    segsEl.innerHTML = DATA.chapters.map((ch) => {
      const pct = ((ch.end - ch.start) / state.duration) * 100;
      return `<div class="scrubber-seg" style="width:${pct}%; background:${ch.color};"></div>`;
    }).join("");

    marksEl.innerHTML = DATA.chapters
      .filter((ch) => ch.checkpoint)
      .map((ch) => {
        const leftPct = (ch.checkpoint.triggerAt / state.duration) * 100;
        return `<div class="cp-diamond" style="left:${leftPct}%;" title="Checkpoint after Ch ${ch.num}"></div>`;
      }).join("");

    const totalStr = fmtTime(state.duration);
    $("#centerDurationHint").textContent = isZh()
      ? `${totalStr} · 神经网络旁白（同步中文字幕）· 60 FPS 实时交互画布 · 4 道随堂测验`
      : `${totalStr} · Neural Voiceover · 60 FPS Interactive Canvas · 4 Checkpoints`;
  }

  function buildSidebarChapters() {
    const curCh = getCurrentChapter(state.time);
    $("#chaptersPane").innerHTML = DATA.chapters.map((ch) => {
      const dur = fmtTime(ch.end - ch.start);
      const cpMark = ch.checkpoint
        ? (state.answeredCheckpoints.has(ch.checkpoint.id) ? (isZh() ? " · ✓ 测验" : " · ✓ Quiz") : (isZh() ? " · ◆ 测验" : " · ◆ Quiz"))
        : "";
      return `
        <button class="ch-item ${ch.id === curCh.id ? "active" : ""}" data-jump="${ch.start}" type="button">
          <span class="ch-num" style="border-left:3px solid ${ch.color};">${ch.num}</span>
          <div style="flex:1; min-width:0;">
            <div style="font-weight:700; font-size:0.84rem; line-height:1.3;">${chShort(ch)}</div>
            <div class="mono" style="font-size:0.71rem; color:#94a3b8; margin-top:0.15rem;">${fmtTime(ch.start)} · ${dur}${cpMark}</div>
          </div>
        </button>`;
    }).join("");
    $$("[data-jump]", $("#chaptersPane")).forEach((b) =>
      b.addEventListener("click", () => {
        seekTo(Number(b.dataset.jump));
        if (!state.playing) startPlayback();
      })
    );
  }

  function buildTranscript(filter = "") {
    const q = filter.trim().toLowerCase();
    const list = $("#transcriptList");
    list.innerHTML = DATA.cues
      .map((cue, idx) => ({ cue, idx, txt: cueText(cue, idx) }))
      .filter(({ cue, txt }) => !q || txt.toLowerCase().includes(q) || cue.text.toLowerCase().includes(q))
      .map(({ cue, idx, txt }) => `
        <button class="cue-item ${idx === state.lastCueIdx ? "active" : ""}" data-cuejump="${cue.start}" data-cueidx="${idx}" type="button">
          <span class="cue-ts">${fmtTime(cue.start)}</span>${txt}
        </button>`).join("");

    $$("[data-cuejump]", list).forEach((b) =>
      b.addEventListener("click", () => {
        seekTo(Number(b.dataset.cuejump));
        if (!state.playing) startPlayback();
      })
    );
  }

  function updateTransportUI() {
    const pct = Math.max(0, Math.min(100, (state.time / state.duration) * 100));
    $("#scrubberFill").style.width = `${pct}%`;
    $("#scrubberKnob").style.left = `${pct}%`;
    $("#scrubberWrap").setAttribute("aria-valuenow", String(Math.round(pct)));
    $("#timeReadout").textContent = `${fmtTime(state.time)} / ${fmtTime(state.duration)}`;
  }

  /* ------------------------------------------------------------------------
     Main 60 FPS Animation Loop
     ------------------------------------------------------------------------ */
  function tick(now) {
    const dt = Math.min(0.1, (now - state.lastRaf) / 1000);
    state.lastRaf = now;
    state.wallClock += dt;

    if (state.playing) {
      if (!state.useVirtualClock && !audio.paused && isFinite(audio.currentTime)) {
        state.time = audio.currentTime;
      } else {
        state.time += dt * state.speeds[state.speedIdx];
      }
      if (state.time >= state.duration) {
        state.time = state.duration;
        pausePlayback();
      }
    }

    const ch = getCurrentChapter(state.time);
    const cueIdx = getCurrentCueIndex(state.time);
    const cue = cueIdx >= 0 ? DATA.cues[cueIdx] : null;

    // Checkpoints
    if (state.playing && state.checkpointsOn && ch.checkpoint && !state.triggeredCheckpoints.has(ch.checkpoint.id)) {
      if (state.time >= ch.checkpoint.triggerAt) {
        state.triggeredCheckpoints.add(ch.checkpoint.id);
        openCheckpoint(ch.checkpoint);
      }
    }

    // Chapter switch UI refresh
    if (ch.id !== state.lastChapterId) {
      state.lastChapterId = ch.id;
      $("#stageChapterLabel").textContent = isZh() ? `第 ${ch.num} 章 · ${chShort(ch)}` : `Ch ${ch.num} · ${chShort(ch)}`;
      $("#stageChapterDot").style.background = ch.color;
      $("#metaChapterTitle").textContent = isZh() ? `第 ${ch.num} 章：${chTitle(ch)}` : `Chapter ${ch.num}: ${chTitle(ch)}`;
      renderStageLiveControls(ch);
      buildSidebarChapters();
    }

    // Cue / Caption refresh
    if (cueIdx !== state.lastCueIdx) {
      state.lastCueIdx = cueIdx;
      $("#captionText").textContent = cue ? cueText(cue, cueIdx) : (isZh() ? `第 ${ch.num} 章：${chTitle(ch)}` : `Chapter ${ch.num}: ${chTitle(ch)}`);
      const items = $$("[data-cueidx]", $("#transcriptList"));
      items.forEach((el) => {
        const match = Number(el.dataset.cueidx) === cueIdx;
        el.classList.toggle("active", match);
        if (match && $("#transcriptPane").style.display !== "none") {
          el.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
    }

    updateTransportUI();

    // Render Active Scene on 1280x720 Canvas
    state.hitRegions = [];
    if (ch.scene === "approach") drawSceneApproach(ch, cue);
    else if (ch.scene === "shared") drawSceneShared(ch, cue);
    else if (ch.scene === "stack") drawSceneStack(ch, cue);
    else if (ch.scene === "lifecycle") drawSceneLifecycle(ch, cue);
    else if (ch.scene === "abiclash") drawSceneAbiClash(ch, cue);
    else if (ch.scene === "dualdomain") drawSceneDualDomain(ch, cue);
    else if (ch.scene === "graphics") drawSceneGraphics(ch, cue);
    else if (ch.scene === "ipc") drawSceneIpc(ch, cue);
    else if (ch.scene === "upgrades") drawSceneUpgrades(ch, cue);
    else if (ch.scene === "verification") drawSceneVerification(ch, cue);

    // Subtle hover highlight on canvas hit regions
    if (state.hoverBox) {
      ctx.save();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(state.hoverBox.x, state.hoverBox.y, state.hoverBox.w, state.hoverBox.h);
      ctx.restore();
    }

    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     Event Wiring: Transport, Scrubber, Canvas Clicks, Keyboard, Audio
     ------------------------------------------------------------------------ */
  $("#centerPlay").addEventListener("click", startPlayback);
  $("#centerPlay").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); startPlayback(); } });
  $("#playPauseBtn").addEventListener("click", togglePlay);
  $("#back15Btn").addEventListener("click", () => seekTo(state.time - 15));
  $("#fwd15Btn").addEventListener("click", () => seekTo(state.time + 15));

  $("#interactiveModeBtn").addEventListener("click", () => {
    state.checkpointsOn = !state.checkpointsOn;
    $("#interactiveModeBtn").textContent = state.checkpointsOn ? (isZh() ? "◆ 测验：开" : "◆ Quizzes: ON") : (isZh() ? "◇ 测验：关" : "◇ Quizzes: OFF");
    $("#interactiveModeBtn").classList.toggle("on", state.checkpointsOn);
  });

  $("#ccBtn").addEventListener("click", () => {
    state.captionsOn = !state.captionsOn;
    $("#captionBox").classList.toggle("hidden", !state.captionsOn);
    $("#ccBtn").classList.toggle("on", state.captionsOn);
  });

  $("#speedBtn").addEventListener("click", () => {
    state.speedIdx = (state.speedIdx + 1) % state.speeds.length;
    const sp = state.speeds[state.speedIdx];
    audio.playbackRate = sp;
    $("#speedBtn").textContent = `${sp.toFixed(sp % 1 === 0 ? 1 : 2)}x`;
  });

  $("#muteBtn").addEventListener("click", () => {
    audio.muted = !audio.muted;
    $("#muteBtn").textContent = audio.muted ? "🔇" : "🔊";
  });

  $("#volSlider").addEventListener("input", (e) => {
    audio.volume = Number(e.target.value);
    audio.muted = audio.volume === 0;
    $("#muteBtn").textContent = audio.muted ? "🔇" : "🔊";
  });

  $("#fsBtn").addEventListener("click", () => {
    const card = $("#cinemaCard");
    if (!document.fullscreenElement) {
      if (card.requestFullscreen) card.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  });

  // Scrubber dragging & hover preview
  const scrub = $("#scrubberWrap");
  const tip = $("#scrubberTooltip");
  let scrubbing = false;

  function posToSec(clientX) {
    const rect = $("#scrubberTrack").getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return { u, sec: u * state.duration };
  }

  scrub.addEventListener("pointerdown", (e) => {
    scrubbing = true;
    scrub.setPointerCapture(e.pointerId);
    seekTo(posToSec(e.clientX).sec);
  });
  scrub.addEventListener("pointermove", (e) => {
    const { u, sec } = posToSec(e.clientX);
    const ch = getCurrentChapter(sec);
    tip.style.display = "block";
    tip.style.left = `${u * 100}%`;
    tip.textContent = isZh() ? `${fmtTime(sec)} · 第${ch.num}章 ${chShort(ch)}` : `${fmtTime(sec)} · Ch ${ch.num} ${chShort(ch)}`;
    if (scrubbing) seekTo(sec);
  });
  scrub.addEventListener("pointerup", () => { scrubbing = false; });
  scrub.addEventListener("pointerleave", () => { if (!scrubbing) tip.style.display = "none"; });

  // Canvas hit-testing (click diagram elements or click blank area to play/pause)
  function canvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H
    };
  }

  canvas.addEventListener("mousemove", (e) => {
    const pt = canvasCoords(e);
    state.hoverBox = state.hitRegions.find((r) => pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) || null;
  });

  canvas.addEventListener("mouseleave", () => { state.hoverBox = null; });

  canvas.addEventListener("click", (e) => {
    const pt = canvasCoords(e);
    const hit = state.hitRegions.find((r) => pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h);
    if (hit) {
      hit.onClick();
    } else {
      togglePlay();
    }
  });

  // Sidebar tabs & transcript search
  $$("[data-stab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$("[data-stab]").forEach((t) => t.classList.toggle("active", t === tab));
      const isCh = tab.dataset.stab === "chapters";
      $("#chaptersPane").style.display = isCh ? "block" : "none";
      $("#transcriptPane").style.display = isCh ? "none" : "block";
    });
  });

  $("#transcriptSearch").addEventListener("input", (e) => buildTranscript(e.target.value));

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.code === "Space") { e.preventDefault(); togglePlay(); }
    else if (e.code === "ArrowLeft") { e.preventDefault(); seekTo(state.time - 15); }
    else if (e.code === "ArrowRight") { e.preventDefault(); seekTo(state.time + 15); }
    else if (e.key.toLowerCase() === "c") { $("#ccBtn").click(); }
    else if (e.key.toLowerCase() === "m") { $("#muteBtn").click(); }
    else if (e.key.toLowerCase() === "f") { $("#fsBtn").click(); }
  });

  audio.addEventListener("loadedmetadata", () => {
    if (isFinite(audio.duration) && audio.duration > 60) {
      state.duration = audio.duration;
      buildScrubber();
    }
  });

  audio.addEventListener("ended", () => {
    pausePlayback();
  });

  function refreshLangUI() {
    const ch = getCurrentChapter(state.time);
    const cueIdx = getCurrentCueIndex(state.time);
    const cue = cueIdx >= 0 ? DATA.cues[cueIdx] : null;
    $("#playPauseBtn").textContent = state.playing ? (isZh() ? "⏸ 暂停" : "⏸ Pause") : (isZh() ? "▶ 播放" : "▶ Play");
    $("#interactiveModeBtn").textContent = state.checkpointsOn ? (isZh() ? "◆ 测验：开" : "◆ Quizzes: ON") : (isZh() ? "◇ 测验：关" : "◇ Quizzes: OFF");
    $("#stageChapterLabel").textContent = isZh() ? `第 ${ch.num} 章 · ${chShort(ch)}` : `Ch ${ch.num} · ${chShort(ch)}`;
    $("#metaChapterTitle").textContent = isZh() ? `第 ${ch.num} 章：${chTitle(ch)}` : `Chapter ${ch.num}: ${chTitle(ch)}`;
    if (state.started || cue) $("#captionText").textContent = cue ? cueText(cue, cueIdx) : (isZh() ? `第 ${ch.num} 章：${chTitle(ch)}` : `Chapter ${ch.num}: ${chTitle(ch)}`);
    buildScrubber();
    renderStageLiveControls(ch);
    buildSidebarChapters();
    buildTranscript($("#transcriptSearch").value);
  }

  if (window.WL_I18N) window.WL_I18N.onChange(refreshLangUI);

  // Boot
  refreshLangUI();
  requestAnimationFrame(tick);
})();
