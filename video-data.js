window.WESTLAKE_VIDEO_DATA = {
  "title": "How Westlake Works \u2014 Interactive Systems Deep Dive",
  "voice": "en-US-AndrewMultilingualNeural",
  "duration": 1399.848,
  "audioSrc": "media/narration.mp3",
  "vttSrc": "media/captions.vtt",
  "mp4ReleaseUrl": "https://github.com/a2hlab/westlake-guide/releases/download/v1.0/westlake-architecture-deep-dive.mp4",
  "chapters": [
    {
      "id": "ch01",
      "num": "01",
      "title": "Why Running Android on OpenHarmony Without a VM Even Works",
      "short": "Why It Works",
      "color": "#4f46e5",
      "scene": "approach",
      "start": 0.0,
      "end": 114.984
    },
    {
      "id": "ch02",
      "num": "02",
      "title": "What's Already Shared vs. What Must Be Bridged",
      "short": "Shared vs Bridged",
      "color": "#10b981",
      "scene": "shared",
      "start": 114.984,
      "end": 217.248
    },
    {
      "id": "ch03",
      "num": "03",
      "title": "Inside One Process: The 6-Layer Architecture Stack",
      "short": "6-Layer Stack",
      "color": "#6366f1",
      "scene": "stack",
      "start": 217.248,
      "end": 329.64,
      "checkpoint": {
        "id": "cp1",
        "question": "Checkpoint 1: Why does an Android app under Westlake NOT pay hypervisor or guest-kernel overhead?",
        "options": [
          "Westlake compiles the APK's Java and C++ source code into ArkTS at install time.",
          "Both Android and OpenHarmony execute ARM64 instructions directly on one shared Linux kernel; Westlake translates only userspace contracts.",
          "Westlake runs a micro-hypervisor inside the GPU driver."
        ],
        "correct": 1,
        "explanation": "Spot on! Unmodified ARM64 machine code and Linux syscalls (mmap, futex, epoll, DMA-BUF) hit the single OH Linux kernel directly\u2014Westlake bridges only userspace runtimes, ABIs, and system services.",
        "triggerAt": 328.74
      }
    },
    {
      "id": "ch04",
      "num": "04",
      "title": "Life of a Tap: Launch, Confinement & Ownership (ADR-0008 + ADR-0012)",
      "short": "Tap to Frame",
      "color": "#0ea5e9",
      "scene": "lifecycle",
      "start": 329.64,
      "end": 476.424
    },
    {
      "id": "ch05",
      "num": "05",
      "title": "Byte-Level Clash: Why Bionic & musl Corrupt Memory",
      "short": "Bionic vs musl",
      "color": "#ef4444",
      "scene": "abiclash",
      "start": 476.424,
      "end": 654.12,
      "checkpoint": {
        "id": "cp2",
        "question": "Checkpoint 2: Both Bionic and OH musl define sizeof(struct addrinfo) == 48 bytes. Why does passing musl's addrinfo to an Android .so still crash?",
        "options": [
          "ARM64 switches endianness between Bionic and musl.",
          "ai_canonname (+32) and ai_addr (+40) are swapped, EAI_* error codes have opposite signs, and musl allocates a single contiguous aibuf.",
          "musl does not support IPv4 DNS resolution."
        ],
        "correct": 1,
        "explanation": "Exactly right! Identical struct size hides a lethal layout trap: swapped pointer fields cause Android networking code to interpret a hostname string as a binary sockaddr, and mismatched freeaddrinfo() calls corrupt the heap.",
        "triggerAt": 653.22
      }
    },
    {
      "id": "ch06",
      "num": "06",
      "title": "Deterministic Separation: The Dual-Domain Bionic Loader (ADR-0011)",
      "short": "Dual-Domain ABI",
      "color": "#10b981",
      "scene": "dualdomain",
      "start": 654.12,
      "end": 847.68
    },
    {
      "id": "ch07",
      "num": "07",
      "title": "Zero-Copy Graphics: How Android Pixels Hit an OH Display at 120 FPS",
      "short": "Zero-Copy GPU",
      "color": "#f97316",
      "scene": "graphics",
      "start": 847.68,
      "end": 952.08,
      "checkpoint": {
        "id": "cp3",
        "question": "Checkpoint 3: How does Westlake render Android UI and 3D games onto OpenHarmony's RenderService at 60\u2013120 FPS without killing performance?",
        "options": [
          "It reads GPU pixels back to CPU RAM and streams JPEG frames over a Unix socket.",
          "Both AHardwareBuffer and OH_NativeBuffer wrap the same kernel DMA-BUF GPU memory, so Westlake translates only metadata and passes the SyncFence FD with zero pixel copies.",
          "It runs a software CPU rasterizer inside Java."
        ],
        "correct": 1,
        "explanation": "Correct! Zero bytes of pixel data are copied. The GPU renders directly into a shared DMA-BUF slot, and Westlake passes the buffer handle and explicit Linux SyncFence FD straight to OH RenderService.",
        "triggerAt": 951.18
      }
    },
    {
      "id": "ch08",
      "num": "08",
      "title": "Binder Without /dev/binder: SocketBinder, Play Services & Sessions",
      "short": "SocketBinder IPC",
      "color": "#8b5cf6",
      "scene": "ipc",
      "start": 952.08,
      "end": 1093.752
    },
    {
      "id": "ch09",
      "num": "09",
      "title": "Surviving Platform Upgrades: OH 6.1 \u2192 7.0 & Android 15 \u2192 17",
      "short": "OH7 & A17 Upgrades",
      "color": "#f59e0b",
      "scene": "upgrades",
      "start": 1093.752,
      "end": 1238.256,
      "checkpoint": {
        "id": "cp4",
        "question": "Checkpoint 4: Between upgrading Android (15 \u2192 17) and upgrading OpenHarmony (6.1 \u2192 7.0), which boundary experiences sharper breaking C++ ABI churn?",
        "options": [
          "Android Bionic breaks every struct layout on every annual release.",
          "OpenHarmony's private C++ innerkits: 28 of 48 linked OH libraries removed exported C++ symbols between OH 6.1 and 7.0, whereas Android preserves strong backward compatibility.",
          "Neither side ever changes ABI."
        ],
        "correct": 1,
        "explanation": "Right! Android guarantees strong backward compatibility via additive Bionic versions and targetSdkVersion CompatChanges, while 28 of 48 linked OH libraries removed exported C++ symbols (and 42 of 48 changed any symbol) from OH 6.1 to 7.0\u2014making bottom-face C host adapters essential.",
        "triggerAt": 1237.356
      }
    },
    {
      "id": "ch10",
      "num": "10",
      "title": "Contract Layers + Real App Journeys: Verifying at Scale (ADR-0010)",
      "short": "Verification Pyramid",
      "color": "#14b8a6",
      "scene": "verification",
      "start": 1238.256,
      "end": 1399.848
    }
  ],
  "cues": [
    {
      "chapterId": "ch01",
      "chapterIdx": 0,
      "phase": "intro",
      "start": 0.0,
      "end": 17.112,
      "text": "Welcome to the Westlake Systems Architecture Deep Dive. If you're a software engineer who has worked with Linux, processes, or shared libraries, your first reaction to hearing 'run unmodified Android apps directly on OpenHarmony' is probably skepticism."
    },
    {
      "chapterId": "ch01",
      "chapterIdx": 0,
      "phase": "vm",
      "start": 17.544,
      "end": 43.392,
      "text": "After all, Android and OpenHarmony are two different operating systems. They use different application runtimes, different C libraries, different window servers, and different IPC mechanisms. Traditionally, bridging two operating systems meant booting a full Virtual Machine\u2014a second Linux kernel, a hypervisor, virtual GPU drivers, and two gigabytes of duplicated RAM."
    },
    {
      "chapterId": "ch01",
      "chapterIdx": 0,
      "phase": "container",
      "start": 43.824,
      "end": 67.08,
      "text": "A lighter alternative is a Linux container like Waydroid. Containers share one kernel, which eliminates the hypervisor, but they still boot an entire second Android userland\u2014a second init, a second SystemServer, and a second compositor. OpenHarmony's launcher, window manager, and audio focus have no real control over those apps."
    },
    {
      "chapterId": "ch01",
      "chapterIdx": 0,
      "phase": "westlake",
      "start": 67.512,
      "end": 94.536,
      "text": "Westlake takes a third path: native runtime integration. Why is this even physically possible? Because both Android and OpenHarmony run on the exact same ARM64 CPU instruction set and the exact same Linux kernel underneath. An Android app's ARM64 instructions execute natively on the silicon, and Linux system calls go straight to the one host kernel at full hardware speed."
    },
    {
      "chapterId": "ch01",
      "chapterIdx": 0,
      "phase": "thesis",
      "start": 94.968,
      "end": 113.784,
      "text": "There is no guest kernel, no hypervisor, and no second compositor. Westlake's job is purely userspace translation: hosting Android's ART runtime and bridging the exact ABI and system-service differences cleanly onto OpenHarmony's own platform surface."
    },
    {
      "chapterId": "ch02",
      "chapterIdx": 1,
      "phase": "shared_hw",
      "start": 114.984,
      "end": 129.0,
      "text": "To understand how Westlake avoids massive overhead, draw a horizontal line right at the Linux kernel boundary. Everything below that line is already shared natively with zero translation cost."
    },
    {
      "chapterId": "ch02",
      "chapterIdx": 1,
      "phase": "syscalls",
      "start": 129.432,
      "end": 148.632,
      "text": "ARM64 machine instructions, virtual memory via mmap, file descriptors, futex locks, epoll event loops, Unix domain sockets, kernel threads, errno numbers from 1 to 133, and DMA-BUF GPU memory buffers are identical across both Android and OpenHarmony."
    },
    {
      "chapterId": "ch02",
      "chapterIdx": 1,
      "phase": "diffs",
      "start": 149.064,
      "end": 177.912,
      "text": "Everything that clashes lives strictly above the kernel, in userspace. First, Android apps ship Dalvik DEX bytecode for ART, whereas OpenHarmony apps use ArkTS. Second, Android's precompiled C and C++ shared libraries are built against Bionic libc and NDK libc++, whereas OpenHarmony's userland is built against musl libc and OH libc++."
    },
    {
      "chapterId": "ch02",
      "chapterIdx": 1,
      "phase": "services",
      "start": 178.344,
      "end": 198.912,
      "text": "Third, Android apps expect Binder IPC, SurfaceFlinger surfaces, AudioTrack or AAudio streams, and Android system services. OpenHarmony provides OH IPC, SceneSessionManager, RenderService, OHAudio, and OH system kits."
    },
    {
      "chapterId": "ch02",
      "chapterIdx": 1,
      "phase": "summary",
      "start": 199.344,
      "end": 216.048,
      "text": "When you see the architecture this way, the problem stops looking like magic and becomes a concrete, bounded systems-engineering map: keep everything the kernel shares untouched, and build exact, deterministic translators for the userspace contracts that differ."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "bottom_up",
      "start": 217.248,
      "end": 228.84,
      "text": "Let's look inside a single running Westlake application process from bottom to top. There are six clean layers stacked inside one standard OpenHarmony OS process."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l6_l5",
      "start": 229.272,
      "end": 248.688,
      "text": "At Layer 6 sits the shared Linux ARM64 kernel. Immediately above it at Layer 5 are OpenHarmony's real host services: AppMgr, BundleManager, SceneSessionManager for windows, RenderService for GPU compositing, OHAudio, and NetManager."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l4",
      "start": 249.12,
      "end": 266.184,
      "text": "Layer 4 holds Westlake's OS-level bridges: appspawn-x for spawning managed ART processes, SocketBinder for cross-process Android Binder IPC, and thin versioned host adapters that connect Android lifecycles and windows directly to OpenHarmony."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l3",
      "start": 266.616,
      "end": 284.688,
      "text": "Layer 3 is the heart of native compatibility: the Dual-Domain Bionic ABI Boundary proposed in ADR-0011. It pairs an in-process ARM64 Bionic ELF loader with a build-verified Bionic C bridge and strict two-faced NDK surface adapters."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l2_l1",
      "start": 285.12,
      "end": 311.496,
      "text": "Layer 2 is real Android 15 ART\u2014interpreter, JIT compiler, garbage collector, libcore, and Android's Java framework with HWUI and Skia\u2014compiled cleanly for OpenHarmony. Finally, Layer 1 is the completely unmodified Android APK: DEX bytecode, binary XML resources, and precompiled ARM64 native shared libraries."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "wrap",
      "start": 311.928,
      "end": 328.44,
      "text": "Notice the crucial design property: to OpenHarmony, this is just another managed application process with its own UID, access token, and main window session. To the APK, it looks and behaves like an Android 15 environment."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "tap_start",
      "start": 329.64,
      "end": 354.984,
      "text": "Let's trace what happens millisecond by millisecond when a user taps an Android app icon on an OpenHarmony home screen. Under ADR-0008 and ADR-0012, the APK is registered with OpenHarmony's BundleManager using a lightweight managed HAP stub, so OH assigns it a real kernel UID and OH AccessToken."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "spawner",
      "start": 355.416,
      "end": 380.28,
      "text": "When tapped, OpenHarmony's AppMgr routes the spawn request through its dedicated ART runtime branch to Westlake's single-authority root daemon, appspawn-x, retiring the test-board CJAppSpawn shortcut so Cangjie apps keep launching cleanly. First rule of trust: appspawn-x checks kernel-verified peer credentials via SO_PEERCRED and accepts initial launches strictly from OH foundation."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "registry",
      "start": 380.712,
      "end": 402.048,
      "text": "Next, appspawn-x reads a declarative JSON record from a root-only registry directory. There are no per-app spawner daemons, no router hops, and no generated shell scripts. That single registry holds the verified APK paths, signing certificates, declared secondary processes, and manifest permissions."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "confine",
      "start": 402.48,
      "end": 423.72,
      "text": "appspawn-x forks the child and installs every confinement layer before a single byte of app code runs: a private mount namespace hiding other apps' storage, the OH AccessToken, PR_SET_NO_NEW_PRIVS, the app's unprivileged UID and manifest-scoped groups, and a fail-closed native seccomp filter."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "ownership",
      "start": 424.152,
      "end": 449.4,
      "text": "Look at the filesystem ownership wall in ADR-0012: the APEX-like signed Westlake runtime module, declarative registry, and installed APKs are all immutable and root-owned\u2014read-only to apps. Private app data\u2014databases, preferences, and logs\u2014is owned strictly by the app UID with mode 0700, and root never executes anything inside it."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "window",
      "start": 449.832,
      "end": 475.224,
      "text": "Once unprivileged, ART starts, calls AttachApplication back to OH AppMgr, and receives a real OH window session token. Android's DecorView connects directly to OH SceneSessionManager via ISession Connect. Focus, touch, IME keyboard input, task switching, and first-frame VSync now flow natively through OpenHarmony."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "why_hard",
      "start": 476.424,
      "end": 503.64,
      "text": "Now we reach the hardest systems problem in running Android apps on OpenHarmony: ABI disparity between Android's Bionic libc and OpenHarmony's musl libc. Java code is portable bytecode\u2014ART abstracts it away. Precompiled ARM64 native libraries inside APKs are not portable; every struct offset and constant was baked into machine instructions at compile time."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "sigaction",
      "start": 504.072,
      "end": 539.04,
      "text": "Look at our first example on screen: struct sigaction. An Android shared library allocates a 32-byte Bionic struct sigaction\u2014containing an 8-byte sigset_t\u2014on its stack and calls sigaction. OH musl expects a 152-byte struct sigaction with a 128-byte sigset_t. Not only are sa_handler and sa_flags swapped, musl writes 120 bytes past the end of the Android buffer, smashing local variables and the saved ARM64 link register!"
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "addrinfo",
      "start": 539.472,
      "end": 579.216,
      "text": "Our second example is even sneakier: struct addrinfo. Both Bionic and musl happen to make struct addrinfo 48 bytes long\u2014so a naive size check passes! Yet Bionic puts ai_canonname at offset 32 and ai_addr at offset 40, while musl puts them in the exact opposite order. Worse, musl uses negative EAI error codes and allocates one contiguous block, whereas Bionic uses positive BSD codes. Click 'Simulate Naive Call' anytime on screen to watch the pointer swap happen live."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "opensles",
      "start": 579.648,
      "end": 611.184,
      "text": "A third real-world clash lives in OpenSL ES audio. On 64-bit ARM, OH's OpenSL header defines SLuint32 as an 8-byte unsigned long, while Android defines it as a 4-byte unsigned int. When an Android game passes a PCM format struct directly to OH, OH fuses the 4-byte channel count and 4-byte sample rate into one giant 64-bit garbage integer\u2014and writes 8 bytes into 4-byte output pointers!"
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "stdio_cpp",
      "start": 611.616,
      "end": 637.392,
      "text": "Finally, legacy Android libraries reference three inline 152-byte Bionic FILE structs called __sF for stdin, stdout, and stderr\u2014whereas musl uses opaque FILE pointers\u2014and Android C++ libraries mangle symbols under std::__ndk1 while OH's system libc++ exports std::__h."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "lesson",
      "start": 637.824,
      "end": 652.92,
      "text": "Every single one of these mismatches proves the same principle: you cannot casually link Android native code into a musl process and hope for the best. The ABI boundary has to be resolved deterministically at load time, not guessed after the fact."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "why_preload_fails",
      "start": 654.12,
      "end": 671.616,
      "text": "You might ask: why not just use LD_PRELOAD to intercept sigaction and getaddrinfo, check who called us via dladdr on the return address, and translate only for Android libraries? That's how early prototypes started\u2014and real app crashes proved why caller guessing breaks down."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "deadlock",
      "start": 672.048,
      "end": 698.016,
      "text": "First, dladdr acquires musl's internal dynamic-linker lock. Calling dladdr inside sigaction or pthread_sigmask violates async-signal-safety: if an ART null-check or crash signal fires while another thread is inside dlopen, the entire process permanently deadlocks. Try clicking 'Inject Signal During dlopen' on the canvas to see the collision."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "undecidable",
      "start": 698.448,
      "end": 730.896,
      "text": "Second, return-address path matching is fundamentally undecidable. Tail calls erase the caller's frame, function pointers passed through helper libraries lose their ABI identity, and libraries loaded from file descriptors like /proc/self/fd/N don't match directory rules. And in musl, libc.so is literally the dynamic linker binary itself, so OH's loader can preempt inherited shims even inside child namespaces."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "dual_arch",
      "start": 731.328,
      "end": 762.288,
      "text": "ADR-0011 proposes the dual-domain loader pattern, spike-gated against staging-time import renaming: OpenHarmony's ld-musl never loads or relocates Android shared libraries. Instead, OH libraries and ART stay in the OH musl domain with zero LD_PRELOAD overhead, while every Android .so is mapped and relocated exclusively by Westlake's in-process ARM64 Bionic ELF loader, libwl_bionic_loader."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "native_elf",
      "start": 762.72,
      "end": 789.384,
      "text": "Because Westlake owns the Bionic loader, Android ELF features work natively on the first try: direct page-aligned mmap straight out of immutable APKs under OH SELinux labels, DT_ANDROID_RELR, packed APS2 relocations, in-process IFUNCs with zero fork() inside multi-threaded ART, null INIT_ARRAY skipping, and scrambled section-header immunity."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "invariants",
      "start": 789.816,
      "end": 828.384,
      "text": "All shared-process resources stay coherent across domains: pthread_create delegates to OH musl for one unified kernel TID; dynamic TLS uses a TLSDESC DTV while DF_STATIC_TLS carves from a corpus-measured initial-exec arena; mutexes and condvars port AOSP 15's own futex Bionic code; stdio runs AOSP OpenBSD stdio over shared Linux FDs; shared globals like environ stay single-instance; errno aliases musl's __errno_location; and signals convert on the stack through ART's thread-local sigchain."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "gates",
      "start": 828.816,
      "end": 846.48,
      "text": "Best of all, parity is checked at build time and verified by upstream tests: automated CI gates parse every Android NDK map file, compile a dual-header struct and sysconf constant parity matrix against OH musl, and run a curated AOSP bionic-unit-tests subset inside the Android domain."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "gpu_myth",
      "start": 847.68,
      "end": 863.232,
      "text": "Another common engineering question is graphics performance: if Android expects SurfaceFlinger and OpenHarmony uses RenderService, aren't you copying megabytes of pixels every single frame? The answer is zero pixel copies."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "dmabuf",
      "start": 863.664,
      "end": 878.736,
      "text": "Under the hood on ARM64 Linux, an Android AHardwareBuffer and an OpenHarmony OH_NativeBuffer are both lightweight descriptors pointing to the exact same physical GPU memory backed by a kernel DMA-BUF handle."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "swapchain",
      "start": 879.168,
      "end": 899.64,
      "text": "Watch the three-slot swapchain ring spinning on screen. While OpenHarmony's RenderService scans out Slot 1 to the physical display, Android's HWUI RenderThread\u2014or a Unity Vulkan game, or Chromium's Viz compositor\u2014draws the next frame directly into Slot 3 in GPU VRAM."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "fence",
      "start": 900.072,
      "end": 922.92,
      "text": "When the GPU commands are submitted, Android hands over a Linux SyncFence file descriptor. Westlake's two-faced ANativeWindow adapter translates the format enums and hands that exact buffer and fence straight to OHNativeWindow. RenderService waits on the GPU fence in hardware and composites the frame cleanly at VSync."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "twofaced",
      "start": 923.352,
      "end": 950.88,
      "text": "Notice the engineering discipline here too: the top face of libnativewindow, libEGL, libGLESv3, and libvulkan speaks pure Android 15 NDK semantics\u2014including strict sync-fence FD ownership and bounded buffer slot tracking\u2014while the bottom face talks cleanly to OpenHarmony's graphics stack. Feel free to switch between HWUI, Vulkan, and WebView right on screen!"
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "no_binder",
      "start": 952.08,
      "end": 971.28,
      "text": "Android apps rely heavily on Binder IPC\u2014not just for system services, but for multi-process apps, ContentProviders, PendingIntents, and talking to Google Play Services. Yet OpenHarmony does not expose Android's /dev/binder kernel driver to apps."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "socketbinder",
      "start": 971.712,
      "end": 1000.512,
      "text": "Westlake solves this with SocketBinder: an implementation of Android's IBinder and Parcel wire protocol running over standard Linux AF_UNIX domain sockets. When an app sends a Binder transaction with a large SQLite CursorWindow or shared buffer, SocketBinder creates a memfd sealed with F_SEAL_SHRINK and passes its file descriptor directly through the kernel using sendmsg and SCM_RIGHTS."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "identity",
      "start": 1000.944,
      "end": 1027.32,
      "text": "Why is sealing and kernel credential checking so critical? Sealing with F_SEAL_SHRINK prevents a peer from truncating shared memory mid-read and triggering SIGBUS. And checking SO_PEERCRED\u2014paired with appspawn-x's root-owned registry\u2014guarantees that Binder.getCallingUid() reflects the true kernel-authenticated app identity, never a self-reported claim."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "play_multi",
      "start": 1027.752,
      "end": 1060.032,
      "text": "This same SocketBinder transport powers three major capabilities: ADR-0001's shared Google Play Services process serving isolated client apps, ADR-0002 and ADR-0008's declared secondary and isolated processes tracked as AppMgr siblings so restart helpers survive primary UI death and exit cleanly together on force-stop, and ADR-0006's unprivileged Play Store PackageInstaller sessions."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "install_flow",
      "start": 1060.464,
      "end": 1092.552,
      "text": "During a Play Store install, the unprivileged Store streams APK splits into a session, closes all write descriptors before verification, and hands read-only FDs to root westlake_installd. installd verifies APK v2 and v3 signing lineage, writes immutable versioned APKs atomically, registers the OH bundle stub, and commits the registry\u2014making the newly installed app launchable on the very first tap."
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "upgrade_q",
      "start": 1093.752,
      "end": 1110.12,
      "text": "Every senior engineer eventually asks the long-term maintenance question: what happens when OpenHarmony upgrades from 6.1 to 7.0, or when Android moves from Android 15 to Android 17? Won't every OS upgrade break everything?"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "oh_churn",
      "start": 1110.552,
      "end": 1138.8,
      "text": "Let's look at real measured data. Comparing OpenHarmony 6.1 against OpenHarmony 7.0, 28 of the 48 OH host firmware libraries Westlake links removed exported C++ symbols, and 42 of 48 changed their exported symbol set, alongside SceneBoard window and foreground timeout shifts. That means OpenHarmony firmware churn is actually a sharper ongoing ABI shock than Android upgrades!"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "bottom_face",
      "start": 1139.232,
      "end": 1165.512,
      "text": "Westlake's architectural answer is dual-boundary isolation. On the bottom face, OH private C++ innerkits are quarantined behind thin, version-tagged C host adapters\u2014an oh61 profile and an oh70 profile\u2014checked automatically against firmware ABI JSON manifests in CI. Host churn stops at that adapter wall and never touches Android apps."
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "android_compat",
      "start": 1165.944,
      "end": 1192.896,
      "text": "On the top face, Android gives us strong backward compatibility. Most breaking changes in Android 16 and Android 17\u2014such as removing the opt-out for large-screen resizability, stricter memory limits, and the new ACCESS_LOCAL_NETWORK permission\u2014are gated on an app's targetSdkVersion via CompatChanges. Existing API 35 APKs keep running untouched!"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "a17_delta",
      "start": 1193.328,
      "end": 1237.056,
      "text": "And what actually changes inside Westlake when upgrading to Android 17? Bionic only adds a small set of additive symbols in LIBC_36 and LIBC_37 plus 16-kilobyte page-size support\u2014caught automatically by ADR-0011's build gates. And because Android's hard compatibility gate is minSdkVersion rather than targetSdkVersion, ADR-0013 triggers the API 36 and 37 rebase on measured corpus minSdk telemetry: rebasing upstream ART and frameworks, wiring adaptive large-screen resizing, and keeping Vulkan plus GLES solid across GPU stacks."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "million_myth",
      "start": 1238.256,
      "end": 1251.504,
      "text": "We close with a question that makes or breaks real shipping platforms: there are millions of Android APKs in the wild. How can you confidently ship Westlake on OpenHarmony 7.0 without manually testing millions of apps?"
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "contract",
      "start": 1251.936,
      "end": 1278.312,
      "text": "The secret is the same one Google uses to ship every new version of Android, and Valve uses to ship Proton: you verify the finite platform contract, not the infinite product of all apps. Millions of APKs all rest on roughly 1,300 Bionic symbols, 15 NDK libraries, ART, Android CTS semantics, and about 15 dominant app engines."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "l1_l2",
      "start": 1278.744,
      "end": 1317.168,
      "text": "ADR-0010 unifies contract verification with real app journeys in a four-layer pyramid built on westlake-harness. Layer 1 runs build-time NDK export and sysconf parity gates, OH symbol and behavioral host wire probes, and our extended static APK scanner across the corpus. Layer 2 runs upstream suites on hardware ordered by cost per finding: Khronos dEQP and libcore first, then a curated shared-library AOSP bionic-unit-tests subset, automated ADR-0012 security negative tests, and selective CTS modules."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "l3_l4",
      "start": 1317.6,
      "end": 1343.136,
      "text": "Layer 3 runs fast per-build checks on a reference set derived from populated HK1000 failure clusters\u2014covering UI engines, Google sign-in, outside payment kits, PairIP, packers, and custom loaders. And Layer 4 keeps matrix-ordered HK1000 function journeys compared against a stock Android 15 phone as the primary product compatibility metric."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "ratchet",
      "start": 1343.568,
      "end": 1366.272,
      "text": "The glue holding the pyramid together is the mandatory Bug-to-Contract Ratchet. Whenever a real app exposes a failure in Layer 3 or 4, you never ship a one-off app hack\u2014you convert that root cause into a permanent Layer 1 static rule or Layer 2 conformance test, closing that entire bug class across every future APK."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "closing",
      "start": 1366.704,
      "end": 1405.32,
      "text": "Combine staged dual-domain Bionic loading from ADR-0011 with single-authority launcher confinement from ADR-0012. Pair them with versioned OH 7.0 host adapters, ADR-0013's data-driven Android 17 strategy, and ADR-0010's contract-plus-journey verification. Together, running unmodified 64-bit Android apps natively on OpenHarmony becomes a principled, maintainable systems architecture. Thanks for watching, and feel free to jump back to any chapter or experiment inside the interactive labs!"
    }
  ]
};
