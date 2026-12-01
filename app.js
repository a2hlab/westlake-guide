/* ==========================================================================
   Westlake Interactive Engineering Guide — Visualizers & State Machines
   Zero external dependencies. Pure vanilla ES6 + inline animated SVGs.
   ========================================================================== */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const isZh = () => Boolean(window.WL_I18N && window.WL_I18N.isZh());
  const ZH = () => (window.WL_I18N ? window.WL_I18N.APP_ZH : null);

  /* ------------------------------------------------------------------------
     0. Theme Toggle, Scroll Progress & Active Chapter Highlight
     ------------------------------------------------------------------------ */
  const themeToggle = $("#themeToggle");
  const themeIcon = $("#themeIcon");
  const themeLabel = $("#themeLabel");

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
    themeLabel.textContent = theme === "dark" ? (isZh() ? "浅色" : "Light") : (isZh() ? "深色" : "Dark");
    try { localStorage.setItem("wl-guide-theme", theme); } catch (_) {}
  }

  const savedTheme = (() => {
    try { return localStorage.getItem("wl-guide-theme"); } catch (_) { return null; }
  })();
  if (savedTheme === "dark" || (!savedTheme && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    applyTheme("dark");
  }

  themeToggle.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(cur === "dark" ? "light" : "dark");
  });

  const progressBar = $("#scrollProgress");
  const navLinks = $$(".nav-links a");
  const chapters = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);

  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progressBar.style.width = max > 0 ? `${(h.scrollTop / max) * 100}%` : "0%";
    const y = window.scrollY + 130;
    let activeIdx = 0;
    chapters.forEach((sec, idx) => {
      if (sec.offsetTop <= y) activeIdx = idx;
    });
    navLinks.forEach((a, idx) => a.classList.toggle("active", idx === activeIdx));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------------
     1. Chapter 1: 3-Architecture Comparison (VM vs Container vs Westlake)
     ------------------------------------------------------------------------ */
  const APPROACHES = {
    vm: {
      badge: `<span class="badge danger">Heavy Overhead</span>`,
      title: "A. Virtual Machine / Emulator",
      desc: "Boots a complete second Android Linux kernel inside a hypervisor. Every syscall, memory page, audio buffer, and GPU frame crosses a VM boundary (virtio-gpu / virtio-snd) and gets copied into the host window.",
      metrics: [
        { k: "Kernels", v: "2 (Host + Guest)" },
        { k: "RAM Overhead", v: "~1.5 – 3.0 GB idle" },
        { k: "Window Integration", v: "Trapped in 1 box" },
        { k: "Boot Latency", v: "15 – 40 seconds" }
      ],
      insight: "Strong OS isolation, but far too heavy for phones: duplicate page caches, double scheduling, extra battery drain, and Android apps feel like a separate OS inside a window.",
      svg: `
        <svg viewBox="0 0 600 320" role="img" aria-label="Virtual Machine Architecture">
          <rect x="20" y="254" width="560" height="48" rx="10" fill="var(--kernel)" />
          <text x="300" y="276" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="13">Host OpenHarmony Linux Kernel + Hypervisor (KVM)</text>
          <text x="300" y="293" text-anchor="middle" fill="#94a3b8" class="mono" font-size="10.5">ARM64 CPU · Host Scheduler · Physical GPU</text>

          <!-- OH side -->
          <rect x="24" y="130" width="210" height="106" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.6"/>
          <text x="129" y="156" text-anchor="middle" class="svg-label" font-size="13">OpenHarmony Host</text>
          <text x="129" y="176" text-anchor="middle" class="svg-sub">ArkTS Apps · musl</text>
          <text x="129" y="196" text-anchor="middle" class="svg-sub">RenderService · AppMgr</text>
          <text x="129" y="218" text-anchor="middle" class="svg-sub">Displays VM framebuffer</text>

          <!-- Guest VM box -->
          <rect x="260" y="18" width="316" height="218" rx="12" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.8" stroke-dasharray="6 4"/>
          <text x="418" y="38" text-anchor="middle" fill="var(--danger)" font-weight="700" font-size="11.5" class="mono">GUEST VIRTUAL MACHINE</text>

          <rect x="278" y="48" width="280" height="58" rx="8" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.5"/>
          <text x="418" y="72" text-anchor="middle" class="svg-label" font-size="13">Android Apps + ART + Bionic</text>
          <text x="418" y="92" text-anchor="middle" class="svg-sub">Android SystemServer · SurfaceFlinger</text>

          <rect x="278" y="122" width="280" height="44" rx="8" fill="var(--surface)" stroke="var(--danger)" stroke-width="1.5"/>
          <text x="418" y="142" text-anchor="middle" class="svg-label" font-size="12">2nd Linux Kernel (Android Guest)</text>
          <text x="418" y="158" text-anchor="middle" class="svg-sub">Duplicate RAM, Scheduler, &amp; Page Cache</text>

          <rect x="278" y="180" width="280" height="42" rx="8" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.3"/>
          <text x="418" y="200" text-anchor="middle" class="svg-label" font-size="11.5">Virtual Devices (virtio-gpu / virtio-net)</text>
          <text x="418" y="215" text-anchor="middle" class="svg-sub">VM-exit trap on every I/O</text>

          <!-- Flow arrows -->
          <path d="M418 106 L418 122" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <path d="M418 166 L418 180" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <path d="M418 222 L418 254" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <path d="M278 200 L234 200" stroke="var(--danger)" stroke-width="2.2" class="flow-line"/>
          <circle r="4" fill="var(--danger)"><animateMotion dur="2s" repeatCount="indefinite" path="M418 76 L418 254"/></circle>
        </svg>`
    },
    container: {
      badge: `<span class="badge warn">Split Desktop Experience</span>`,
      title: "B. Linux Container (e.g. Waydroid)",
      desc: "Shares the host Linux kernel (no hypervisor!), but still boots an entire second Android OS userland: Android init, Zygote, SystemServer, SurfaceFlinger, and its own binder/compositor stack inside Linux namespaces.",
      metrics: [
        { k: "Kernels", v: "1 Shared Kernel" },
        { k: "RAM Overhead", v: "~600 MB – 1.2 GB" },
        { k: "Window / AppMgr", v: "2 Separate Worlds" },
        { k: "Kernel Needs", v: "Requires /dev/binder" }
      ],
      insight: "Great C ABI fidelity (real Bionic runs inside the container), but OpenHarmony's AppMgr, WindowManager, notifications, audio focus, and permissions have no unified control over the Android apps.",
      svg: `
        <svg viewBox="0 0 600 320" role="img" aria-label="Container Architecture">
          <rect x="20" y="254" width="560" height="48" rx="10" fill="var(--kernel)" />
          <text x="300" y="276" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="13">One Shared Linux ARM64 Kernel (+ binder/ashmem modules)</text>
          <text x="300" y="293" text-anchor="middle" fill="#94a3b8" class="mono" font-size="10.5">Direct native ARM64 syscalls · Shared hardware</text>

          <rect x="24" y="42" width="230" height="192" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.6"/>
          <text x="139" y="68" text-anchor="middle" class="svg-label" font-size="13">OpenHarmony Userland</text>
          <text x="139" y="92" text-anchor="middle" class="svg-sub">OH Launcher &amp; AppMgr</text>
          <text x="139" y="114" text-anchor="middle" class="svg-sub">OH RenderService</text>
          <text x="139" y="136" text-anchor="middle" class="svg-sub">ArkTS Apps · OH musl</text>
          <text x="139" y="176" text-anchor="middle" class="svg-sub">Doesn't manage individual</text>
          <text x="139" y="192" text-anchor="middle" class="svg-sub">Android windows/tasks</text>

          <rect x="284" y="42" width="292" height="192" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.6" stroke-dasharray="6 4"/>
          <text x="430" y="66" text-anchor="middle" class="svg-label" font-size="13">Android Container (Namespaces)</text>
          <rect x="302" y="80" width="256" height="44" rx="7" fill="var(--surface)" stroke="var(--android)"/>
          <text x="430" y="100" text-anchor="middle" class="svg-label" font-size="12">Android Apps + ART + Full Bionic</text>
          <text x="430" y="116" text-anchor="middle" class="svg-sub">Runs Android init, Zygote, SystemServer</text>

          <rect x="302" y="136" width="256" height="44" rx="7" fill="var(--surface)" stroke="var(--warn)"/>
          <text x="430" y="156" text-anchor="middle" class="svg-label" font-size="12">2nd Compositor (SurfaceFlinger)</text>
          <text x="430" y="172" text-anchor="middle" class="svg-sub">Separate task stack, IME, &amp; notifications</text>

          <path d="M284 158 L254 158" stroke="var(--warn)" stroke-width="2.4" class="flow-line"/>
          <path d="M139 234 L139 254" stroke="var(--oh)" stroke-width="2.4" class="flow-line"/>
          <path d="M430 234 L430 254" stroke="var(--android)" stroke-width="2.4" class="flow-line"/>
          <circle r="4" fill="var(--android)"><animateMotion dur="1.4s" repeatCount="indefinite" path="M430 100 L430 254"/></circle>
        </svg>`
    },
    westlake: {
      badge: `<span class="badge android">Westlake's Approach · Zero VM, One OS Model</span>`,
      title: "C. Westlake: Native Runtime Integration",
      desc: "No hypervisor, no second kernel, no second SystemServer or SurfaceFlinger. Each Android APK is registered as a real OpenHarmony bundle, spawned directly by OH AppMgr into its own process, running Android ART + Bionic bridged straight onto OH's RenderService, Audio, and WindowManager.",
      metrics: [
        { k: "Kernels / Compositors", v: "1 Kernel · 1 Compositor" },
        { k: "RAM Overhead", v: "Per-app ART only (~0 OS dup)" },
        { k: "Window / AppMgr", v: "Native OH App & Window" },
        { k: "Syscall Speed", v: "100% Native ARM64" }
      ],
      insight: "Because ARM64 CPU + Linux kernel are already shared, Westlake only bridges what actually differs in userspace: Bionic↔musl ABI (ADR-0011), Launcher/Identity (ADR-0012), SocketBinder, and OH Surface/Service adapters.",
      svg: `
        <svg viewBox="0 0 600 320" role="img" aria-label="Westlake Native Integration Architecture">
          <rect x="20" y="254" width="560" height="48" rx="10" fill="var(--kernel)" />
          <text x="300" y="276" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="13">One Shared Linux ARM64 Kernel (OH 6.1 / 7.0+)</text>
          <text x="300" y="293" text-anchor="middle" fill="#94a3b8" class="mono" font-size="10.5">Direct ARM64 syscalls · Unified DMA-BUF GPU · AF_UNIX · futex · seccomp</text>

          <!-- Shared OH System Services bar -->
          <rect x="24" y="190" width="552" height="44" rx="9" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.6"/>
          <text x="300" y="210" text-anchor="middle" class="svg-label" font-size="12.5">One Unified OpenHarmony Platform Layer</text>
          <text x="300" y="226" text-anchor="middle" class="svg-sub">AppMgr · BMS · SceneSessionManager (WMS) · RenderService · OHAudio · NetManager</text>

          <!-- Native OH App -->
          <rect x="24" y="34" width="186" height="128" rx="10" fill="var(--surface)" stroke="var(--oh)" stroke-width="1.5"/>
          <text x="117" y="60" text-anchor="middle" class="svg-label" font-size="13">Native OH App (HAP)</text>
          <rect x="38" y="74" width="158" height="32" rx="6" fill="var(--oh-soft)"/>
          <text x="117" y="94" text-anchor="middle" class="svg-sub">ArkTS Runtime</text>
          <rect x="38" y="114" width="158" height="32" rx="6" fill="var(--oh-soft)"/>
          <text x="117" y="134" text-anchor="middle" class="svg-sub">OH NDK · musl libc</text>

          <!-- Westlake Android App -->
          <rect x="234" y="22" width="342" height="148" rx="11" fill="var(--surface)" stroke="var(--bridge)" stroke-width="2"/>
          <text x="405" y="42" text-anchor="middle" fill="var(--bridge)" font-weight="800" font-size="11.5" class="mono">ANDROID APK AS FIRST-CLASS OH PROCESS</text>

          <rect x="248" y="52" width="314" height="46" rx="7" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.4"/>
          <text x="405" y="72" text-anchor="middle" class="svg-label" font-size="12.5">Unmodified APK (DEX + ARM64 .so) + ART 15</text>
          <text x="405" y="89" text-anchor="middle" class="svg-sub">Bionic ABI · Android Framework · HWUI/Vulkan</text>

          <rect x="248" y="108" width="314" height="48" rx="7" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.5"/>
          <text x="405" y="128" text-anchor="middle" class="svg-label" font-size="12.5">Westlake Translation Layer</text>
          <text x="405" y="145" text-anchor="middle" class="svg-sub">Dual-Domain Bionic Loader · SocketBinder · Surface/Service Bridges</text>

          <!-- Animated flows -->
          <path d="M117 162 L117 190" stroke="var(--oh)" stroke-width="2.4" class="flow-line"/>
          <path d="M350 156 L350 190" stroke="var(--bridge)" stroke-width="2.5" class="flow-line"/>
          <path d="M470 156 L470 254" stroke="var(--android)" stroke-width="2.5" class="flow-line"/>
          <path d="M230 234 L230 254" stroke="var(--oh)" stroke-width="2.4" class="flow-line"/>
          <circle r="4.5" fill="var(--android)"><animateMotion dur="1.3s" repeatCount="indefinite" path="M470 98 L470 254"/></circle>
          <circle r="4.5" fill="var(--bridge)"><animateMotion dur="1.6s" repeatCount="indefinite" path="M350 98 L350 190"/></circle>
        </svg>`
    }
  };

  let curApproach = "westlake";
  function renderApproach(key) {
    curApproach = key;
    const base = APPROACHES[key];
    const d = (isZh() && ZH().approaches[key]) ? Object.assign({}, base, ZH().approaches[key]) : base;
    $$("[data-approach]").forEach((b) => {
      b.classList.toggle("active", b.dataset.approach === key);
      b.classList.toggle("bridge", b.dataset.approach === key && key === "westlake");
    });
    $("#approachViz").innerHTML = d.svg;
    $("#approachBadge").innerHTML = d.badge;
    $("#approachTitle").textContent = d.title;
    $("#approachDesc").textContent = d.desc;
    $("#approachMetrics").innerHTML = d.metrics
      .map((m) => `<div class="hud-cell"><div class="hud-k">${m.k}</div><div class="hud-v">${m.v}</div></div>`)
      .join("");
    $("#approachInsight").textContent = d.insight;
  }

  $$("[data-approach]").forEach((b) => b.addEventListener("click", () => renderApproach(b.dataset.approach)));
  renderApproach("westlake");

  /* ------------------------------------------------------------------------
     2. Chapter 2: Interactive 6-Layer Stack Explorer
     ------------------------------------------------------------------------ */
  const STACK_LAYERS = [
    {
      id: "apk",
      cls: "l-android",
      badge: `<span class="badge android">Android Domain</span>`,
      title: "1. Unmodified Android APK",
      sub: "classes.dex · resources.arsc · lib/arm64-v8a/*.so",
      what: "The exact APK downloaded from Play Store or sideloaded—zero recompilation, zero source changes. Contains Dalvik bytecode (DEX), Android binary XML/resources, and precompiled ARM64 C/C++ shared libraries (Unity, Flutter, Chromium, Cronet, ExoPlayer, native crypto).",
      inContract: "User touches, Intents, Lifecycle callbacks, Android SDK & NDK calls.",
      outContract: "DEX executes on ART; native .so calls enter Westlake's Bionic ELF Loader (never OH ld-musl).",
      deepLink: "#simulator"
    },
    {
      id: "art",
      cls: "l-android",
      badge: `<span class="badge android">Android Runtime</span>`,
      title: "2. Android 15 ART + Framework JARs",
      sub: "libart.so · libcore · framework.jar · HWUI / Skia",
      what: "Westlake compiles AOSP 15's real ART virtual machine (interpreter, JIT, GC, JNI) and core Java framework directly for OpenHarmony ARM64/musl. Android Views, Jetpack Compose, ActivityThread, and Skia/HWUI run unmodified inside the process.",
      inContract: "Loads APK DEX bytecode and calls OpenNativeLibrary() when Java executes System.loadLibrary().",
      outContract: "System service calls route through Westlake's framework adapters; native library loads hand off to libwl_bionic_loader.",
      deepLink: "#graphics"
    },
    {
      id: "bionic",
      cls: "l-bridge",
      badge: `<span class="badge bridge">ADR-0011 Blueprint</span>`,
      title: "3. Dual-Domain Bionic ABI & NDK Adapters",
      sub: "libwl_bionic_loader · libbionic_bridge · Two-Faced NDK Shims",
      what: "Isolates every Android .so from OpenHarmony's musl dynamic linker. Maps ELF segments directly from APK FDs, handles DT_ANDROID_RELR / APS2 / IFUNCs / TLSDESC natively, provides build-verified Bionic libc/pthreads/stdio/signals (plus sysconf/shared data), and exposes two-faced NDK libraries (libnativewindow, libEGL/GLES, libvulkan, libaaudio, libOpenSLES).",
      inContract: "Android 15/17 Bionic & NDK ABI (build-checked struct layouts, _SC_* constants, and @LIBC..@LIBC_37 symbol versions).",
      outContract: "Clean direct Linux ARM64 syscalls + unconditional C translations to OH public NDK surfaces.",
      deepLink: "#abi"
    },
    {
      id: "bridges",
      cls: "l-bridge",
      badge: `<span class="badge bridge">Westlake Host Bridges</span>`,
      title: "4. Launcher, Window, & SocketBinder Bridges",
      sub: "appspawn-x · AppSchedulerAdapter · SocketBinder · OHAudio/Camera",
      what: "Translates Android's OS-level lifecycle and IPC contracts into OpenHarmony primitives: appspawn-x handles OH AppMgr spawn requests (ADR-0012), Window/Ability adapters connect Android Activities to OH SceneSessionManager windows, and SocketBinder delivers Android Binder IPC over AF_UNIX sockets.",
      inContract: "Android ActivityManager, WindowManager, IBinder/Parcel, AudioTrack, MediaCodec, PackageInstaller.",
      outContract: "Isolated version-tagged C host adapters speaking OH 6.1 / 7.0 AppMgr, ISession, RenderService, and OHAudio.",
      deepLink: "#lifecycle"
    },
    {
      id: "oh",
      cls: "l-oh",
      badge: `<span class="badge oh">OpenHarmony Host</span>`,
      title: "5. OpenHarmony System Services",
      sub: "AppMgr · BMS · SceneSessionManager · RenderService · OHAudio · NetManager",
      what: "The real OpenHarmony platform services shared with native ArkTS HAP apps. OH owns process accounting, app UIDs & AccessTokens, window stacking/focus/IME, GPU compositing, audio routing/volume, and network DNS policy.",
      inContract: "Standard OH IPC & NDK requests authenticated by each app's real OH UID and AccessToken.",
      outContract: "Hardware compositing (HWC/DRM), audio HAL, camera/media codecs, and system resource policies.",
      deepLink: "#upgrades"
    },
    {
      id: "kernel",
      cls: "l-kernel",
      badge: `<span class="badge kernel">Shared Foundation</span>`,
      title: "6. Shared Linux ARM64 Kernel",
      sub: "AArch64 CPU · mmap · futex · epoll · AF_UNIX · memfd · DMA-BUF · seccomp",
      what: "The single physical ARM64 Linux kernel running the entire device. Android native instructions execute at full hardware speed with zero hypervisor traps; GPU DMA-BUFs, kernel FDs, errno numbers, and futex locks work seamlessly across both domains.",
      inContract: "Direct ARM64 Linux syscalls from both Android/Bionic and OH/musl domains.",
      outContract: "Hardware execution, process/mount/seccomp isolation, and zero-copy GPU memory sharing.",
      deepLink: "#big-idea"
    }
  ];

  let curStackId = "bionic";
  function renderStack(activeId) {
    curStackId = activeId;
    const loc = (l) => (isZh() && ZH().stack[l.id]) ? Object.assign({}, l, ZH().stack[l.id]) : l;
    const btnWrap = $("#stackButtons");
    btnWrap.innerHTML = STACK_LAYERS.map((raw, idx) => {
      const l = loc(raw);
      return `
      <button class="stack-layer-btn ${l.cls} ${l.id === activeId ? "active" : ""}" data-layer="${l.id}" type="button">
        <div>
          <div style="font-weight:750; font-size:0.93rem;">${l.title}</div>
          <div class="mono" style="font-size:0.75rem; color:var(--muted); margin-top:0.15rem;">${l.sub}</div>
        </div>
        <span style="font-weight:700; color:var(--muted);">→</span>
      </button>
      ${idx < STACK_LAYERS.length - 1 ? `<div class="stack-connector">↕</div>` : ""}`;
    }).join("");

    const cur = loc(STACK_LAYERS.find((l) => l.id === activeId) || STACK_LAYERS[0]);
    const ui = isZh() ? ZH().ui : { topIf: "Top Interface (Receives)", botIf: "Bottom Interface (Talks To)", deepDive: "Jump to Deep Dive ↓" };
    $("#stackDetail").innerHTML = `
      ${cur.badge}
      <h3 style="margin: 0.6rem 0 0.45rem; font-size:1.18rem;">${cur.title}</h3>
      <p style="margin: 0 0 1rem; color:var(--ink-2); font-size:0.93rem;">${cur.what}</p>
      <div class="hud-cell" style="margin-bottom:0.65rem;">
        <div class="hud-k">${ui.topIf}</div>
        <div style="font-size:0.86rem; color:var(--ink); margin-top:0.2rem;">${cur.inContract}</div>
      </div>
      <div class="hud-cell" style="margin-bottom:0.95rem;">
        <div class="hud-k">${ui.botIf}</div>
        <div style="font-size:0.86rem; color:var(--ink); margin-top:0.2rem;">${cur.outContract}</div>
      </div>
      <a class="btn btn-primary" href="${cur.deepLink}" style="text-decoration:none;">${ui.deepDive}</a>
    `;

    $$("[data-layer]", btnWrap).forEach((b) =>
      b.addEventListener("click", () => renderStack(b.dataset.layer))
    );
  }
  renderStack("bionic");

  /* ------------------------------------------------------------------------
     3. Chapter 3: Life of a Tap — 7-Step Interactive Launch Timeline
     ------------------------------------------------------------------------ */
  const TAP_STEPS = [
    {
      label: "1. Tap Icon",
      title: "User Taps Android App Icon on OpenHarmony Home Screen",
      desc: "Because westlake_installd registered a minimal OH managed bundle stub with OH's BundleManager (BMS), the Android app appears right beside native ArkTS apps on the OH launcher. Tapping calls OH StartAbility().",
      activeNodes: ["home", "appmgr"],
      arrow: { x1: 112, y1: 72, x2: 190, y2: 72, label: "StartAbility(pkg)" },
      hud: { pid: "not spawned", uid: "—", confinement: "Pending", owner: "OH Home → AppMgr", window: "None yet" }
    },
    {
      label: "2. Route Spawn",
      title: "OH AppMgr Routes Spawn Request to Single-Authority appspawn-x",
      desc: "OH AppMgr recognizes the bundle's ART runtime metadata (ADR-0008 product branch, retiring the test-board CJAppSpawn shortcut so Cangjie apps keep running) and connects to appspawn-x's dedicated init socket. appspawn-x verifies the peer via kernel SO_PEERCRED (foundation UID + AppMgr context).",
      activeNodes: ["appmgr", "spawner"],
      arrow: { x1: 315, y1: 72, x2: 392, y2: 72, label: "SO_PEERCRED ok" },
      hud: { pid: "spawner (root)", uid: "0 (verified)", confinement: "Peer = foundation", owner: "appspawn-x (single daemon)", window: "None yet" }
    },
    {
      label: "3. Registry Lookup",
      title: "appspawn-x Reads Declarative Root-Owned Registry (Zero Shell Scripts)",
      desc: "Under ADR-0012, appspawn-x reads root-owned registry/<pkg>.json (0600)—getting verified APK paths, signing certificates, declared secondary processes, and manifest permissions. No per-app spawner daemon or shell script runs.",
      activeNodes: ["spawner", "registry"],
      arrow: { x1: 472, y1: 108, x2: 472, y2: 158, label: "registry/<pkg>.json" },
      hud: { pid: "spawner (root)", uid: "BMS uid=20010042", confinement: "Verified manifest", owner: "root:root 0600 registry", window: "None yet" }
    },
    {
      label: "4. Fork & Confine",
      title: "Fork Child → Mount Namespace → AccessToken → DAC Drop → Native Seccomp",
      desc: "appspawn-x forks the app process, isolates its mount namespace (read-only runtime + read-only apks/<pkg>/<ver>/ + private 0700 data dir), applies its OH AccessToken, sets PR_SET_NO_NEW_PRIVS, drops to app UID, installs native fail-closed seccomp, and hands over an inherited socketpair FD.",
      activeNodes: ["spawner", "child"],
      arrow: { x1: 392, y1: 96, x2: 295, y2: 185, label: "fork() + confine" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "NoNewPrivs=1 · Seccomp=2", owner: "0700 app sandbox", window: "None yet" }
    },
    {
      label: "5. ART + Direct mmap",
      title: "ART Boots APK & libwl_bionic_loader Directly mmaps Native .so From APK",
      desc: "Now fully unprivileged, the child opens stderr.log (0600) in its private dir, starts Android 15 ART, attaches to OH AppMgr (AttachApplication), and maps unmodified ARM64 .so libraries straight from the read-only APK via ADR-0011's Bionic loader.",
      activeNodes: ["child", "appmgr"],
      arrow: { x1: 235, y1: 168, x2: 235, y2: 108, label: "AttachApplication" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "Dual-Domain ELF active", owner: "RO APK mmap", window: "Activity creating" }
    },
    {
      label: "6. Window Session",
      title: "Ability Receives OH Session Token → Android DecorView Connects to WMS",
      desc: "OH AbilityManager sends ScheduleLaunchAbility + an OH ISession token. Westlake connects Android's ViewRootImpl main window directly to that OH main session via SceneSessionManager—so OH owns focus, input, IME, and task switching natively.",
      activeNodes: ["child", "wms"],
      arrow: { x1: 300, y1: 215, x2: 392, y2: 266, label: "ISession::Connect" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "Owns OH Main Session", owner: "SceneSessionManager", window: "Main Session Connected" }
    },
    {
      label: "7. First Frame!",
      title: "HWUI / Vulkan Renders Directly to OH RenderService (Zero Pixel Copy)",
      desc: "Android's Activity draws its UI via HWUI/Skia (or Vulkan/GLES3) into an OHNativeWindow buffer backed by DMA-BUF, hands the GPU SyncFence to OH RenderService, and the user sees a smooth 60/120 Hz Android app indistinguishable from a native OH app.",
      activeNodes: ["child", "wms", "rs"],
      arrow: { x1: 180, y1: 242, x2: 120, y2: 274, label: "DMA-BUF + SyncFence" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "Active Foreground", owner: "RenderService VSync", window: "60/120 FPS Live" }
    }
  ];

  let tapIdx = 0;
  let tapTimer = null;

  function renderTap() {
    const locStep = (st, i) => (isZh() && ZH().tapSteps[i]) ? Object.assign({}, st, ZH().tapSteps[i]) : st;
    const s = locStep(TAP_STEPS[tapIdx], tapIdx);
    $("#tapStepPills").innerHTML = TAP_STEPS.map((st, i) => `
      <button class="step-pill ${i === tapIdx ? "active" : i < tapIdx ? "done" : ""}" data-tap="${i}" type="button">${locStep(st, i).label}</button>
    `).join("");

    $$("[data-tap]").forEach((b) =>
      b.addEventListener("click", () => { stopTapPlay(); tapIdx = Number(b.dataset.tap); renderTap(); })
    );

    const on = (id) => s.activeNodes.includes(id);
    const nodeCls = (id) => `svg-node ${on(id) ? "highlighted" : "dimmed"}`;

    $("#tapViz").innerHTML = `
      <svg viewBox="0 0 620 326" role="img" aria-label="Launch sequence step ${tapIdx + 1}">
        <defs>
          <marker id="arrBridge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--bridge)"/>
          </marker>
        </defs>

        <!-- OH Home -->
        <g class="${nodeCls("home")}">
          <rect x="18" y="38" width="96" height="68" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="66" y="67" text-anchor="middle" class="svg-label" font-size="12">OH Home</text>
          <text x="66" y="85" text-anchor="middle" class="svg-sub">User Tap</text>
        </g>

        <!-- OH AppMgr -->
        <g class="${nodeCls("appmgr")}">
          <rect x="190" y="38" width="125" height="68" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="252" y="66" text-anchor="middle" class="svg-label" font-size="12">OH AppMgr</text>
          <text x="252" y="84" text-anchor="middle" class="svg-sub">foundation · BMS</text>
        </g>

        <!-- appspawn-x -->
        <g class="${nodeCls("spawner")}">
          <rect x="392" y="34" width="206" height="74" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="2"/>
          <text x="495" y="62" text-anchor="middle" class="svg-label" font-size="12.5">appspawn-x (Single Root)</text>
          <text x="495" y="80" text-anchor="middle" class="svg-sub">AppMgr ART Socket · SO_PEERCRED</text>
          <text x="495" y="96" text-anchor="middle" class="svg-sub">No router · No run.sh</text>
        </g>

        <!-- Root Registry & Immutable APKs -->
        <g class="${nodeCls("registry")}">
          <rect x="392" y="158" width="206" height="66" rx="10" fill="var(--surface)" stroke="var(--kernel)" stroke-width="1.8"/>
          <text x="495" y="185" text-anchor="middle" class="svg-label" font-size="12">Root Registry &amp; APKs</text>
          <text x="495" y="203" text-anchor="middle" class="svg-sub">registry/&lt;pkg&gt;.json (0600)</text>
          <text x="495" y="217" text-anchor="middle" class="svg-sub">apks/&lt;pkg&gt;/&lt;ver&gt;/ (0644 RO)</text>
        </g>

        <!-- Forked App Process -->
        <g class="${nodeCls("child")}">
          <rect x="148" y="168" width="166" height="78" rx="10" fill="var(--android-soft)" stroke="var(--android)" stroke-width="2"/>
          <text x="231" y="194" text-anchor="middle" class="svg-label" font-size="12.5">Android App Process</text>
          <text x="231" y="212" text-anchor="middle" class="svg-sub">ART 15 + Bionic Loader</text>
          <text x="231" y="229" text-anchor="middle" class="svg-sub">app_uid · Mount NS · Seccomp</text>
        </g>

        <!-- RenderService -->
        <g class="${nodeCls("rs")}">
          <rect x="18" y="256" width="176" height="54" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="106" y="280" text-anchor="middle" class="svg-label" font-size="12">OH RenderService</text>
          <text x="106" y="297" text-anchor="middle" class="svg-sub">Zero-Copy GPU Display</text>
        </g>

        <!-- SceneSessionManager -->
        <g class="${nodeCls("wms")}">
          <rect x="392" y="254" width="206" height="56" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="495" y="278" text-anchor="middle" class="svg-label" font-size="12">OH SceneSessionManager</text>
          <text x="495" y="295" text-anchor="middle" class="svg-sub">Main Window · Focus · IME</text>
        </g>

        <!-- Active animated arrow -->
        <line x1="${s.arrow.x1}" y1="${s.arrow.y1}" x2="${s.arrow.x2}" y2="${s.arrow.y2}"
              stroke="var(--bridge)" stroke-width="3" class="flow-line" marker-end="url(#arrBridge)"/>
        <circle r="5" fill="var(--bridge)">
          <animateMotion dur="1.15s" repeatCount="indefinite" path="M${s.arrow.x1} ${s.arrow.y1} L${s.arrow.x2} ${s.arrow.y2}"/>
        </circle>
        <rect x="${(s.arrow.x1 + s.arrow.x2) / 2 - 64}" y="${(s.arrow.y1 + s.arrow.y2) / 2 - 22}" width="128" height="20" rx="6" fill="var(--bridge)"/>
        <text x="${(s.arrow.x1 + s.arrow.x2) / 2}" y="${(s.arrow.y1 + s.arrow.y2) / 2 - 9}" text-anchor="middle" fill="#fff" class="mono" font-size="10" font-weight="700">${s.arrow.label}</text>
      </svg>`;

    $("#tapStepBadge").textContent = isZh() ? ZH().ui.stepFmt(tapIdx + 1, TAP_STEPS.length) : `Step ${tapIdx + 1} / ${TAP_STEPS.length}`;
    $("#tapStepTitle").textContent = s.title;
    $("#tapStepDesc").textContent = s.desc;
    const hk = isZh() ? ZH().ui.hudKeys : {};
    $("#tapHud").innerHTML = Object.entries(s.hud)
      .map(([k, v]) => `<div class="hud-cell"><div class="hud-k">${hk[k] || k}</div><div class="hud-v">${v}</div></div>`)
      .join("");
    $("#tapPlay").textContent = tapTimer ? (isZh() ? ZH().ui.pauseAnim : "⏸ Pause") : (isZh() ? ZH().ui.playAnim : "▶ Play Animation");
  }

  function stopTapPlay() {
    if (tapTimer) { clearInterval(tapTimer); tapTimer = null; }
    $("#tapPlay").textContent = isZh() ? ZH().ui.playAnim : "▶ Play Animation";
  }

  $("#tapPrev").addEventListener("click", () => { stopTapPlay(); tapIdx = (tapIdx - 1 + TAP_STEPS.length) % TAP_STEPS.length; renderTap(); });
  $("#tapNext").addEventListener("click", () => { stopTapPlay(); tapIdx = (tapIdx + 1) % TAP_STEPS.length; renderTap(); });
  $("#tapPlay").addEventListener("click", () => {
    if (tapTimer) {
      stopTapPlay();
    } else {
      $("#tapPlay").textContent = isZh() ? ZH().ui.pauseAnim : "⏸ Pause";
      tapTimer = setInterval(() => { tapIdx = (tapIdx + 1) % TAP_STEPS.length; renderTap(); }, 2400);
    }
  });
  renderTap();

  /* ------------------------------------------------------------------------
     4A. Chapter 4 Lab A: Byte-Level ABI Clash Visualizer
     ------------------------------------------------------------------------ */
  const ABI_STRUCTS = {
    sigaction: {
      summary: "An Android .so allocates a 32-byte Bionic struct sigaction (with an 8-byte sigset_t) on its stack and calls sigaction(SIGSEGV, NULL, &old). OH musl expects a 152-byte struct sigaction (with a 128-byte sigset_t)!",
      naive: {
        lanes: [
          {
            label: "Android DSO Stack Frame (What the APK allocated)",
            size: "32 bytes allocated + adjacent locals",
            segs: [
              { w: 12, cls: "s-android", t: "sa_flags", s: "4B (+0)" },
              { w: 16, cls: "s-android", t: "sa_handler", s: "8B (+8)" },
              { w: 14, cls: "s-android", t: "sa_mask", s: "8B (+16)" },
              { w: 12, cls: "s-android", t: "restorer", s: "8B (+24)" },
              { w: 24, cls: "s-danger", t: "OVERWRITTEN LOCALS!", s: "+32..+135 smashed" },
              { w: 22, cls: "s-danger", t: "SAVED LR SMASHED!", s: "+136..+151 → SIGSEGV" }
            ]
          },
          {
            label: "What OH musl sigaction() Writes (152 bytes)",
            size: "152 bytes written!",
            segs: [
              { w: 16, cls: "s-oh", t: "sa_handler", s: "8B (+0)" },
              { w: 12, cls: "s-oh", t: "sa_flags", s: "8B (+8)" },
              { w: 14, cls: "s-oh", t: "restorer", s: "8B (+16)" },
              { w: 58, cls: "s-danger", t: "musl sigset_t (128 BYTES!)", s: "+24..+151 overflows stack" }
            ]
          }
        ],
        calloutCls: "danger",
        result: "💥 Stack Smash! Not only are sa_flags and sa_handler in swapped offsets—musl writes 120 bytes PAST the end of the Android struct, obliterating local variables and the saved ARM64 return register (x30 / LR)."
      },
      bridge: {
        lanes: [
          {
            label: "Android DSO Stack Frame (Untouched neighbors)",
            size: "Exact 32 bytes written",
            segs: [
              { w: 14, cls: "s-android", t: "sa_flags", s: "4B (+0)" },
              { w: 18, cls: "s-android", t: "sa_handler", s: "8B (+8)" },
              { w: 16, cls: "s-android", t: "sa_mask", s: "8B (+16)" },
              { w: 14, cls: "s-android", t: "restorer", s: "8B (+24)" },
              { w: 20, cls: "s-stack", t: "Local Vars", s: "Safe" },
              { w: 18, cls: "s-stack", t: "Saved LR", s: "Safe" }
            ]
          },
          {
            label: "libbionic_bridge Unconditional Stack Translator (Async-Signal-Safe)",
            size: "Pure stack copy · 0 locks · 0 dladdr()",
            segs: [
              { w: 34, cls: "s-bridge", t: "Convert 8B ↔ kernel rt_sigaction", s: "ARM64 kernel ABI identical" },
              { w: 34, cls: "s-bridge", t: "Reorder handler / flags / mask", s: "Zero heap alloc" },
              { w: 32, cls: "s-bridge", t: "Register via ART sigchain", s: "Thread-safe" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Exact & Async-Signal-Safe: Under ADR-0011, Android DSOs bind exclusively to libbionic_bridge's sigaction(). It converts the 32-byte struct directly to the Linux ARM64 kernel layout via ART's sigchain with zero locks and zero stack overflow."
      }
    },
    addrinfo: {
      summary: "Both Bionic and OH musl define sizeof(struct addrinfo) == 48 bytes—a sneaky trap! They SWAP the ai_canonname and ai_addr pointers at offsets +32 and +40, use opposite-sign EAI_* codes, and free differently.",
      naive: {
        lanes: [
          {
            label: "What OH musl getaddrinfo() Returns (48 B + contiguous aibuf)",
            size: "Offsets +32 & +40 swapped",
            segs: [
              { w: 30, cls: "s-oh", t: "flags/fam/type/proto/len", s: "24B (+0..+23)" },
              { w: 10, cls: "s-stack", t: "pad", s: "8B" },
              { w: 25, cls: "s-danger", t: "ai_addr (sockaddr*)", s: "+32 (musl)" },
              { w: 23, cls: "s-danger", t: "ai_canonname (char*)", s: "+40 (musl)" },
              { w: 12, cls: "s-oh", t: "next", s: "+48" }
            ]
          },
          {
            label: "How Android DSO Reads & Frees It (Bionic Layout)",
            size: "Reads string as IP address!",
            segs: [
              { w: 30, cls: "s-android", t: "flags/fam/type/proto/len", s: "24B (+0..+23)" },
              { w: 10, cls: "s-stack", t: "pad", s: "8B" },
              { w: 25, cls: "s-danger", t: "Reads as ai_canonname!", s: "Reads binary IP as UTF-8" },
              { w: 23, cls: "s-danger", t: "Reads as ai_addr!", s: "Reads hostname as sockaddr → abort" },
              { w: 12, cls: "s-android", t: "next", s: "+48" }
            ]
          }
        ],
        calloutCls: "danger",
        result: "💥 Pointer Swap & Cross-DSO Heap Corruption: Android code interprets ai_canonname as a sockaddr (rejecting the address family), or if one DSO resolves and another frees under return-address heuristics, freeaddrinfo() calls free() on an interior pointer inside musl's contiguous aibuf!"
      },
      bridge: {
        lanes: [
          {
            label: "libbionic_bridge getaddrinfo() → Calls OH musl internally (keeps OH DNS policy)",
            size: "Translates hints, swaps fields, maps EAI_*",
            segs: [
              { w: 34, cls: "s-bridge", t: "AI_* flags Bionic → musl", s: "AI_ADDRCONFIG 0x400 → 0x20" },
              { w: 33, cls: "s-bridge", t: "Deep-copy into Bionic layout", s: "canonname +32, addr +40" },
              { w: 33, cls: "s-bridge", t: "Map EAI_* (-2 → +8) + gai_strerror", s: "BSD positive codes" }
            ]
          },
          {
            label: "Every Android DSO Gets Consistent Bionic Allocation & freeaddrinfo()",
            size: "Zero cross-DSO mismatch possible",
            segs: [
              { w: 30, cls: "s-android", t: "flags/fam/type/proto/len", s: "24B" },
              { w: 28, cls: "s-android", t: "ai_canonname (char*)", s: "+32 (exact)" },
              { w: 28, cls: "s-android", t: "ai_addr (sockaddr*)", s: "+40 (exact)" },
              { w: 14, cls: "s-android", t: "ai_next", s: "+48" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Coherent Across All DSOs: Because every Android DSO resolves both getaddrinfo() and freeaddrinfo() from libbionic_bridge, DSO A can safely resolve a host and hand struct addrinfo* to DSO B to read and free—while OH's NetManager still handles DNS underneath."
      }
    },
    opensles: {
      summary: "OH's OpenSL ES header defines SLuint32 as unsigned long (8 bytes on ARM64), whereas Android defines it as unsigned int (4 bytes). Every PCM format struct and out-parameter has double the width on OH!",
      naive: {
        lanes: [
          {
            label: "Android Game's SLDataFormat_PCM (4-byte fields)",
            size: "28 bytes total",
            segs: [
              { w: 16, cls: "s-android", t: "type=PCM", s: "4B (+0)" },
              { w: 16, cls: "s-android", t: "ch = 2", s: "4B (+4)" },
              { w: 20, cls: "s-android", t: "48000000 mHz", s: "4B (+8)" },
              { w: 16, cls: "s-android", t: "16 bit", s: "4B (+12)" },
              { w: 16, cls: "s-android", t: "16 cont", s: "4B (+16)" },
              { w: 16, cls: "s-android", t: "mask/end", s: "8B (+20)" }
            ]
          },
          {
            label: "How OH libOpenSLES Reads Those Exact Same Bytes (8-byte fields!)",
            size: "Fuses two fields into one 64-bit integer!",
            segs: [
              { w: 32, cls: "s-danger", t: "type = (2<<32)|PCM !", s: "Reads +0..+7 fused" },
              { w: 36, cls: "s-danger", t: "channels = 0x1002dc6c00 !", s: "Reads +8..+15 fused!" },
              { w: 32, cls: "s-danger", t: "Out-param writes 8B → 4B", s: "Corrupts adjacent stack" }
            ]
          }
        ],
        calloutCls: "danger",
        result: "💥 Instant Audio Failure & Stack Corruption: OH reads Android's channel count + sample rate fused into a gigantic garbage 64-bit number ('channel count not supported'), and any GetState(&val) writes 8 bytes into the app's 4-byte uint32_t."
      },
      bridge: {
        lanes: [
          {
            label: "Two-Faced libOpenSLES Adapter (Top = Android 4-byte ABI · Bottom = OH 8-byte ABI)",
            size: "Every wrapper object translates widths + canonicalizes IIDs",
            segs: [
              { w: 34, cls: "s-android", t: "Android 4B Structs & Vtables", s: "SL_IID_ANDROIDSIMPLEBUFFERQUEUE" },
              { w: 33, cls: "s-bridge", t: "Widen 4B → 8B + Push→Pull Queue", s: "Canonicalize OH IID pointers" },
              { w: 33, cls: "s-oh", t: "OH 8B SLDataFormat_PCM", s: "SL_IID_OH_BUFFERQUEUE" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Clean Audio Bridge: Games (Godot, Unity/Oboe, SoLoud, PPSSPP) never touch a raw OH OpenSL object. Every interface is wrapped so 4-byte Android calls cleanly widen to 8-byte OH calls and push-style Android queues feed OH's pull queue smoothly."
      }
    },
    stdio: {
      summary: "Legacy Android NDK libraries reference inline __sF[0..2] (three 152-byte Bionic FILE structs) for stdin/stdout/stderr, and Android C++ DSOs link against std::__ndk1 while OH's system libc++.so exports std::__h.",
      naive: {
        lanes: [
          {
            label: "Legacy APK passes &__sF[2] (152-byte zeroed struct) straight into musl vfprintf()",
            size: "Wrong FILE* layout → immediate SIGSEGV",
            segs: [
              { w: 38, cls: "s-android", t: "Android &__sF[2] (Bionic FILE)", s: "Duplicate/untranslated sentinel" },
              { w: 62, cls: "s-danger", t: "musl dereferences f->write / f->lock at wrong offset → CRASH", s: "Also misses fgets/fgetc/fscanf" }
            ]
          },
          {
            label: "Shared Default Namespace Resolves APK libc++_shared.so to OH /system/lib64/libc++.so",
            size: "C++ ABI namespace collision",
            segs: [
              { w: 50, cls: "s-android", t: "APK imports std::__ndk1::basic_string", s: "NDK libc++" },
              { w: 50, cls: "s-danger", t: "OH exports std::__h::basic_string → Unresolved Symbol!", s: "dlopen fails" }
            ]
          }
        ],
        calloutCls: "danger",
        result: "💥 Crash or Load Failure: Split __sF definitions across multiple shims pass a dummy buffer straight to musl stdio, while OH's global linker scope can bind an APK's C++ imports to OH's incompatible std::__h library."
      },
      bridge: {
        lanes: [
          {
            label: "ADR-0011: Single AOSP OpenBSD stdio inside libbionic_bridge + Isolated libc++_shared.so",
            size: "Full OpenBSD stdio over shared Linux FDs 0, 1, 2",
            segs: [
              { w: 50, cls: "s-android", t: "Real Bionic OpenBSD stdio + __sF[3]", s: "Covers every FILE* function over Linux FDs" },
              { w: 50, cls: "s-bridge", t: "Bionic Linker Namespace Isolation", s: "APK binds strictly to its own std::__ndk1" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Stdio & C++ ABI Isolation: Because Android NDK APIs exchange integer FDs—never FILE*—compiling AOSP's own OpenBSD stdio over Linux FDs covers full Bionic stdio (including __sF, fgets, fgetc, funopen, flockfile, getline), while the Bionic loader keeps std::__ndk1 completely isolated from OH's std::__h."
      }
    }
  };

  let curStruct = "sigaction";
  let curStructMode = "naive";

  function renderAbiLab() {
    const item = ABI_STRUCTS[curStruct];
    const state = item[curStructMode];
    $$("#abiStructTabs .seg-btn").forEach((b) => {
      const active = b.dataset.struct === curStruct;
      b.classList.toggle("active", active);
      b.classList.toggle("danger", active && curStructMode === "naive");
      b.classList.toggle("android", active && curStructMode === "bridge");
    });

    const zAbi = isZh() ? ZH().abiStructs[curStruct] : null;
    $("#abiStructSummary").textContent = zAbi ? zAbi.summary : item.summary;
    $("#abiMemoryCanvas").innerHTML = state.lanes
      .map((lane) => `
        <div class="mem-lane">
          <div class="mem-lane-head">
            <span>${lane.label}</span>
            <span class="mono" style="font-size:0.75rem; color:var(--muted);">${lane.size}</span>
          </div>
          <div class="mem-strip">
            ${lane.segs.map((sg) => `
              <div class="mem-seg ${sg.cls}" style="width:${sg.w}%">
                <div>${sg.t}</div>
                <div class="mem-sub">${sg.s}</div>
              </div>
            `).join("")}
          </div>
        </div>
      `).join("");

    const res = $("#abiStructResult");
    res.className = `callout ${state.calloutCls}`;
    res.textContent = zAbi ? (curStructMode === "naive" ? zAbi.naiveResult : zAbi.bridgeResult) : state.result;
  }

  $$("#abiStructTabs .seg-btn").forEach((b) =>
    b.addEventListener("click", () => { curStruct = b.dataset.struct; renderAbiLab(); })
  );
  $("#abiSimNaive").addEventListener("click", () => { curStructMode = "naive"; renderAbiLab(); });
  $("#abiSimBridge").addEventListener("click", () => { curStructMode = "bridge"; renderAbiLab(); });
  renderAbiLab();

  /* ------------------------------------------------------------------------
     4B. Chapter 4 Lab B: LD_PRELOAD Guessing vs ADR-0011 Dual-Domain Loader
     ------------------------------------------------------------------------ */
  const LOADER_MODES = {
    preload: {
      svg: `
        <svg viewBox="0 0 640 280" role="img" aria-label="Naive LD_PRELOAD architecture showing deadlock and misrouting">
          <rect x="20" y="16" width="600" height="248" rx="12" fill="var(--surface)" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="6 4"/>
          <text x="320" y="38" text-anchor="middle" fill="var(--danger)" font-weight="800" font-size="11.5" class="mono">ONE SHARED OH ld-musl SCOPE + LD_PRELOAD INTERPOSER</text>

          <rect x="42" y="56" width="160" height="58" rx="8" fill="var(--android-soft)" stroke="var(--android)"/>
          <text x="122" y="80" text-anchor="middle" class="svg-label" font-size="12">Android .so</text>
          <text x="122" y="98" text-anchor="middle" class="svg-sub">or /proc/self/fd/N</text>

          <rect x="438" y="56" width="160" height="58" rx="8" fill="var(--oh-soft)" stroke="var(--oh)"/>
          <text x="518" y="80" text-anchor="middle" class="svg-label" font-size="12">OH Host Library</text>
          <text x="518" y="98" text-anchor="middle" class="svg-sub">Holding ld-musl lock</text>

          <rect x="195" y="136" width="250" height="54" rx="8" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.8"/>
          <text x="320" y="159" text-anchor="middle" class="svg-label" font-size="12">LD_PRELOAD Shim (sigaction/fopen)</text>
          <text x="320" y="177" text-anchor="middle" fill="var(--danger)" class="mono" font-size="10.5" font-weight="700">Calls dladdr(return_addr) → GRABS LOADER LOCK!</text>

          <rect x="215" y="210" width="210" height="38" rx="8" fill="var(--oh-soft)" stroke="var(--oh)"/>
          <text x="320" y="233" text-anchor="middle" class="svg-label" font-size="12">OH musl libc.so (152B structs)</text>

          <path d="M122 114 L250 136" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <path d="M518 114 L390 136" stroke="var(--oh)" stroke-width="2.2" class="flow-line"/>
          <path d="M320 190 L320 210" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <circle r="4.5" fill="var(--danger)"><animateMotion dur="1.3s" repeatCount="indefinite" path="M122 114 L250 136 L320 210"/></circle>
        </svg>`,
      points: [
        { b: "danger", t: "Signal-Handler Deadlock", p: "Calling dladdr() inside sigaction()/sigprocmask() grabs musl's loader lock. If an ART/crash signal arrives while another thread is in dlopen(), the process hangs forever." },
        { b: "danger", t: "Undecidable Caller Guessing", p: "Tail calls, function pointers passed across C++ helpers, and /proc/self/fd/N libraries defeat path-matching—silently routing Bionic callers to musl's 152-byte structs." },
        { b: "warn", t: "Live ELF Rewriting & fork()", p: "Working around musl's missing DT_ANDROID_RELR / APS2 / IFUNC / null INIT_ARRAY support forces runtime ELF file copying and fork() inside multi-threaded ART dlopen()." }
      ]
    },
    dual: {
      svg: `
        <svg viewBox="0 0 640 280" role="img" aria-label="ADR-0011 Dual-Domain Bionic Loader Architecture">
          <!-- OH Domain -->
          <rect x="20" y="18" width="276" height="244" rx="12" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="158" y="40" text-anchor="middle" fill="var(--oh-dark)" font-weight="800" font-size="11.5" class="mono">OH / MUSL DOMAIN (OH ld-musl)</text>

          <rect x="40" y="56" width="236" height="48" rx="8" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="158" y="77" text-anchor="middle" class="svg-label" font-size="12">ART (libart.so) &amp; OH Frameworks</text>
          <text x="158" y="94" text-anchor="middle" class="svg-sub">std::__h · Native OH Services</text>

          <rect x="40" y="196" width="236" height="48" rx="8" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="158" y="217" text-anchor="middle" class="svg-label" font-size="12">OH /system/lib64/libc.so (musl)</text>
          <text x="158" y="234" text-anchor="middle" class="svg-sub">Zero LD_PRELOAD · Zero overhead</text>

          <path d="M158 104 L158 196" stroke="var(--oh)" stroke-width="2.4" class="flow-line"/>
          <circle r="4" fill="var(--oh)"><animateMotion dur="1.4s" repeatCount="indefinite" path="M158 104 L158 196"/></circle>

          <!-- Android Domain -->
          <rect x="336" y="18" width="284" height="244" rx="12" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="478" y="40" text-anchor="middle" fill="var(--android-dark)" font-weight="800" font-size="11.5" class="mono">ANDROID DOMAIN (libwl_bionic_loader)</text>

          <rect x="356" y="56" width="244" height="54" rx="8" fill="var(--surface)" stroke="var(--android)"/>
          <text x="478" y="78" text-anchor="middle" class="svg-label" font-size="12">APK / WebView / Superpack .so</text>
          <text x="478" y="95" text-anchor="middle" class="svg-sub">Direct APK mmap · RELR · APS2 · std::__ndk1</text>

          <rect x="356" y="132" width="244" height="52" rx="8" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="478" y="153" text-anchor="middle" class="svg-label" font-size="12">libbionic_bridge + NDK Adapters</text>
          <text x="478" y="170" text-anchor="middle" class="svg-sub">Bionic ABI Domain · Zero dladdr()</text>

          <rect x="356" y="204" width="244" height="40" rx="8" fill="var(--kernel)"/>
          <text x="478" y="228" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="11.5">Direct Linux ARM64 Syscalls (futex/rt_sig)</text>

          <path d="M478 110 L478 132" stroke="var(--android)" stroke-width="2.5" class="flow-line"/>
          <path d="M478 184 L478 204" stroke="var(--bridge)" stroke-width="2.5" class="flow-line"/>

          <!-- Clean JNI & DNS/Thread Bridge across middle -->
          <path d="M276 80 L356 80" stroke="var(--bridge)" stroke-width="2.4" class="flow-line"/>
          <rect x="288" y="64" width="56" height="16" rx="4" fill="var(--bridge)"/>
          <text x="316" y="75" text-anchor="middle" fill="#fff" class="mono" font-size="9.5" font-weight="700">JNI</text>

          <path d="M356 164 L276 218" stroke="var(--bridge)" stroke-width="2" class="flow-line-slow"/>
          <text x="312" y="203" text-anchor="middle" fill="var(--bridge)" class="mono" font-size="9" font-weight="700">DNS/Threads</text>

          <circle r="4" fill="var(--android)"><animateMotion dur="1.2s" repeatCount="indefinite" path="M478 110 L478 204"/></circle>
        </svg>`,
      points: [
        { b: "android", t: "Deterministic Load-Time Binding", p: "OH ld-musl never sees Android DSOs. Every Android .so resolves libc/libm/libdl/NDK strictly from libbionic_bridge at relocation time—zero dladdr(), zero tail-call or FD misrouting." },
        { b: "bridge", t: "Zero fork() & Zero ELF Copies", p: "libwl_bionic_loader maps PT_LOAD segments straight from immutable APK FDs and natively processes DT_ANDROID_RELR, APS2, in-process IFUNCs, and null INIT_ARRAY entries." },
        { b: "oh", t: "Build-Enforced ABI Gates", p: "CI parses every NDK .map.txt + compiles a dual-header sizeof/offsetof/_SC_* constant parity matrix against OH musl headers, paired with curated AOSP bionic-unit-tests in the Android domain." }
      ]
    }
  };

  let curLoaderMode = "dual";
  function renderLoader(mode) {
    curLoaderMode = mode;
    const m = LOADER_MODES[mode];
    const pts = (isZh() && ZH().loaderPoints[mode]) ? ZH().loaderPoints[mode] : m.points;
    $$("#loaderModeTabs .seg-btn").forEach((b) => {
      const a = b.dataset.lmode === mode;
      b.classList.toggle("active", a);
      b.classList.toggle("danger", a && mode === "preload");
      b.classList.toggle("android", a && mode === "dual");
    });
    $("#loaderViz").innerHTML = m.svg;
    $("#loaderPoints").innerHTML = pts
      .map((pt) => `<div class="mini-card"><span class="badge ${pt.b}">${pt.t}</span><p style="margin-top:0.5rem;">${pt.p}</p></div>`)
      .join("");
  }
  $$("#loaderModeTabs .seg-btn").forEach((b) => b.addEventListener("click", () => renderLoader(b.dataset.lmode)));
  renderLoader("dual");

  /* ------------------------------------------------------------------------
     5. Chapter 5: Zero-Copy Graphics Pipeline & Swapchain Ring
     ------------------------------------------------------------------------ */
  const GPU_MODES = {
    hwui: {
      top: "Android Views / Compose",
      mid1: "HWUI + Skia RenderThread",
      mid2: "(GLES3 / Vulkan)",
      adapter: "Two-Faced ANativeWindow / AHardwareBuffer Adapter",
      note: "UI apps draw DisplayLists on Android's RenderThread into an AHardwareBuffer-backed ANativeWindow. Westlake translates metadata + sync-fence FD ownership cleanly—zero CPU pixel copies."
    },
    vulkan: {
      top: "Unity / Unreal / Godot 3D",
      mid1: "VK_KHR_android_surface",
      mid2: "Vulkan / GLES3 (ANGLE)",
      adapter: "Two-Faced Vulkan & EGL Surface Adapter",
      note: "3D games issue GPU command buffers directly to the hardware Vulkan/GLES driver. Only swapchain acquire/present and sync fences cross Westlake's thin NDK shim—giving near-native frame rates."
    },
    webview: {
      top: "Chromium / WebView",
      mid1: "GPU Viz Compositor",
      mid2: "+ ASurfaceTransaction",
      adapter: "Two-Faced SurfaceControl & Buffer Adapter",
      note: "Chromium renders web tiles in its GPU process and submits hardware buffers via ASurfaceTransaction. Westlake maps those directly onto OH sub-surfaces parented under the app's own main OH window session."
    }
  };

  let gpuMode = "hwui";
  let gpuFrame = 0;
  let gpuAuto = null;

  function renderGpu() {
    const gm = GPU_MODES[gpuMode];
    $$("#gpuModeTabs .seg-btn").forEach((b) => {
      const a = b.dataset.gmode === gpuMode;
      b.classList.toggle("active", a);
      b.classList.toggle("android", a);
    });

    const states = isZh()
      ? ZH().gpu.states.map((fn) => fn(gpuFrame))
      : [
          { cls: "state-render", label: "Rendering (Android GPU)", desc: "App draws Frame #" + (gpuFrame + 3) },
          { cls: "state-queue", label: "Queued (SyncFence FD)", desc: "DMA-BUF handle passed (0 bytes copied)" },
          { cls: "state-display", label: "Scanning Out (OH Display)", desc: "RenderService composites Frame #" + (gpuFrame + 1) }
        ];

    $("#gpuViz").innerHTML = `
      <svg viewBox="0 0 640 165" role="img" aria-label="Zero-copy GPU pipeline for ${gm.top}">
        <rect x="14" y="26" width="168" height="106" rx="10" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
        <text x="98" y="54" text-anchor="middle" class="svg-label" font-size="11.5">${gm.top}</text>
        <text x="98" y="76" text-anchor="middle" class="svg-sub">${gm.mid1}</text>
        <text x="98" y="92" text-anchor="middle" class="svg-sub">${gm.mid2}</text>
        <rect x="34" y="104" width="128" height="18" rx="4" fill="var(--android)"/>
        <text x="98" y="116" text-anchor="middle" fill="#052e16" class="mono" font-size="9.5" font-weight="700">Frame #${gpuFrame + 3} → Buf ${(gpuFrame % 3) + 1}</text>

        <rect x="228" y="26" width="184" height="106" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
        <text x="320" y="54" text-anchor="middle" class="svg-label" font-size="11.5">Westlake NDK Shim</text>
        <text x="320" y="74" text-anchor="middle" class="svg-sub">ANativeWindow ↔ OHNativeWindow</text>
        <text x="320" y="90" text-anchor="middle" class="svg-sub">SyncFence FD handoff</text>
        <text x="320" y="114" text-anchor="middle" fill="var(--bridge)" class="mono" font-size="10.5" font-weight="800">0 PIXELS COPIED</text>

        <rect x="458" y="26" width="168" height="106" rx="10" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
        <text x="542" y="54" text-anchor="middle" class="svg-label" font-size="11.5">OH RenderService</text>
        <text x="542" y="74" text-anchor="middle" class="svg-sub">Hardware Compositor</text>
        <text x="542" y="90" text-anchor="middle" class="svg-sub">VSync #${gpuFrame + 1}</text>
        <rect x="478" y="104" width="128" height="18" rx="4" fill="var(--oh)"/>
        <text x="542" y="116" text-anchor="middle" fill="#fff" class="mono" font-size="9.5" font-weight="700">Display ← Buf ${((gpuFrame + 1) % 3) + 1}</text>

        <line x1="182" y1="79" x2="228" y2="79" stroke="var(--android)" stroke-width="3" class="flow-line"/>
        <line x1="412" y1="79" x2="458" y2="79" stroke="var(--oh)" stroke-width="3" class="flow-line"/>
        <circle r="4.5" fill="var(--bridge)"><animateMotion dur="1.1s" repeatCount="indefinite" path="M182 79 L458 79"/></circle>
      </svg>`;

    $("#gpuRing").innerHTML = [0, 1, 2].map((slot) => {
      const st = states[(slot + gpuFrame) % 3];
      return `
        <div class="buf-slot ${st.cls}">
          <div class="mono" style="font-weight:800; font-size:0.84rem;">DMA-BUF Slot #${slot + 1}</div>
          <div style="font-size:0.82rem; font-weight:700; margin:0.25rem 0;">${st.label}</div>
          <div class="mono" style="font-size:0.72rem; color:var(--muted);">${st.desc}</div>
        </div>`;
    }).join("");

    $("#gpuNote").textContent = (isZh() && ZH().gpu[gpuMode]) ? ZH().gpu[gpuMode].note : gm.note;
    $("#gpuAutoBtn").textContent = gpuAuto ? (isZh() ? ZH().ui.gpuStop : "⏸ Stop") : (isZh() ? ZH().ui.gpuAuto : "▶ Auto");
  }

  $$("#gpuModeTabs .seg-btn").forEach((b) => b.addEventListener("click", () => { gpuMode = b.dataset.gmode; renderGpu(); }));
  $("#gpuStepBtn").addEventListener("click", () => { gpuFrame++; renderGpu(); });
  $("#gpuAutoBtn").addEventListener("click", () => {
    if (gpuAuto) {
      clearInterval(gpuAuto); gpuAuto = null; $("#gpuAutoBtn").textContent = isZh() ? ZH().ui.gpuAuto : "▶ Auto";
    } else {
      $("#gpuAutoBtn").textContent = isZh() ? ZH().ui.gpuStop : "⏸ Stop";
      gpuAuto = setInterval(() => { gpuFrame++; renderGpu(); }, 950);
    }
  });
  renderGpu();

  /* ------------------------------------------------------------------------
     6. Chapter 6: SocketBinder & Multi-Process IPC
     ------------------------------------------------------------------------ */
  const IPC_SCENARIOS = {
    rpc: {
      explain: "SocketBinder serializes Android Parcels over standard Linux AF_UNIX sockets. Large data (SQLite CursorWindows, Bitmaps) rides in an F_SEAL_SHRINK-sealed memfd transferred via kernel SCM_RIGHTS—zero copies, zero /dev/binder required, and kernel SO_PEERCRED prevents spoofing.",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="SocketBinder RPC with SCM_RIGHTS memfd transfer">
          <rect x="18" y="34" width="180" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="108" y="62" text-anchor="middle" class="svg-label" font-size="12.5">Client Android App</text>
          <text x="108" y="82" text-anchor="middle" class="svg-sub">uid=20010042 (isolated)</text>
          <rect x="34" y="100" width="148" height="60" rx="7" fill="var(--surface)" stroke="var(--android)"/>
          <text x="108" y="122" text-anchor="middle" class="svg-label" font-size="11">IBinder.transact()</text>
          <text x="108" y="140" text-anchor="middle" class="svg-sub">Parcel + memfd (sealed)</text>

          <rect x="236" y="54" width="168" height="104" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="80" text-anchor="middle" class="svg-label" font-size="12">SocketBinder</text>
          <text x="320" y="100" text-anchor="middle" class="svg-sub">AF_UNIX sendmsg()</text>
          <text x="320" y="118" text-anchor="middle" class="svg-sub">+ SCM_RIGHTS (FDs)</text>
          <text x="320" y="136" text-anchor="middle" class="svg-sub">+ SO_PEERCRED (UID/PID)</text>

          <rect x="442" y="34" width="180" height="145" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="532" y="62" text-anchor="middle" class="svg-label" font-size="12.5">Shared Play Host</text>
          <text x="532" y="82" text-anchor="middle" class="svg-sub">uid=20010008 (ADR-0001)</text>
          <rect x="458" y="100" width="148" height="60" rx="7" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="532" y="122" text-anchor="middle" class="svg-label" font-size="11">Binder.onTransact()</text>
          <text x="532" y="140" text-anchor="middle" class="svg-sub">Verified CallingUid!</text>

          <line x1="198" y1="106" x2="236" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="404" y1="106" x2="442" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--android)"><animateMotion dur="1.5s" repeatCount="indefinite" path="M182 106 L458 106"/></circle>
        </svg>`
    },
    secondary: {
      explain: "Apps like Play Services or Chromium declare multiple processes (android:process=':persistent' or isolatedProcess='true'). Under ADR-0008 and ADR-0012, secondary processes are AppMgr-tracked siblings (so restart helpers like :phoenix survive primary UI death as on Android, and terminate cleanly together on force-stop/uninstall). Spawn requests are bounded to registry-declared process names, per-app caps, and isolated UIDs.",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="Secondary Process Spawn">
          <rect x="18" y="34" width="176" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="106" y="64" text-anchor="middle" class="svg-label" font-size="12">Primary App Process</text>
          <text x="106" y="84" text-anchor="middle" class="svg-sub">uid=20010042</text>
          <text x="106" y="114" text-anchor="middle" class="svg-sub">Inherits WL_SPAWNER_FD</text>
          <text x="106" y="132" text-anchor="middle" class="svg-sub">private socketpair</text>

          <rect x="234" y="34" width="172" height="145" rx="11" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="64" text-anchor="middle" class="svg-label" font-size="12">appspawn-x</text>
          <text x="320" y="86" text-anchor="middle" class="svg-sub">Checks registry declared</text>
          <text x="320" y="102" text-anchor="middle" class="svg-sub">processes + cap</text>
          <text x="320" y="128" text-anchor="middle" class="svg-sub">AppMgr Sibling Record</text>
          <text x="320" y="146" text-anchor="middle" class="svg-sub">Isolated UID if isolated</text>

          <rect x="446" y="34" width="176" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="534" y="64" text-anchor="middle" class="svg-label" font-size="12">Secondary Process</text>
          <text x="534" y="84" text-anchor="middle" class="svg-sub">com.app:service</text>
          <text x="534" y="114" text-anchor="middle" class="svg-sub">IPC in 0700 private dir</text>
          <text x="534" y="132" text-anchor="middle" class="svg-sub">Survives UI; ends on force-stop</text>

          <line x1="194" y1="106" x2="234" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="406" y1="106" x2="446" y2="106" stroke="var(--android)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--bridge)"><animateMotion dur="1.4s" repeatCount="indefinite" path="M194 106 L446 106"/></circle>
        </svg>`
    },
    install: {
      explain: "Play Store stays unprivileged! It streams APK splits into a PackageInstaller session, seals all write FDs before commit, and hands read-only FDs to root westlake_installd. installd verifies APK v2/v3 signing lineage, stages atomically into root-owned apks/<pkg>/<ver-sha>/, registers the OH HAP stub via BMS, and commits registry/<pkg>.json—making the app instantly launchable on tap.",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="Play Store Install Session">
          <rect x="18" y="34" width="170" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="103" y="64" text-anchor="middle" class="svg-label" font-size="12">Play Store (Unpriv)</text>
          <text x="103" y="86" text-anchor="middle" class="svg-sub">Downloads APK + splits</text>
          <text x="103" y="106" text-anchor="middle" class="svg-sub">Closes write FDs</text>
          <text x="103" y="126" text-anchor="middle" class="svg-sub">User confirms install</text>

          <rect x="226" y="34" width="188" height="145" rx="11" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="64" text-anchor="middle" class="svg-label" font-size="12">westlake_installd (Root)</text>
          <text x="320" y="86" text-anchor="middle" class="svg-sub">Verifies APK v2/v3 certs</text>
          <text x="320" y="104" text-anchor="middle" class="svg-sub">Builds verified HAP stub</text>
          <text x="320" y="122" text-anchor="middle" class="svg-sub">Atomic apks/&lt;ver-sha&gt;/</text>
          <text x="320" y="140" text-anchor="middle" class="svg-sub">Atomic registry/&lt;pkg&gt;.json</text>

          <rect x="452" y="34" width="170" height="145" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="537" y="64" text-anchor="middle" class="svg-label" font-size="12">OH BMS + Home</text>
          <text x="537" y="88" text-anchor="middle" class="svg-sub">Assigns OH UID &amp; Token</text>
          <text x="537" y="108" text-anchor="middle" class="svg-sub">Adds Home Screen Icon</text>
          <text x="537" y="132" text-anchor="middle" fill="var(--android-dark)" class="mono" font-size="10.5" font-weight="700">Ready to Launch!</text>

          <line x1="188" y1="106" x2="226" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="414" y1="106" x2="452" y2="106" stroke="var(--oh)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--bridge)"><animateMotion dur="1.5s" repeatCount="indefinite" path="M188 106 L452 106"/></circle>
        </svg>`
    },
    gms: {
      explain: "Over the same OS security floor (distinct OH UID + attested SocketBinder + real permission levels), Westlake cleanly separates two Play Services tracks matched to hardware: Track 1 (default for native uncertified OH boards like DAYU200/D600, proven in PR #188 & Huawei -hw/GBox) runs shared-process Apache 2.0 microG—immune to Google uncertified_status=3, zero GSF registration, optionally paired with Aurora/Companion or user-installed Play Store. Track 2 (GrapheneOS-style Sandboxed Official Play) works out of the box with uncertified_status=1 and zero GSF registration on previously Google-certified Android phones flashed with OH (verified on OnePlus 6 / Nord N30 / 8T via honest OEM ro.product.* identity), while native OH boards hit uncertified_status=3. Neither track spoofs Play Integrity DEVICE/STRONG.",
      svg: `
        <svg viewBox="0 0 640 225" role="img" aria-label="Play Services Hosting Tracks: microG vs GrapheneOS Sandboxed Play">
          <rect x="18" y="158" width="604" height="52" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="180" text-anchor="middle" class="svg-label" font-size="12">Shared Westlake OS Security Floor (100% Reusable)</text>
          <text x="320" y="198" text-anchor="middle" class="svg-sub">Per-App OH UID · Attested SocketBinder · Real Permissions · OH Location · HttpEngine</text>

          <rect x="18" y="18" width="290" height="122" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="2"/>
          <text x="163" y="42" text-anchor="middle" class="svg-label" font-size="12">Track 1 · Shared microG (Native OH Default)</text>
          <text x="163" y="64" text-anchor="middle" class="svg-sub">Apache 2.0 GmsCore + Aurora/Companion or Store</text>
          <text x="163" y="84" text-anchor="middle" class="svg-sub">✓ Works on uncertified OH boards (DAYU200/D600)</text>
          <text x="163" y="104" text-anchor="middle" class="svg-sub">✓ Immune to uncertified_status=3 · Zero GSF reg</text>
          <text x="163" y="124" text-anchor="middle" fill="var(--android-dark)" class="mono" font-size="10" font-weight="700">Legally clean · Mirrors Huawei -hw / GBox</text>

          <rect x="332" y="18" width="290" height="122" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="477" y="42" text-anchor="middle" class="svg-label" font-size="12">Track 2 · GrapheneOS-Style Official Play</text>
          <text x="477" y="64" text-anchor="middle" class="svg-sub">Unmodified GMS + Store · Honest OEM ro.product.*</text>
          <text x="477" y="84" text-anchor="middle" class="svg-sub">✓ Certified phones on OH (OnePlus 6/N30/8T): status=1</text>
          <text x="477" y="104" text-anchor="middle" class="svg-sub">⚠ Uncertified OH boards hit status=3 (needs GSF reg)</text>
          <text x="477" y="124" text-anchor="middle" fill="var(--oh-dark)" class="mono" font-size="10" font-weight="700">Zero spoofing · No Integrity DEVICE/STRONG</text>

          <line x1="163" y1="140" x2="163" y2="158" stroke="var(--android)" stroke-width="2.5" class="flow-line"/>
          <line x1="477" y1="140" x2="477" y2="158" stroke="var(--oh)" stroke-width="2.5" class="flow-line"/>
        </svg>`
    }
  };

  let curIpc = "rpc";
  function renderIpc(key) {
    curIpc = key;
    const sc = IPC_SCENARIOS[key];
    $$("[data-ipc]").forEach((b) => {
      b.classList.toggle("btn-primary", b.dataset.ipc === key);
    });
    $("#ipcViz").innerHTML = sc.svg;
    $("#ipcExplain").textContent = (isZh() && ZH().ipc[key]) ? ZH().ipc[key] : sc.explain;
  }
  $$("[data-ipc]").forEach((b) => b.addEventListener("click", () => renderIpc(b.dataset.ipc)));
  renderIpc("rpc");

  /* ------------------------------------------------------------------------
     7. Chapter 7: Upgrade Shock Absorber (OH 6.1 -> 7.0 & Android 15 -> 17)
     ------------------------------------------------------------------------ */
  let upgAnd = "15";
  let upgOh = "61";

  function renderUpgrade() {
    $$("#upgAndroidTabs .seg-btn").forEach((b) => {
      const a = b.dataset.and === upgAnd;
      b.classList.toggle("active", a);
      b.classList.toggle("android", a);
    });
    $$("#upgOhTabs .seg-btn").forEach((b) => {
      const a = b.dataset.oh === upgOh;
      b.classList.toggle("active", a);
      b.classList.toggle("oh", a);
    });

    const isA17 = upgAnd === "17";
    const isOH7 = upgOh === "70";

    $("#upgViz").innerHTML = `
      <svg viewBox="0 0 640 250" role="img" aria-label="Dual boundary upgrade simulator">
        <!-- Apps Layer -->
        <rect x="20" y="14" width="600" height="48" rx="9" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
        <text x="320" y="34" text-anchor="middle" class="svg-label" font-size="12.5">Existing APKs (targetSdk ≤ 35) + ${isA17 ? "New Android 17 APKs (targetSdk 37)" : "Android 15 APKs"}</text>
        <text x="320" y="51" text-anchor="middle" class="svg-sub">Existing APKs continue running unchanged via Android CompatChanges backward compatibility</text>

        <!-- Top Boundary -->
        <rect x="20" y="76" width="600" height="44" rx="9" fill="var(--bridge-soft)" stroke="${isA17 ? "var(--android)" : "var(--bridge)"}" stroke-width="${isA17 ? "2.4" : "1.6"}"/>
        <text x="320" y="96" text-anchor="middle" class="svg-label" font-size="12">Top Boundary · ADR-0011 Bionic/NDK + AOSP ${isA17 ? "17 (API 37)" : "15 (API 35)"} ART/Framework</text>
        <text x="320" y="112" text-anchor="middle" class="svg-sub">${isA17 ? "Additive LIBC_36/37 · 16 KB page-size safe · Adaptive resize · Vulkan + ANGLE · ACCESS_LOCAL_NETWORK" : "LIBC..LIBC_35 build-verified · AOSP 15 ART & Framework"}</text>

        <!-- Bottom Boundary -->
        <rect x="20" y="134" width="600" height="44" rx="9" fill="var(--bridge-soft)" stroke="${isOH7 ? "var(--oh)" : "var(--bridge)"}" stroke-width="${isOH7 ? "2.4" : "1.6"}"/>
        <text x="320" y="154" text-anchor="middle" class="svg-label" font-size="12">Bottom Boundary · Versioned C Host Adapters (${isOH7 ? "oh70" : "oh61"} Profile)</text>
        <text x="320" y="170" text-anchor="middle" class="svg-sub">${isOH7 ? "Absorbs 28/48 OH C++ symbol removals + SceneBoard ISession & lifecycle updates!" : "Translates OH 6.1 AppMgr, ISession, BufferHandle, OHAudio"}</text>

        <!-- OH Host Layer -->
        <rect x="20" y="192" width="600" height="44" rx="9" fill="${isOH7 ? "var(--warn-soft)" : "var(--oh-soft)"}" stroke="var(--oh)" stroke-width="1.8"/>
        <text x="320" y="212" text-anchor="middle" class="svg-label" font-size="12.5">OpenHarmony ${isOH7 ? "7.0" : "6.1"} Host Firmware (musl + OH Innerkits + Linux ARM64)</text>
        <text x="320" y="228" text-anchor="middle" class="svg-sub">${isOH7 ? "28/48 linked libs removed C++ symbols (42/48 any change; 13 added-only) — isolated!" : "Baseline OH 6.1 host firmware ABI (48 libraries)"}</text>

        <line x1="160" y1="62" x2="160" y2="76" stroke="var(--android)" stroke-width="2.5" class="flow-line"/>
        <line x1="320" y1="120" x2="320" y2="134" stroke="var(--bridge)" stroke-width="2.5" class="flow-line"/>
        <line x1="480" y1="178" x2="480" y2="192" stroke="var(--oh)" stroke-width="2.5" class="flow-line"/>
      </svg>`;

    const zu = isZh() ? ZH().upgrade : null;
    $("#upgCards").innerHTML = `
      <div class="mini-card">
        <span class="badge android">${zu ? (isA17 ? zu.a17Badge : zu.a15Badge) : ("Android Side: " + (isA17 ? "Upgraded to API 37 (Android 17)" : "Baseline API 35 (Android 15)"))}</span>
        <h4 style="margin-top:0.45rem;">${zu ? (isA17 ? zu.a17Title : zu.a15Title) : (isA17 ? "Contained Inside Westlake's Top Layer" : "Strong Backward Compatibility")}</h4>
        <p>${zu ? (isA17 ? zu.a17Body : zu.a15Body) : (isA17
          ? "Bionic ABI only adds a handful of symbols (<code>LIBC_36</code>/<code>LIBC_37</code>). Because <code>minSdkVersion</code> (not <code>targetSdkVersion</code>) is the installability gate, ADR-0013 triggers the API 36/37 rebase on measured corpus <code>minSdk</code> telemetry—rebasing ART/<code>frameworks/base</code>, supporting large-screen resize and Safer Native DCL read-only <code>.so</code>s while existing API ≤35 APKs keep running."
          : "Android maintains strict backward compatibility: apps raising <code>targetSdkVersion</code> still run on API 35 while <code>minSdkVersion ≤ 35</code>, and keeping Westlake's upstream AOSP diff minimal makes future upgrades predictable.")}</p>
      </div>
      <div class="mini-card">
        <span class="badge oh">${zu ? (isOH7 ? zu.oh7Badge : zu.oh6Badge) : ("OH Side: " + (isOH7 ? "OH 7.0 Host Churn Absorbed!" : "OH 6.1 Baseline"))}</span>
        <h4 style="margin-top:0.45rem;">${zu ? (isOH7 ? zu.oh7Title : zu.oh6Title) : (isOH7 ? "Why OH Upgrades Are the Bigger Shock" : "Isolating OH Private Innerkits")}</h4>
        <p>${zu ? (isOH7 ? zu.oh7Body : zu.oh6Body) : (isOH7
          ? "Measured across OH 6.1 → 7.0: <strong>28 of 48 linked OH host libraries (58%)</strong> removed exported C++ symbols (42/48 changed any symbol; 13 only added), plus behavioral foreground/lifecycle shifts and new <code>libwm_lite.z.so</code>. Confining OH private innerkits behind thin versioned C host adapters + symbol and behavioral wire-contract probes keeps Android apps insulated."
          : "OH public NDK APIs are stable, whereas OH private C++ innerkits (AppMgr, AbilityMgr, SceneBoard) change every major release. Isolating them at the bottom face prevents host churn from rippling upward.")}</p>
      </div>`;
  }

  $$("#upgAndroidTabs .seg-btn").forEach((b) => b.addEventListener("click", () => { upgAnd = b.dataset.and; renderUpgrade(); }));
  $$("#upgOhTabs .seg-btn").forEach((b) => b.addEventListener("click", () => { upgOh = b.dataset.oh; renderUpgrade(); }));
  renderUpgrade();

  /* ------------------------------------------------------------------------
     8. Chapter 8: 4-Layer Verification Pyramid (ADR-0010)
     ------------------------------------------------------------------------ */
  const PYR_DATA = {
    "1": {
      badge: `<span class="badge kernel">Layer 1 · Build-Time CI (0s Device Time)</span>`,
      title: "Static ABI Proofs + 10,000-APK Offline Scanner",
      desc: "Runs on every commit in seconds before touching a phone. Verifies all AOSP NDK .map.txt exports and dual-header struct/_SC_* parity against OH 6.1/7.0, runs OH host symbol + behavioral wire probes, and extends westlake-harness scanner.py across the corpus (checking DT_NEEDED, symbol versions, 4KB/16KB alignment, TLS, RELR/APS2, and 32-bit-only status) without booting a single app.",
      catches: "Missing symbols, struct offset drift, wrong @LIBC_xx versions, OH 7.0 C++ symbol breaks, 32-bit exclusions."
    },
    "2": {
      badge: `<span class="badge bridge">Layer 2 · Upstream Conformance & Security Suites</span>`,
      title: "AOSP bionic-unit-tests · ART · dEQP · Targeted CTS · Red-Team",
      desc: "Replaces app-by-app whack-a-mole with Google's and Khronos's own exhaustive specification tests: ordered by cost-per-finding: dEQP APK & libcore/Conscrypt TLS tests first, then a curated shared-lib AOSP bionic-unit-tests subset in the Android domain, automated ADR-0012 negative security tests, and selective CTS modules once an instrumentation runner is scoped.",
      catches: "Concurrency races, signal-handler deadlocks, FD/sync-fence leaks, TLS hostname errors, sandbox/permission bypasses."
    },
    "3": {
      badge: `<span class="badge android">Layer 3 · Cluster-Derived Fast-Gate Reference Apps</span>`,
      title: "1–2 Demanding Apps Per Major Engine (>85% of Store Ecosystem)",
      desc: "Sized from measured HK1000 failure clusters (UI engines, Google sign-in, outside payment kits, PairIP, libDexHelper packers, Meta/Alipay loaders, MS Office) and paired with Layer 4 HK1000 matrix-ordered function journeys (device/journey.py) as the primary product compatibility metric.",
      catches: "Real-world cross-layer integration issues (audio pull timing, IME focus, Superpack dynamic unpacking, Play install flows)."
    },
    "4": {
      badge: `<span class="badge oh">Layer 4 · Primary Product Metric & Bug-to-Contract Ratchet</span>`,
      title: "HK1000 Matrix-Ordered Function Journeys (device/journey.py)",
      desc: "Automated icon launch → consent → first screen → 2-minute explore → Home/relaunch → crash attribution across Tiers 1–5 compared against a stock Android 15 phone. Crucially, every real failure gets locked into probes/suite.json or Layer 1/2 gates—permanently closing that bug class.",
      catches: "Cross-component integration gaps (like PRs #191–#207) invisible to unit tests, converted into permanent CI probes."
    }
  };

  let curPyrTier = "1";
  function renderPyramid(tier) {
    curPyrTier = tier;
    $$("#pyramidTiers .pyr-tier").forEach((b) => b.classList.toggle("active", b.dataset.tier === tier));
    const d = (isZh() && ZH().pyramid[tier]) ? ZH().pyramid[tier] : PYR_DATA[tier];
    $("#pyramidDetail").innerHTML = `
      ${d.badge}
      <h3 style="margin:0.55rem 0 0.45rem; font-size:1.15rem;">${d.title}</h3>
      <p style="margin:0 0 0.95rem; color:var(--ink-2); font-size:0.93rem;">${d.desc}</p>
      <div class="hud-cell">
        <div class="hud-k">${isZh() ? ZH().ui.failureElim : "Failure Classes Eliminated"}</div>
        <div style="font-size:0.86rem; color:var(--ink); margin-top:0.2rem;">${d.catches}</div>
      </div>`;
  }
  $$("#pyramidTiers .pyr-tier").forEach((b) => b.addEventListener("click", () => renderPyramid(b.dataset.tier)));
  renderPyramid("1");

  let ratchetTimers = [];
  $("#ratchetBtn").addEventListener("click", () => {
    ratchetTimers.forEach((id) => clearTimeout(id));
    ratchetTimers = [];
    const box = $("#ratchetBox");
    box.style.display = "block";
    const seq = isZh() ? ZH().ratchetSeq : [
      { t: "4", msg: "Step 1 (Layer 4 HK1000 Journey): A real app journey catches a crash from an unhandled ELF relocation or cross-process broadcast." },
      { t: "3", msg: "Step 2 (Root Cause & Cohort A/B): Engineers fix the missing Android contract—no per-app hack—and verify across all corpus apps using that API." },
      { t: "2", msg: "Step 3 (Layer 2 Probe Lock-In): A deterministic probe is added to probes/suite.json or the curated bionic-unit-tests suite." },
      { t: "1", msg: "Step 4 (Layer 1 Static Gate): Extended scanner.py scans the entire HK1000 corpus in CI. That failure class is now permanently closed!" }
    ];
    seq.forEach((step, idx) => {
      ratchetTimers.push(setTimeout(() => {
        renderPyramid(step.t);
        box.textContent = step.msg;
      }, idx * 1400));
    });
  });

  /* ------------------------------------------------------------------------
     9. Chapter 9: Interactive "Will My App Run?" Mental Model Simulator
     ------------------------------------------------------------------------ */
  const APP_PROFILES = [
    {
      id: "compose",
      name: "Jetpack Compose / Material App",
      meta: "Kotlin · DEX · HWUI · OkHttp",
      verdict: `<span class="badge android">Tier 1 · Runs Natively</span>`,
      chain: ["APK (DEX)", "ART 15/17", "HWUI + Skia", "ANativeWindow Shim", "OH RenderService"],
      notes: "Pure Kotlin/Java + Compose runs directly on Westlake's compiled ART and HWUI/Skia RenderThread with zero-copy DMA-BUF surfaces and native OH window focus/IME. On Android 17, full OH WindowManager resize + WindowInsets support keeps tablet/foldable layouts adaptive."
    },
    {
      id: "flutter",
      name: "Flutter Cross-Platform App",
      meta: "libflutter.so · Impeller/Skia · NDK",
      verdict: `<span class="badge android">Tier 1 · Runs Natively</span>`,
      chain: ["libflutter.so", "libwl_bionic_loader", "libbionic_bridge", "ANativeWindow + Vulkan/GLES", "OH RenderService"],
      notes: "Flutter's ARM64 engine (libflutter.so) loads cleanly through ADR-0011's Bionic loader, resolves Bionic pthreads/signals/networking via libbionic_bridge, and renders straight onto OH's GPU surface via two-faced libnativewindow/EGL/Vulkan adapters."
    },
    {
      id: "unity",
      name: "Unity / Unreal 3D Game",
      meta: "IL2CPP · Vulkan/GLES3 · Oboe/OpenSL",
      verdict: `<span class="badge android">Tier 1 · Near-Native FPS</span>`,
      chain: ["libil2cpp.so + libunity.so", "Bionic Loader (Direct APK mmap)", "Vulkan/GLES + AAudio/OpenSL", "OH GPU & OHAudio"],
      notes: "Large ARM64 game libraries mmap straight out of the immutable APK. Graphics commands execute directly on the GPU via Vulkan/GLES3, while Oboe/FMOD audio routes through Westlake's AAudio (OHAudio) and 4-byte↔8-byte OpenSL ES adapters."
    },
    {
      id: "webview",
      name: "Chromium / WebView-Heavy App",
      meta: "Multi-process · DF_STATIC_TLS · Viz",
      verdict: `<span class="badge android">Tier 1 · Supported</span>`,
      chain: ["libmonochrome.so", "Bionic Loader (Static TLS Arena)", "ASurfaceTransaction + SocketBinder", "OH RenderService + Isolated Proc"],
      notes: "Exercises the deepest systems features: DF_STATIC_TLS sub-allocated from a corpus-measured initial-exec TLS arena, ASurfaceTransaction GPU compositing, and isolated secondary renderer processes managed by appspawn-x."
    },
    {
      id: "meta",
      name: "Heavy Native App (Superpack / Folly)",
      meta: "Runtime-unpacked .so · std::__ndk1 · epoll",
      verdict: `<span class="badge android">Tier 1 · Supported via ADR-0011</span>`,
      chain: ["Unpacked .so", "libwl_bionic_loader (in-proc)", "Bionic getaddrinfo + std::__ndk1", "OH NetManager + Linux epoll"],
      notes: "Libraries unpacked at runtime load seamlessly through libwl_bionic_loader without fork()-in-dlopen or offline rewriters. Bionic struct addrinfo translation and isolated std::__ndk1 prevent C++ and DNS crashes."
    },
    {
      id: "voip",
      name: "VoIP / Maps / Sensor App",
      meta: "Camera2 · Location · Notifications · BT",
      verdict: `<span class="badge warn">Tier 2 · Depends on ADR-0009 Services</span>`,
      chain: ["App + WebRTC", "Audio/Camera2 NDK Adapters", "ADR-0009 OH Service Bridges", "OH Location / Pasteboard / Notify"],
      notes: "Core voice/video (AAudio, MediaCodec, Camera2, TLS) runs on OH hardware adapters, while full parity for Location, Sensors, Notifications, AudioFocus, and Background Power policies depends on completing the OH host service bridges specified in ADR-0009."
    },
    {
      id: "arm32",
      name: "Legacy 32-bit-Only Game",
      meta: "armeabi-v7a only · No arm64-v8a .so",
      verdict: `<span class="badge danger">Platform Ceiling · Unsupported</span>`,
      chain: ["armeabi-v7a .so", "Layer 1 Static Scanner", "Excluded (64-bit ARM64 target)"],
      notes: "Modern OH 7.0 / ARM64 hardware and Android 15–17 are 64-bit focused. APKs shipping only 32-bit armeabi-v7a native binaries without arm64-v8a builds are flagged immediately by ADR-0010's extended scanner.py as outside 64-bit scope."
    },
    {
      id: "drm",
      name: "Widevine L1 / Strong Integrity App",
      meta: "Hardware TEE Keybox · Kernel Anti-Cheat",
      verdict: `<span class="badge danger">Platform Ceiling · Hardware-Gated</span>`,
      chain: ["Play Integrity / Widevine L1", "Google Hardware Attestation", "Requires Google-certified Android TEE"],
      notes: "Apps that strictly require Google-signed hardware attestation (MEETS_STRONG_INTEGRITY), hardware Widevine L1 TEE keyboxes, or proprietary Android kernel anti-cheat drivers cannot be satisfied purely by a userspace compatibility layer."
    }
  ];

  let curProfileId = "compose";
  function renderProfile(id) {
    curProfileId = id;
    const locP = (item) => (isZh() && ZH().profiles[item.id]) ? Object.assign({}, item, ZH().profiles[item.id]) : item;
    const p = locP(APP_PROFILES.find((x) => x.id === id) || APP_PROFILES[0]);
    $("#profileGrid").innerHTML = APP_PROFILES.map((raw) => {
      const item = locP(raw);
      return `
      <button class="profile-btn ${item.id === id ? "active" : ""}" data-prof="${item.id}" type="button">
        <div class="profile-name">${item.name}</div>
        <div class="profile-meta">${item.meta}</div>
      </button>`;
    }).join("");

    const colorFor = (idx, len) => {
      if (p.id === "arm32" || p.id === "drm") return idx === len - 1 ? "background:var(--danger-soft); color:var(--danger); border-color:var(--danger);" : "background:var(--bg-alt); color:var(--ink);";
      if (idx === 0) return "background:var(--android-soft); color:var(--android-dark); border-color:var(--android);";
      if (idx === len - 1) return "background:var(--oh-soft); color:var(--oh-dark); border-color:var(--oh);";
      return "background:var(--bridge-soft); color:var(--bridge); border-color:var(--bridge);";
    };

    $("#profileResult").innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.6rem; margin-bottom:0.55rem;">
        <h3 style="margin:0; font-size:1.15rem;">${p.name}</h3>
        ${p.verdict}
      </div>
      <div class="trace-chain">
        ${p.chain.map((step, i) => `
          <span class="trace-node" style="${colorFor(i, p.chain.length)}; animation-delay:${i * 70}ms;">${step}</span>
          ${i < p.chain.length - 1 ? `<span class="trace-arrow">→</span>` : ""}
        `).join("")}
      </div>
      <p style="margin:0.6rem 0 0; color:var(--ink-2); font-size:0.93rem;">${p.notes}</p>
    `;

    $$("[data-prof]").forEach((b) => b.addEventListener("click", () => renderProfile(b.dataset.prof)));
  }
  renderProfile("compose");

  if (window.WL_I18N) {
    window.WL_I18N.onChange(() => {
      const curTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      themeLabel.textContent = curTheme === "dark" ? (isZh() ? "浅色" : "Light") : (isZh() ? "深色" : "Dark");
      renderApproach(curApproach);
      renderStack(curStackId);
      renderTap();
      renderAbiLab();
      renderLoader(curLoaderMode);
      renderGpu();
      renderIpc(curIpc);
      renderUpgrade();
      renderPyramid(curPyrTier);
      renderProfile(curProfileId);
    });
  }
})();
