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
      desc: "No hypervisor, no second kernel, no second SystemServer or SurfaceFlinger. Each unmodified Android APK installs natively in OH BMS as APP_ANDROID, forks from a resident Bionic zygote-x via OH AppMgr, and runs real AOSP 17 ART + Bionic while Bionic-rebuilt oh-kit clients talk straight to OH RenderService, Audio, and SceneBoard.",
      metrics: [
        { k: "Kernels / Compositors", v: "1 Kernel · 1 Compositor" },
        { k: "RAM Overhead", v: "COW zygote-x (~0 OS dup)" },
        { k: "Window / AppMgr", v: "Native APP_ANDROID + ISession" },
        { k: "Syscall & C ABI", v: "100% Native ARM64 Bionic" }
      ],
      insight: "Because ARM64 CPU + Linux kernel are already shared, the converged ADR-0014 design runs the entire app process natively on AOSP Bionic (linker64 + ART 17), while rebuilding only OH's client stack for Bionic (oh-kit) and isolating the musl GPU driver in a narrow libmc island.",
      svg: `
        <svg viewBox="0 0 600 320" role="img" aria-label="Westlake Bionic-Native Integration Architecture">
          <rect x="20" y="254" width="560" height="48" rx="10" fill="var(--kernel)" />
          <text x="300" y="276" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="13">One Shared Linux ARM64 Kernel (OH 6.1 / 7.0+)</text>
          <text x="300" y="293" text-anchor="middle" fill="#94a3b8" class="mono" font-size="10.5">Direct ARM64 syscalls · Unified DMA-BUF GPU · OH IPC · futex · SELinux</text>

          <!-- Shared OH System Services bar -->
          <rect x="24" y="190" width="552" height="44" rx="9" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.6"/>
          <text x="300" y="210" text-anchor="middle" class="svg-label" font-size="12.5">One Unified OpenHarmony Platform Layer</text>
          <text x="300" y="226" text-anchor="middle" class="svg-sub">AppMgr · BMS (APP_ANDROID) · SceneBoard (WMS) · RenderService · OHAudio · NetManager</text>

          <!-- Native OH App -->
          <rect x="24" y="34" width="186" height="128" rx="10" fill="var(--surface)" stroke="var(--oh)" stroke-width="1.5"/>
          <text x="117" y="60" text-anchor="middle" class="svg-label" font-size="13">Native OH App (HAP)</text>
          <rect x="38" y="74" width="158" height="32" rx="6" fill="var(--oh-soft)"/>
          <text x="117" y="94" text-anchor="middle" class="svg-sub">ArkTS Runtime</text>
          <rect x="38" y="114" width="158" height="32" rx="6" fill="var(--oh-soft)"/>
          <text x="117" y="134" text-anchor="middle" class="svg-sub">OH NDK · musl libc</text>

          <!-- Westlake Android App -->
          <rect x="234" y="22" width="342" height="148" rx="11" fill="var(--surface)" stroke="var(--bridge)" stroke-width="2"/>
          <text x="405" y="42" text-anchor="middle" fill="var(--bridge)" font-weight="800" font-size="11.5" class="mono">BIONIC-NATIVE ANDROID PROCESS (ADR-0014)</text>

          <rect x="248" y="52" width="314" height="46" rx="7" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.4"/>
          <text x="405" y="72" text-anchor="middle" class="svg-label" font-size="12.5">Unmodified APK + AOSP 17 ART + Real Bionic</text>
          <text x="405" y="89" text-anchor="middle" class="svg-sub">linker64 · std::__ndk1 · WebView · HWUI/Vulkan</text>

          <rect x="248" y="108" width="314" height="48" rx="7" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.5"/>
          <text x="405" y="128" text-anchor="middle" class="svg-label" font-size="12.5">oh-kit (Bionic) + Musl GPU Island (libmc)</text>
          <text x="405" y="145" text-anchor="middle" class="svg-sub">app-bridge · liboh_binder_transport · 349-sym GPU Shim</text>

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
      outContract: "DEX executes on Bionic ART 17; native .so libraries load as-is via AOSP /system/android/bin/linker64 (zero rewriting).",
      deepLink: "#simulator"
    },
    {
      id: "art",
      cls: "l-android",
      badge: `<span class="badge android">Bionic-Native Runtime</span>`,
      title: "2. AOSP 17 ART + Real Bionic libc + Framework",
      sub: "libart.so (3 patches) · linker64 · Bionic libc · 14-seg boot image · HWUI/Skia",
      what: "Under the converged ADR-0014 base, AOSP 17 r1 ART, real Bionic libc/libm/libdl, Chromium WebView, and core Android framework JARs run natively on Bionic—requiring only 3 tiny ART patches and zero Bionic-on-musl struct translation for app code.",
      inContract: "Loads APK DEX bytecode and maps ARM64 native libraries straight through Android's own Bionic dynamic linker.",
      outContract: "System services route through build-time OHServiceManager patches (app-bridge) into Bionic-compiled oh-kit clients.",
      deepLink: "#graphics"
    },
    {
      id: "bionic",
      cls: "l-bridge",
      badge: `<span class="badge bridge">ADR-0014 Inverted Boundary</span>`,
      title: "3. Bionic oh-kit Clients & Musl GPU Island (libmc)",
      sub: "oh-kit (35 OH subsystems) · libmc (349 musl→Bionic syms) · egl-glue",
      what: "Inverts the compatibility boundary: instead of shimming millions of Android APKs onto musl, 35 OH system-service client stacks are rebuilt with the Bionic toolchain (oh-kit), while proprietary musl GPU vendor drivers (e.g., 27 Mali libs on D600 or Mesa on OnePlus) run inside a bounded musl GPU island bridged by libmc (349 symbols).",
      inContract: "Real AOSP Bionic & Android NDK calls from ART, WebView, and third-party APKs—plus clean two-faced NDK surface/audio adapters.",
      outContract: "Direct OH kernel IPC/binder driver calls, Unix sockets, and shared DMA-BUF FDs into OpenHarmony system services.",
      deepLink: "#abi"
    },
    {
      id: "bridges",
      cls: "l-bridge",
      badge: `<span class="badge bridge">Converged Host Bridges</span>`,
      title: "4. zygote-x, app-bridge & Binder-over-OH-IPC",
      sub: "zygote-x · BMS APP_ANDROID · app-bridge (53 domains) · liboh_binder_transport",
      what: "Integrates Android lifecycles and IPC directly into OH: patched BMS installs unmodified APKs as APP_ANDROID, AppMgr spawns via resident zygote-x (normal_hap + TokenID), app-bridge connects Activities to SceneBoard ISession + MMI/IMF, and Binder IPC converges from SocketBinder onto liboh_binder_transport over OH IPC.",
      inContract: "Android ActivityManager, WindowManager, IBinder/Parcel, AudioTrack, MediaCodec, PackageInstaller.",
      outContract: "OH 7.0.0.39 AppMgr, BMS, SceneBoard, RenderService, OHAudio, and kernel-authenticated OH IPC.",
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
      desc: "Patched OH BMS (bm install -p → libapk_installer.so) registered the unmodified APK natively as BundleType::APP_ANDROID—zero host-HAP clone, zero .so rewriting. Tapping its icon calls OH StartAbility().",
      activeNodes: ["home", "appmgr"],
      arrow: { x1: 112, y1: 72, x2: 190, y2: 72, label: "StartAbility(pkg)" },
      hud: { pid: "not spawned", uid: "—", confinement: "Pending", owner: "OH Home → AppMgr", window: "None yet" }
    },
    {
      label: "2. Route Spawn",
      title: "OH AppMgr Branches on BundleType::APP_ANDROID → Resident zygote-x",
      desc: "OH AppMgr hits its native APP_ANDROID branch (app_mgr_service_inner.cpp), skips ArkTS/Cangjie spawners, and sends an appspawn TLV request via GetAndroidSpawnClient() to OH init's on-demand resident Bionic zygote-x socket (AT_SECURE=1).",
      activeNodes: ["appmgr", "spawner"],
      arrow: { x1: 315, y1: 72, x2: 392, y2: 72, label: "AndroidSpawnClient" },
      hud: { pid: "zygote-x (resident)", uid: "0 (appspawn)", confinement: "u:r:appspawn:s0", owner: "AppMgr → zygote-x", window: "None yet" }
    },
    {
      label: "3. BMS Metadata",
      title: "Read Immutable /system/android Runtime & BMS APP_ANDROID Record",
      desc: "Zero per-app root daemons and zero generated shell scripts. zygote-x already holds the preloaded AOSP 17 14-segment boot image and BCP in page cache, while BMS supplies the verified unmodified base.apk path, kernel UID, and OH AccessTokenEx.",
      activeNodes: ["spawner", "registry"],
      arrow: { x1: 472, y1: 108, x2: 472, y2: 158, label: "BMS APP_ANDROID" },
      hud: { pid: "zygote-x (COW)", uid: "BMS uid=20010042", confinement: "Verified APK + Token", owner: "/system/android RO", window: "None yet" }
    },
    {
      label: "4. Fork & Specialize",
      title: "COW Fork → SetSelfTokenID → setresuid → HapDomainSetcontext(normal_hap)",
      desc: "zygote-x forks with copy-on-write ART pages and executes oh_os_Zygote.cpp specialization before any app code runs: SetSelfTokenID (via Bionic oh-kit/appsec), DAC drop (setresgid/setresuid to app UID), SELinux transition to normal_hap:s0, and seccomp confinement.",
      activeNodes: ["spawner", "child"],
      arrow: { x1: 392, y1: 96, x2: 295, y2: 185, label: "fork() + specialize" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "normal_hap:s0 · TokenID", owner: "0700 app sandbox", window: "None yet" }
    },
    {
      label: "5. Native Bionic Load",
      title: "AOSP 17 ART Attaches to AppMgr & Bionic linker64 Loads APK .so As-Is",
      desc: "Now unprivileged in normal_hap, the child runs real AOSP 17 ART, attaches to OH AppMgr via Bionic oh-kit, and loads unmodified ARM64 .so libraries straight through /system/android/bin/linker64—zero .so rewriting and zero Bionic-on-musl struct shimming.",
      activeNodes: ["child", "appmgr"],
      arrow: { x1: 235, y1: 168, x2: 235, y2: 108, label: "AttachApplication" },
      hud: { pid: "pid=4821", uid: "20010042 (app)", confinement: "Native Bionic linker64", owner: "Unmodified base.apk", window: "Activity creating" }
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

        <!-- zygote-x -->
        <g class="${nodeCls("spawner")}">
          <rect x="392" y="34" width="206" height="74" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="2"/>
          <text x="495" y="62" text-anchor="middle" class="svg-label" font-size="12.5">zygote-x (Resident Bionic)</text>
          <text x="495" y="80" text-anchor="middle" class="svg-sub">APP_ANDROID Socket · AT_SECURE</text>
          <text x="495" y="96" text-anchor="middle" class="svg-sub">COW ART 17 · No run.sh</text>
        </g>

        <!-- Immutable Runtime & BMS APKs -->
        <g class="${nodeCls("registry")}">
          <rect x="392" y="158" width="206" height="66" rx="10" fill="var(--surface)" stroke="var(--kernel)" stroke-width="1.8"/>
          <text x="495" y="185" text-anchor="middle" class="svg-label" font-size="12">BMS + /system/android</text>
          <text x="495" y="203" text-anchor="middle" class="svg-sub">APP_ANDROID · real certs</text>
          <text x="495" y="217" text-anchor="middle" class="svg-sub">Unmodified base.apk (RO)</text>
        </g>

        <!-- Forked App Process -->
        <g class="${nodeCls("child")}">
          <rect x="148" y="168" width="166" height="78" rx="10" fill="var(--android-soft)" stroke="var(--android)" stroke-width="2"/>
          <text x="231" y="194" text-anchor="middle" class="svg-label" font-size="12.5">Bionic App Process</text>
          <text x="231" y="212" text-anchor="middle" class="svg-sub">AOSP 17 ART + linker64</text>
          <text x="231" y="229" text-anchor="middle" class="svg-sub">normal_hap · TokenID · oh-kit</text>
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
            label: "Real AOSP Bionic libc.so (ADR-0014 Bionic-Native Process)",
            size: "Zero Bionic↔musl translation needed for apps!",
            segs: [
              { w: 34, cls: "s-android", t: "Native Bionic sigaction()", s: "Direct 32 B struct" },
              { w: 34, cls: "s-bridge", t: "Direct ARM64 rt_sigaction", s: "Same Linux kernel ABI" },
              { w: 32, cls: "s-android", t: "Native ART sigchain", s: "0 locks · 0 dladdr()" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Eliminated by Construction (ADR-0014): In a Bionic-native process (/system/android/bin/linker64), Android DSOs call real AOSP Bionic sigaction() directly against the ARM64 Linux kernel—zero stack smash, zero caller guessing, and zero Bionic-on-musl translation layer."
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
            label: "Real AOSP Bionic getaddrinfo() + Bionic oh-kit NetConn Integration",
            size: "Native Bionic layout & BSD EAI_* codes",
            segs: [
              { w: 34, cls: "s-android", t: "Real Bionic DNS Resolver", s: "Native AI_* & EAI_* codes" },
              { w: 33, cls: "s-bridge", t: "OH NetManager DNS Config", s: "Via Bionic oh-kit/netconn" },
              { w: 33, cls: "s-android", t: "Native Bionic freeaddrinfo()", s: "Zero struct swap or copy" }
            ]
          },
          {
            label: "Every Android DSO Gets Exact Bionic Layout Natively",
            size: "Zero cross-DSO mismatch possible",
            segs: [
              { w: 30, cls: "s-android", t: "flags/fam/type/proto/len", s: "24B" },
              { w: 28, cls: "s-android", t: "ai_canonname (char*)", s: "+32 (native)" },
              { w: 28, cls: "s-android", t: "ai_addr (sockaddr*)", s: "+40 (native)" },
              { w: 14, cls: "s-android", t: "ai_next", s: "+48" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Native Bionic Everywhere: Every Android DSO resolves and frees struct addrinfo directly via AOSP Bionic libc.so—zero pointer-swap wrappers, zero cross-DSO heap corruption, while OH NetManager DNS policy applies via Bionic oh-kit."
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
            label: "ADR-0014: Real AOSP Bionic stdio (__sF) & Native linker64 Namespace (Isolated GPU OH libc++)",
            size: "Native Bionic OpenBSD stdio + Isolated musl GPU island",
            segs: [
              { w: 50, cls: "s-android", t: "Real AOSP Bionic libc + __sF[3] + std::__ndk1", s: "Default Bionic app namespace" },
              { w: 50, cls: "s-oh", t: "OH libc++ (std::__h) Quarantined in GPU Island", s: "Only libGLES_mali + 27 vendor libs via libmc" }
            ]
          }
        ],
        calloutCls: "android",
        result: "✓ Native Stdio & Clean C++ Isolation: Android apps get real AOSP Bionic stdio (__sF, funopen, flockfile) and native std::__ndk1 out of the box—while OH's musl libc++ (std::__h) is quarantined strictly inside the isolated GPU driver namespace behind libmc."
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
     4B. Chapter 4 Lab B: Musl-Host LD_PRELOAD Shim vs ADR-0014 Bionic-Native Process
     ------------------------------------------------------------------------ */
  const LOADER_MODES = {
    preload: {
      svg: `
        <svg viewBox="0 0 640 280" role="img" aria-label="Legacy musl host + LD_PRELOAD architecture showing deadlock and unbounded shim burden">
          <rect x="20" y="16" width="600" height="248" rx="12" fill="var(--surface)" stroke="var(--danger)" stroke-width="1.6" stroke-dasharray="6 4"/>
          <text x="320" y="38" text-anchor="middle" fill="var(--danger)" font-weight="800" font-size="11.5" class="mono">MUSL HOST PROCESS + LD_PRELOAD SHIM (CHASES INFINITE APKs)</text>

          <rect x="42" y="56" width="168" height="58" rx="8" fill="var(--android-soft)" stroke="var(--android)"/>
          <text x="126" y="80" text-anchor="middle" class="svg-label" font-size="12">Millions of APK .so</text>
          <text x="126" y="98" text-anchor="middle" class="svg-sub">WebView / Packers / NDK</text>

          <rect x="430" y="56" width="168" height="58" rx="8" fill="var(--oh-soft)" stroke="var(--oh)"/>
          <text x="514" y="80" text-anchor="middle" class="svg-label" font-size="12">OH Host Library</text>
          <text x="514" y="98" text-anchor="middle" class="svg-sub">Holding ld-musl lock</text>

          <rect x="180" y="136" width="280" height="54" rx="8" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.8"/>
          <text x="320" y="159" text-anchor="middle" class="svg-label" font-size="12">506+ Symbol Bionic-on-musl Shim</text>
          <text x="320" y="177" text-anchor="middle" fill="var(--danger)" class="mono" font-size="10.5" font-weight="700">dladdr() Deadlocks · ELF Rewrites · Endless Chase</text>

          <rect x="205" y="210" width="230" height="38" rx="8" fill="var(--oh-soft)" stroke="var(--oh)"/>
          <text x="320" y="233" text-anchor="middle" class="svg-label" font-size="12">OH musl libc.so (152B structs)</text>

          <path d="M126 114 L250 136" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <path d="M514 114 L390 136" stroke="var(--oh)" stroke-width="2.2" class="flow-line"/>
          <path d="M320 190 L320 210" stroke="var(--danger)" stroke-width="2.5" class="flow-line"/>
          <circle r="4.5" fill="var(--danger)"><animateMotion dur="1.3s" repeatCount="indefinite" path="M126 114 L250 136 L320 210"/></circle>
        </svg>`,
      points: [
        { b: "danger", t: "Signal-Handler Deadlock", p: "Calling dladdr() inside sigaction()/sigprocmask() grabs musl's loader lock. If a signal fires during dlopen() or STW-GC, the process deadlocks." },
        { b: "danger", t: "Unbounded Third-Party Surface", p: "Even a custom dual-domain Bionic loader inside a musl host must maintain a musl-ported ART fork plus an in-process ELF/Bionic reimplementation chasing millions of APKs." },
        { b: "warn", t: "Live ELF Rewriting & fork()", p: "Working around musl's missing DT_ANDROID_RELR / APS2 / IFUNC / null INIT_ARRAY forces runtime ELF copies or offline binary rewriting." }
      ]
    },
    dual: {
      svg: `
        <svg viewBox="0 0 640 280" role="img" aria-label="ADR-0014 Converged Bionic-Native Process + oh-kit + Musl GPU Island">
          <!-- Left: Bionic-Native App Process (Main World) -->
          <rect x="18" y="18" width="368" height="244" rx="12" fill="var(--android-soft)" stroke="var(--android)" stroke-width="2"/>
          <text x="202" y="39" text-anchor="middle" fill="var(--android-dark)" font-weight="800" font-size="11.5" class="mono">BIONIC-NATIVE PROCESS (/system/android/bin/linker64)</text>

          <rect x="34" y="54" width="336" height="52" rx="8" fill="var(--surface)" stroke="var(--android)"/>
          <text x="202" y="75" text-anchor="middle" class="svg-label" font-size="12">Unmodified APKs · AOSP 17 ART (3 patches) · WebView</text>
          <text x="202" y="92" text-anchor="middle" class="svg-sub">Real Bionic libc · RELR/APS2/IFUNC · std::__ndk1 · Zero .so rewrite</text>

          <rect x="34" y="122" width="336" height="56" rx="8" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="202" y="144" text-anchor="middle" class="svg-label" font-size="12">oh-kit (35 OH Client Subsystems Rebuilt for Bionic)</text>
          <text x="202" y="162" text-anchor="middle" class="svg-sub">samgr · ipc · wms · rs · mmi · imf · audio · bms · ability</text>

          <rect x="34" y="196" width="336" height="48" rx="8" fill="var(--kernel)"/>
          <text x="202" y="217" text-anchor="middle" fill="var(--kernel-ink)" font-weight="700" font-size="11.5">Direct Linux ARM64 Syscalls + OH Kernel IPC / DMA-BUF</text>
          <text x="202" y="233" text-anchor="middle" fill="#94a3b8" class="mono" font-size="9.5">Zero Bionic-on-musl shim for any Android app or ART</text>

          <path d="M202 106 L202 122" stroke="var(--android)" stroke-width="2.5" class="flow-line"/>
          <path d="M202 178 L202 196" stroke="var(--bridge)" stroke-width="2.5" class="flow-line"/>

          <!-- Right: Narrow Bounded Musl GPU Island -->
          <rect x="408" y="18" width="214" height="244" rx="12" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="515" y="39" text-anchor="middle" fill="var(--oh-dark)" font-weight="800" font-size="11" class="mono">BOUNDED MUSL GPU ISLAND</text>

          <rect x="424" y="54" width="182" height="62" rx="8" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="515" y="76" text-anchor="middle" class="svg-label" font-size="11.5">Mali / Mesa GPU Blob</text>
          <text x="515" y="93" text-anchor="middle" class="svg-sub">27 musl vendor libs</text>
          <text x="515" y="108" text-anchor="middle" class="svg-sub">+ OH libc++ (std::__h)</text>

          <rect x="424" y="136" width="182" height="50" rx="8" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.6"/>
          <text x="515" y="157" text-anchor="middle" class="svg-label" font-size="11.5">libmc + egl-glue</text>
          <text x="515" y="174" text-anchor="middle" class="svg-sub">349 musl→Bionic syms</text>

          <rect x="424" y="204" width="182" height="40" rx="8" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="515" y="228" text-anchor="middle" class="svg-sub">Isolated linker namespace</text>

          <path d="M515 116 L515 136" stroke="var(--oh)" stroke-width="2.4" class="flow-line"/>
          <path d="M370 150 L424 150" stroke="var(--bridge)" stroke-width="2.4" class="flow-line"/>
          <circle r="4" fill="var(--android)"><animateMotion dur="1.3s" repeatCount="indefinite" path="M202 106 L202 196"/></circle>
        </svg>`,
      points: [
        { b: "android", t: "Invert the Shim Boundary", p: "All unbounded Android code—AOSP 17 ART (only 3 patches), WebView, and millions of APK .so files—runs on real AOSP Bionic (/system/android/bin/linker64) with zero .so rewriting and zero dladdr()." },
        { b: "bridge", t: "Finite Bionic oh-kit Clients", p: "35 OH client subsystems are recompiled for Bionic (oh-kit) so the Bionic process talks directly to OH system services over kernel IPC, sockets, and DMA-BUF FDs." },
        { b: "oh", t: "Narrow GPU Island (libmc)", p: "Only proprietary musl GPU vendor blobs (D600 Mali: 27 libs, or OnePlus Mesa) sit in an isolated linker namespace bridged by libmc (349 musl→Bionic symbols). Refreshing one OH release + one GPU per SoC beats chasing infinite APKs." }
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
      explain: "Westlake validated cross-app Binder semantics (oneway order, callback threads, F_SEAL_SHRINK memfd + SCM_RIGHTS, 2,000-call stress) over AF_UNIX (SocketBinder). Under ADR-0014, libbinder's transport (IPCThreadState/ProcessState) moves directly onto OH IPC (liboh_binder_transport.so via Bionic oh-kit), giving kernel-authenticated IPCSkeleton::GetCallingUid() with zero /dev/binder required.",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="Binder over OH IPC / SocketBinder RPC">
          <rect x="18" y="34" width="180" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="108" y="62" text-anchor="middle" class="svg-label" font-size="12.5">Client Bionic App</text>
          <text x="108" y="82" text-anchor="middle" class="svg-sub">uid=20010042 (normal_hap)</text>
          <rect x="34" y="100" width="148" height="60" rx="7" fill="var(--surface)" stroke="var(--android)"/>
          <text x="108" y="122" text-anchor="middle" class="svg-label" font-size="11">IBinder.transact()</text>
          <text x="108" y="140" text-anchor="middle" class="svg-sub">Parcel + FD / sealed memfd</text>

          <rect x="236" y="48" width="168" height="116" rx="10" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="74" text-anchor="middle" class="svg-label" font-size="11.5">OH IPC / SocketBinder</text>
          <text x="320" y="94" text-anchor="middle" class="svg-sub">liboh_binder_transport</text>
          <text x="320" y="112" text-anchor="middle" class="svg-sub">+ FD / F_SEAL_SHRINK</text>
          <text x="320" y="130" text-anchor="middle" class="svg-sub">+ Kernel CallingUid</text>
          <text x="320" y="148" text-anchor="middle" class="svg-sub">2,000-call stress contract</text>

          <rect x="442" y="34" width="180" height="145" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="532" y="62" text-anchor="middle" class="svg-label" font-size="12.5">Shared Play / microG</text>
          <text x="532" y="82" text-anchor="middle" class="svg-sub">uid=20010008 (APP_ANDROID)</text>
          <rect x="458" y="100" width="148" height="60" rx="7" fill="var(--surface)" stroke="var(--oh)"/>
          <text x="532" y="122" text-anchor="middle" class="svg-label" font-size="11">Binder.onTransact()</text>
          <text x="532" y="140" text-anchor="middle" class="svg-sub">Kernel-Attested UID!</text>

          <line x1="198" y1="106" x2="236" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="404" y1="106" x2="442" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--android)"><animateMotion dur="1.5s" repeatCount="indefinite" path="M182 106 L458 106"/></circle>
        </svg>`
    },
    secondary: {
      explain: "Apps like Play Services or Chromium declare multiple processes (android:process=':persistent' or isolatedProcess='true'). Under ADR-0008 and ADR-0014, OH AppMgr itself registers and spawns secondary and isolated processes via resident zygote-x (so restart helpers like :phoenix survive primary UI death, and terminate cleanly together on force-stop/uninstall).",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="Secondary Process Spawn via AppMgr and zygote-x">
          <rect x="18" y="34" width="176" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="106" y="64" text-anchor="middle" class="svg-label" font-size="12">Primary App Process</text>
          <text x="106" y="84" text-anchor="middle" class="svg-sub">uid=20010042 (Bionic)</text>
          <text x="106" y="114" text-anchor="middle" class="svg-sub">Requests :persistent</text>
          <text x="106" y="132" text-anchor="middle" class="svg-sub">or isolatedProcess</text>

          <rect x="234" y="34" width="172" height="145" rx="11" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="64" text-anchor="middle" class="svg-label" font-size="12">OH AppMgr + zygote-x</text>
          <text x="320" y="86" text-anchor="middle" class="svg-sub">Checks BMS manifest</text>
          <text x="320" y="102" text-anchor="middle" class="svg-sub">APP_ANDROID processes</text>
          <text x="320" y="128" text-anchor="middle" class="svg-sub">AppMgr Sibling Record</text>
          <text x="320" y="146" text-anchor="middle" class="svg-sub">Isolated UID if isolated</text>

          <rect x="446" y="34" width="176" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="534" y="64" text-anchor="middle" class="svg-label" font-size="12">Secondary Process</text>
          <text x="534" y="84" text-anchor="middle" class="svg-sub">com.app:persistent</text>
          <text x="534" y="114" text-anchor="middle" class="svg-sub">normal_hap · OH IPC</text>
          <text x="534" y="132" text-anchor="middle" class="svg-sub">Survives UI; ends on force-stop</text>

          <line x1="194" y1="106" x2="234" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="406" y1="106" x2="446" y2="106" stroke="var(--android)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--bridge)"><animateMotion dur="1.4s" repeatCount="indefinite" path="M194 106 L446 106"/></circle>
        </svg>`
    },
    install: {
      explain: "Play Store / Aurora stays unprivileged! It streams APK splits into a PackageInstaller session, closes write FDs before user confirmation, and hands read-only FDs to OH's patched BMS (bm install -p → libapk_installer.so). BMS verifies real APK v2/v3 signing certs, stores base.apk unmodified with zero .so rewriting and zero host-HAP cloning, and registers BundleType::APP_ANDROID on the Home screen immediately.",
      svg: `
        <svg viewBox="0 0 640 215" role="img" aria-label="Play Store Native BMS APP_ANDROID Install Session">
          <rect x="18" y="34" width="170" height="145" rx="11" fill="var(--android-soft)" stroke="var(--android)" stroke-width="1.8"/>
          <text x="103" y="64" text-anchor="middle" class="svg-label" font-size="12">Store (Unprivileged)</text>
          <text x="103" y="86" text-anchor="middle" class="svg-sub">Downloads APK + splits</text>
          <text x="103" y="106" text-anchor="middle" class="svg-sub">Closes write FDs</text>
          <text x="103" y="126" text-anchor="middle" class="svg-sub">User confirms install</text>

          <rect x="226" y="34" width="188" height="145" rx="11" fill="var(--bridge-soft)" stroke="var(--bridge)" stroke-width="1.8"/>
          <text x="320" y="64" text-anchor="middle" class="svg-label" font-size="12">OH BMS + libapk_installer</text>
          <text x="320" y="86" text-anchor="middle" class="svg-sub">Verifies APK v2/v3 certs</text>
          <text x="320" y="104" text-anchor="middle" class="svg-sub">Copies base.apk unmodified</text>
          <text x="320" y="122" text-anchor="middle" class="svg-sub">Zero HAP clone / .so edit</text>
          <text x="320" y="140" text-anchor="middle" class="svg-sub">Registers APP_ANDROID</text>

          <rect x="452" y="34" width="170" height="145" rx="11" fill="var(--oh-soft)" stroke="var(--oh)" stroke-width="1.8"/>
          <text x="537" y="64" text-anchor="middle" class="svg-label" font-size="12">OH Home + AppMgr</text>
          <text x="537" y="88" text-anchor="middle" class="svg-sub">Kernel UID + TokenID</text>
          <text x="537" y="108" text-anchor="middle" class="svg-sub">Adds Home Screen Icon</text>
          <text x="537" y="132" text-anchor="middle" fill="var(--android-dark)" class="mono" font-size="10.5" font-weight="700">Ready for zygote-x!</text>

          <line x1="188" y1="106" x2="226" y2="106" stroke="var(--bridge)" stroke-width="3" class="flow-line"/>
          <line x1="414" y1="106" x2="452" y2="106" stroke="var(--oh)" stroke-width="3" class="flow-line"/>
          <circle r="5" fill="var(--bridge)"><animateMotion dur="1.5s" repeatCount="indefinite" path="M188 106 L452 106"/></circle>
        </svg>`
    },
    gms: {
      explain: "Over the same OS security floor (distinct OH UID + attested OH IPC/SocketBinder + real permission levels), Westlake cleanly separates two Play Services tracks matched to hardware: Track 1 (default for native uncertified OH boards and customer GMS deployment via microG + true board ID) runs shared-process Apache 2.0 microG—immune to Google uncertified_status=3, zero GSF registration, delivering Sign-In/OAuth, FCM, Maps, Location, Ads, and Firebase for standard GMS apps. Track 2 (GrapheneOS-style Sandboxed Official Play) runs unmodified GMS + Play Store on previously Google-certified Android phones flashed with OH (verified on OnePlus 6 / Nord N30 / 8T via honest OEM ro.product.* true board identity). Neither track spoofs strict Google Play Certification / Play Integrity DEVICE/STRONG attestation or Widevine DRM playback—both are explicitly bounded exclusions while non-crashing MediaDrm queries (RC-23) keep app UIs working cleanly.",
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
        <text x="320" y="96" text-anchor="middle" class="svg-label" font-size="12">Top Boundary · Native Bionic + AOSP ${isA17 ? "17 r1 (Soong · 3 ART patches)" : "15 (API 35)"} Framework</text>
        <text x="320" y="112" text-anchor="middle" class="svg-sub">${isA17 ? "Real LIBC_36/37 · 16 KB page-size safe · Adaptive resize · Gated SDK_INT 37 rollout" : "LIBC..LIBC_35 verified · CompatChanges preserve legacy APKs"}</text>

        <!-- Bottom Boundary -->
        <rect x="20" y="134" width="600" height="44" rx="9" fill="var(--bridge-soft)" stroke="${isOH7 ? "var(--oh)" : "var(--bridge)"}" stroke-width="${isOH7 ? "2.4" : "1.6"}"/>
        <text x="320" y="154" text-anchor="middle" class="svg-label" font-size="12">Bottom Boundary · Bionic oh-kit + libmc GPU Island (${isOH7 ? "OH 7.0.0.39" : "OH 6.1"})</text>
        <text x="320" y="170" text-anchor="middle" class="svg-sub">${isOH7 ? "Absorbs 28/48 OH C++ symbol removals via oh-kit (35 kits) + 38 ohos_patches + libmc!" : "Mirrored ohos_patches + oh-kit shield Android APKs from OH innerkits"}</text>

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
          ? "ADR-0014 convergence brings <strong>AOSP 17 r1 (Soong, Bionic ART with just 3 patches)</strong> forward immediately, giving native <code>LIBC_36</code>/<code>LIBC_37</code> and Safer Native DCL read-only <code>.so</code> support. Advertising <code>SDK_INT == 37</code> stays gated on API 37 Google flows and D600 large-screen resizability verification while existing API ≤35 APKs keep running untouched."
          : "Android maintains strict backward compatibility: apps raising <code>targetSdkVersion</code> still run while <code>minSdkVersion ≤ 35</code>, and keeping AOSP patches small (68 mirrored patch files, only 3 in ART) makes annual AOSP rebases routine.")}</p>
      </div>
      <div class="mini-card">
        <span class="badge oh">${zu ? (isOH7 ? zu.oh7Badge : zu.oh6Badge) : ("OH Side: " + (isOH7 ? "OH 7.0 Host Churn Absorbed!" : "OH 6.1 Baseline"))}</span>
        <h4 style="margin-top:0.45rem;">${zu ? (isOH7 ? zu.oh7Title : zu.oh6Title) : (isOH7 ? "Why OH Upgrades Are the Bigger Shock" : "Isolating OH Private Innerkits")}</h4>
        <p>${zu ? (isOH7 ? zu.oh7Body : zu.oh6Body) : (isOH7
          ? "Measured across OH 6.1 → 7.0: <strong>28 of 48 linked OH host libraries (58%)</strong> removed exported C++ symbols (42/48 changed any symbol; 13 only added), plus foreground half-timeout shifts. Under ADR-0014, refreshing the finite <code>oh-kit</code> client set (35 subsystems) + GPU island <code>libmc</code> + mirrored <code>ohos_patches</code> absorbs OH churn without touching Android apps."
          : "OH public NDK APIs are stable, whereas OH private C++ innerkits (AppMgr, AbilityMgr, SceneBoard) change every major release. Isolating them behind Bionic <code>oh-kit</code> + mirrored patches prevents host churn from rippling upward.")}</p>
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
      badge: `<span class="badge kernel">Layer 1 · Build-Time CI &amp; Host Wire Contracts (0s App Boot)</span>`,
      title: "100% Corpus Static ABI BOM (983 APKs in 149s) + OH Behavioral Wire Probes",
      desc: "Runs before booting a single APK: verifies AOSP API 37 NDK exports & struct layouts (96.6% = 4,426/4,581 after libOpenMAXAL.so; climbing to 98.1% with libcamera2ndk.so), runs oh_wire_contract.py (8/8 host liveness + 7/7 behavioral PASS on OP8T & OP6T), and scans 100% of the 983-APK corpus for DT_NEEDED, symbol gaps (libcamera2ndk.so: 22 apps), 32-bit-only (2/983), high-split XAPKs (113 ≥8 splits), engines, packers, and PairIP (23.7%).",
      why: "100% population census with zero sampling error—proves before launching any app that 0% of target APKs can fail from missing NDK libraries or broken OH host C++ ABIs.",
      blindspot: "Static linkage does not test runtime races, GPU shader paths, or multi-process IPC behavior → handed to Layer 2.",
      catches: "Missing NDK libraries/symbols, struct offset drift, OH 7.0 C++ symbol removals, AMS 5s foreground deadline regressions, 32-bit exclusions."
    },
    "2": {
      badge: `<span class="badge bridge">Layer 2 · White-Box Contracts, dEQP &amp; Security (131/131 PASS)</span>`,
      title: "16/16 OH 7.0 Probe Suites · Khronos dEQP · ADR-0012 Security (<3 min/board)",
      desc: "Certified 100% green across both tracks: all 16 OH 7.0 suites in probes/suite.json expanded from 109 → 131/131 PASS (0 FAIL, incl. framework-contracts 42/42 [RC-57, RC-59/60, RC-62 v2, RC-63 NSD, RC-65 nativeService], media-contracts 14/14 [RC-58, RC-61 zero-xrun AAudio, RC-64 OGG seek], wms-contracts 14/14, security-isolation 14/14, bionic/libcore/icu/compat/api37), host security_audit.py 7/7 (p0_failed=0), and Khronos dEQP-EGL 25/25 Pass with 0 exit crashes.",
      why: "Multiplicative fault isolation & instant regression wall—directly executes real Android contracts inside an APP_ANDROID process and catches subtle build/ABI regressions in <3 min with exact line-level diagnosis.",
      blindspot: "Only tests contracts we explicitly thought to write; real apps combine complex SDKs, obfuscation, and timing quirks → handed to Layer 3.",
      catches: "BufferQueue deadlocks, AVCodec/MediaCodec/EGL/FFmpeg/AAudio regressions, NSD/Search/StatusBar/nativeService breaks, :remote provider leaks, and sandbox/permission leaks."
    },
    "3": {
      badge: `<span class="badge android">Layer 3 · Cluster Fast Gate &amp; Unseen Blind Holdouts (~15–30 min)</span>`,
      title: "Cluster Reference Apps + 2 Consecutive Zero-Overlap Blind Holdouts (40 Apps)",
      desc: "Pairs cluster-representative flagship apps (Taobao, AlipayHK, Roblox, Discord, Word, Gmail, Twitch, iQIYI, Duolingo, Flightradar24) with zero-overlap random Blind Holdout draws strictly excluded from all prior dev runs. Two consecutive blind holdouts (40 completely unseen apps) achieved 87.1% (27/31) policy-clean working with 0 new P0 platform root causes, 0/40 LIFECYCLE_TIMEOUT freezes, and 0/40 GMS libsensor aborts.",
      why: "Anti-overfitting proof—proves objectively that platform fixes generalize to completely unseen APKs instead of gaming a fixed regression list.",
      blindspot: "Statistically, even 0 failures in N=40 only bounds failure rate to ≤ 7.2% (95% CI) and misses 0.2%–1% long-tail libraries/packers → handed to Layer 4.",
      catches: "Cross-layer integration regressions, overfitting to fixed app lists, hidden background CPU runaway (H6), kill/restore (H3) failures."
    },
    "4": {
      badge: `<span class="badge oh">Layer 4 · Dual-Track L4 Scale-Up (650/Track Done · 982 Wave-C Live)</span>`,
      title: "Dual-Track Full-Corpus L4 Journeys (Official GMS + microG 0.3.17) + Ratchet",
      desc: "Automated install → launch → visual frame audit → explore → Home/CPU (H6) → kill/restore (H3) → zero faultlog across 650 completed commercial apps per track (Wave-A 300 + Wave-B 350, with 332-app Wave-C actively running toward 982) on Arm B1 (OnePlus 8T Official GMS) and Arm B2 (OnePlus 6T/6 microG 0.3.17) under honest True Board ID, plus Domestic CN-30 (30/30). Every newly discovered platform defect ratchets permanently into L1/L2 (109 → 131 probes).",
      why: "Mathematical SLA proof & ratchet convergence—Wave-A (300) closed broad system gaps, Wave-B (350 unseen) surfaced only 4 new generic RCs (RC-62..RC-65), and Wave-C opened at 95.6%–100% eligible while cleanly bounding external Play Integrity/RASP/Widevine/host-Mesa ceilings.",
      blindspot: "Too heavy for every PR and still paired with Top-50 post-login E2E sampling for deep account-gated journeys → governed by 3-tier PR / Nightly / GA release cadence.",
      catches: "0.1%–1% long-tail libraries, Mesa GPU driver edge crashes, commercial packers/anti-tamper boundaries, and Official GMS vs. microG 0.3.17 deltas invisible to small samples."
    }
  };

  let curPyrTier = "1";
  function renderPyramid(tier) {
    curPyrTier = tier;
    $$("#pyramidTiers .pyr-tier").forEach((b) => b.classList.toggle("active", b.dataset.tier === tier));
    const d = (isZh() && ZH().pyramid[tier]) ? ZH().pyramid[tier] : PYR_DATA[tier];
    const lblWhy = isZh() ? ZH().ui.whyConf : "Why It Gives High Confidence";
    const lblGap = isZh() ? ZH().ui.blindSpot : "Honest Blind Spot (Covered by Next Layer)";
    const lblElim = isZh() ? ZH().ui.failureElim : "Failure Classes Eliminated";
    $("#pyramidDetail").innerHTML = `
      ${d.badge}
      <h3 style="margin:0.55rem 0 0.45rem; font-size:1.15rem;">${d.title}</h3>
      <p style="margin:0 0 0.85rem; color:var(--ink-2); font-size:0.91rem;">${d.desc}</p>
      <div style="display:grid; gap:0.55rem;">
        <div class="hud-cell" style="border-left:3px solid var(--android);">
          <div class="hud-k">${lblWhy}</div>
          <div style="font-size:0.84rem; color:var(--ink); margin-top:0.18rem;">${d.why || ""}</div>
        </div>
        <div class="hud-cell" style="border-left:3px solid var(--oh);">
          <div class="hud-k">${lblGap}</div>
          <div style="font-size:0.84rem; color:var(--ink-2); margin-top:0.18rem;">${d.blindspot || ""}</div>
        </div>
        <div class="hud-cell" style="border-left:3px solid var(--bridge);">
          <div class="hud-k">${lblElim}</div>
          <div style="font-size:0.84rem; color:var(--ink); margin-top:0.18rem;">${d.catches}</div>
        </div>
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
      chain: ["APK (DEX)", "AOSP 17 Bionic ART", "HWUI + Skia", "oh-kit + libmc GPU Island", "OH RenderService"],
      notes: "Pure Kotlin/Java + Compose runs directly on Bionic-native AOSP 17 ART and HWUI/Skia RenderThread with zero-copy DMA-BUF surfaces and native SceneBoard focus/IME. Adaptive large-screen resize flows through OH WindowManager."
    },
    {
      id: "flutter",
      name: "Flutter Cross-Platform App",
      meta: "libflutter.so · Impeller/Skia · NDK",
      verdict: `<span class="badge android">Tier 1 · Runs Natively</span>`,
      chain: ["libflutter.so", "Bionic linker64 (native)", "Real Bionic libc", "egl-glue + libmc GPU Island", "OH RenderService"],
      notes: "Flutter's ARM64 engine (libflutter.so) loads unmodified via AOSP /system/android/bin/linker64, calls real Bionic pthreads/signals/networking directly with zero C-ABI shim, and renders onto OH's GPU surface via DMA-BUF."
    },
    {
      id: "unity",
      name: "Unity / Unreal 3D Game",
      meta: "IL2CPP · Vulkan/GLES3 · Oboe/OpenSL",
      verdict: `<span class="badge android">Tier 1 · Near-Native FPS</span>`,
      chain: ["libil2cpp.so + libunity.so", "Bionic linker64 (as-is)", "Vulkan/GLES + AAudio/OpenSL", "libmc GPU Island & OHAudio"],
      notes: "Large ARM64 game libraries load unmodified directly under Bionic linker64. Graphics commands run directly on the Mali/Mesa GPU island via DMA-BUF, while Oboe/FMOD audio routes through AAudio (oh-kit) and 4B↔8B OpenSL ES adapters."
    },
    {
      id: "webview",
      name: "Chromium / WebView-Heavy App",
      meta: "Multi-process · Native Bionic · Viz",
      verdict: `<span class="badge android">Tier 1 · Supported</span>`,
      chain: ["libmonochrome.so", "Bionic linker64 (native TLS)", "ASurfaceTransaction + OH IPC", "OH RenderService + zygote-x"],
      notes: "Running the whole process natively on AOSP Bionic eliminates Chromium's custom TLS and musl-shim headaches: DF_STATIC_TLS, RELRO, and std::__ndk1 work out of the box, while AppMgr + zygote-x host isolated renderer processes."
    },
    {
      id: "meta",
      name: "Heavy Native App (Superpack / Folly)",
      meta: "Runtime-unpacked .so · std::__ndk1 · epoll",
      verdict: `<span class="badge android">Tier 1 · Native Bionic (ADR-0014)</span>`,
      chain: ["Unpacked .so", "AOSP Bionic linker64", "Native Bionic addrinfo + std::__ndk1", "OH NetManager (oh-kit) + epoll"],
      notes: "Libraries unpacked at runtime load straight through AOSP's real Bionic linker with zero ELF rewriting, zero fork()-in-dlopen, native struct addrinfo, and isolated std::__ndk1 (OH's std::__h stays quarantined inside the GPU island)."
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
