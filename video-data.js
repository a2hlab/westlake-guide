window.WESTLAKE_VIDEO_DATA = {
  "title": "How Westlake Works \u2014 Interactive Systems Deep Dive",
  "voice": "en-US-AndrewMultilingualNeural",
  "duration": 1435.512,
  "audioSrc": "media/narration.mp3",
  "vttSrc": "media/captions.vtt",
  "mp4ReleaseUrl": "https://github.com/a2hlab/westlake-guide/releases/download/v1.1/westlake-architecture-deep-dive.mp4",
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
      "end": 346.56,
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
        "triggerAt": 345.66
      }
    },
    {
      "id": "ch04",
      "num": "04",
      "title": "Life of a Tap: BMS APP_ANDROID & zygote-x (ADR-0012 / 0014)",
      "short": "Tap to Frame",
      "color": "#0ea5e9",
      "scene": "lifecycle",
      "start": 346.56,
      "end": 495.264
    },
    {
      "id": "ch05",
      "num": "05",
      "title": "Byte-Level Clash: Why Bionic & musl Corrupt Memory",
      "short": "Bionic vs musl",
      "color": "#ef4444",
      "scene": "abiclash",
      "start": 495.264,
      "end": 672.96,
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
        "triggerAt": 672.06
      }
    },
    {
      "id": "ch06",
      "num": "06",
      "title": "Inverting the ABI: Bionic-Native, oh-kit & libmc (ADR-0014)",
      "short": "OH Bionic-Native",
      "color": "#10b981",
      "scene": "dualdomain",
      "start": 672.96,
      "end": 888.216
    },
    {
      "id": "ch07",
      "num": "07",
      "title": "Zero-Copy Graphics: How Android Pixels Hit an OH Display at 120 FPS",
      "short": "Zero-Copy GPU",
      "color": "#f97316",
      "scene": "graphics",
      "start": 888.216,
      "end": 992.616,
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
        "triggerAt": 991.716
      }
    },
    {
      "id": "ch08",
      "num": "08",
      "title": "Binder Without /dev/binder: OH IPC, SocketBinder & Play",
      "short": "OH IPC & Play",
      "color": "#8b5cf6",
      "scene": "ipc",
      "start": 992.616,
      "end": 1135.752
    },
    {
      "id": "ch09",
      "num": "09",
      "title": "Surviving Platform Upgrades: OH 6.1 \u2192 7.0 & Android 15 \u2192 17",
      "short": "OH7 & A17 Upgrades",
      "color": "#f59e0b",
      "scene": "upgrades",
      "start": 1135.752,
      "end": 1271.088,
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
        "triggerAt": 1270.188
      }
    },
    {
      "id": "ch10",
      "num": "10",
      "title": "Contract Layers + Real App Journeys: Verifying at Scale (ADR-0010)",
      "short": "Verification Pyramid",
      "color": "#14b8a6",
      "scene": "verification",
      "start": 1271.088,
      "end": 1435.512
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
      "end": 271.32,
      "text": "Layer 4 holds the converged OS-level bridges from ADR-0014: BMS APP_ANDROID package registration, a resident Bionic zygote-x daemon spawned by OH AppMgr, app-bridge connecting Android lifecycles and SceneBoard windows, and cross-app Binder converging from SocketBinder onto OH IPC."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l3",
      "start": 271.752,
      "end": 298.968,
      "text": "Layer 3 is the breakthrough that makes native compatibility sustainable: instead of shimming millions of Android apps onto musl, ADR-0014 inverts the boundary. Thirty-five OpenHarmony client subsystems are rebuilt for Bionic as oh-kit, while proprietary musl GPU vendor drivers sit inside a narrow, isolated musl GPU island bridged by a 349-symbol shim called libmc."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "l2_l1",
      "start": 299.4,
      "end": 325.968,
      "text": "Layer 2 is real AOSP 17 ART\u2014requiring only three tiny patches\u2014running natively on real AOSP Bionic libc and linker64 alongside Android's Java framework, HWUI, Skia, and WebView. Finally, Layer 1 is the completely unmodified Android APK: DEX bytecode, resources, and ARM64 native libraries loaded as-is with zero rewriting."
    },
    {
      "chapterId": "ch03",
      "chapterIdx": 2,
      "phase": "wrap",
      "start": 326.4,
      "end": 345.36,
      "text": "Notice the crucial design property: to OpenHarmony, this is a first-class APP_ANDROID process with its own kernel UID, OH AccessToken, normal_hap SELinux domain, and SceneBoard window session. To the APK, it is a genuine Bionic-native Android environment."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "tap_start",
      "start": 346.56,
      "end": 373.368,
      "text": "Let's trace what happens millisecond by millisecond when a user taps an Android app icon on an OpenHarmony home screen. Under the converged ADR-0014 architecture, patched OH BundleManager installs the unmodified APK natively as BundleType APP_ANDROID\u2014with zero host-HAP cloning and zero native library rewriting\u2014giving it a real kernel UID and OH AccessToken."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "spawner",
      "start": 373.8,
      "end": 392.472,
      "text": "When tapped, OpenHarmony's AppMgr hits its native APP_ANDROID branch and sends an appspawn request via AndroidSpawnClient to a resident, on-demand Bionic zygote-x daemon managed by OH init under AT_SECURE, retiring both per-app spawners and Cangjie test shortcuts."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "registry",
      "start": 392.904,
      "end": 413.448,
      "text": "There are zero per-app root daemons and zero generated shell scripts. zygote-x already holds the preloaded AOSP 17 fourteen-segment boot image and boot classpath in copy-on-write page cache, while OH BMS supplies the verified unmodified base.apk path, kernel UID, and OH AccessToken."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "confine",
      "start": 413.88,
      "end": 435.672,
      "text": "zygote-x forks the child with copy-on-write memory and applies every OH confinement step before a single byte of app code executes: SetSelfTokenID through Bionic oh-kit appsec, DAC drop via setresgid and setresuid to the package UID, SELinux transition into normal_hap via HapDomainSetcontext, and seccomp confinement."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "ownership",
      "start": 436.104,
      "end": 465.744,
      "text": "Look at the filesystem ownership wall across ADR-0012 and ADR-0014: the read-only Bionic runtime under /system/android, OH BMS package metadata, and unmodified installed APKs are all immutable and system-owned. Private app data\u2014databases, preferences, and caches\u2014belongs strictly to the app UID with mode 0700, and root never executes anything inside it."
    },
    {
      "chapterId": "ch04",
      "chapterIdx": 3,
      "phase": "window",
      "start": 466.176,
      "end": 494.064,
      "text": "Once unprivileged inside normal_hap, AOSP 17 ART calls AttachApplication back to OH AppMgr through Bionic oh-kit, receives a real SceneBoard window session token, and loads unmodified APK shared libraries straight through /system/android/bin/linker64. Focus, touch, MMI input, IMF keyboards, and first-frame VSync now flow natively through OpenHarmony."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "why_hard",
      "start": 495.264,
      "end": 522.48,
      "text": "Now we reach the hardest systems problem in running Android apps on OpenHarmony: ABI disparity between Android's Bionic libc and OpenHarmony's musl libc. Java code is portable bytecode\u2014ART abstracts it away. Precompiled ARM64 native libraries inside APKs are not portable; every struct offset and constant was baked into machine instructions at compile time."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "sigaction",
      "start": 522.912,
      "end": 557.88,
      "text": "Look at our first example on screen: struct sigaction. An Android shared library allocates a 32-byte Bionic struct sigaction\u2014containing an 8-byte sigset_t\u2014on its stack and calls sigaction. OH musl expects a 152-byte struct sigaction with a 128-byte sigset_t. Not only are sa_handler and sa_flags swapped, musl writes 120 bytes past the end of the Android buffer, smashing local variables and the saved ARM64 link register!"
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "addrinfo",
      "start": 558.312,
      "end": 598.056,
      "text": "Our second example is even sneakier: struct addrinfo. Both Bionic and musl happen to make struct addrinfo 48 bytes long\u2014so a naive size check passes! Yet Bionic puts ai_canonname at offset 32 and ai_addr at offset 40, while musl puts them in the exact opposite order. Worse, musl uses negative EAI error codes and allocates one contiguous block, whereas Bionic uses positive BSD codes. Click 'Simulate Naive Call' anytime on screen to watch the pointer swap happen live."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "opensles",
      "start": 598.488,
      "end": 630.024,
      "text": "A third real-world clash lives in OpenSL ES audio. On 64-bit ARM, OH's OpenSL header defines SLuint32 as an 8-byte unsigned long, while Android defines it as a 4-byte unsigned int. When an Android game passes a PCM format struct directly to OH, OH fuses the 4-byte channel count and 4-byte sample rate into one giant 64-bit garbage integer\u2014and writes 8 bytes into 4-byte output pointers!"
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "stdio_cpp",
      "start": 630.456,
      "end": 656.232,
      "text": "Finally, legacy Android libraries reference three inline 152-byte Bionic FILE structs called __sF for stdin, stdout, and stderr\u2014whereas musl uses opaque FILE pointers\u2014and Android C++ libraries mangle symbols under std::__ndk1 while OH's system libc++ exports std::__h."
    },
    {
      "chapterId": "ch05",
      "chapterIdx": 4,
      "phase": "lesson",
      "start": 656.664,
      "end": 671.76,
      "text": "Every single one of these mismatches proves the same principle: you cannot casually link Android native code into a musl process and hope for the best. The ABI boundary has to be resolved deterministically at load time, not guessed after the fact."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "why_preload_fails",
      "start": 672.96,
      "end": 690.456,
      "text": "You might ask: why not just use LD_PRELOAD to intercept sigaction and getaddrinfo, check who called us via dladdr on the return address, and translate only for Android libraries? That's how early prototypes started\u2014and real app crashes proved why caller guessing breaks down."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "deadlock",
      "start": 690.888,
      "end": 716.856,
      "text": "First, dladdr acquires musl's internal dynamic-linker lock. Calling dladdr inside sigaction or pthread_sigmask violates async-signal-safety: if an ART null-check or crash signal fires while another thread is inside dlopen, the entire process permanently deadlocks. Try clicking 'Inject Signal During dlopen' on the canvas to see the collision."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "undecidable",
      "start": 717.288,
      "end": 749.736,
      "text": "Second, return-address path matching is fundamentally undecidable. Tail calls erase the caller's frame, function pointers passed through helper libraries lose their ABI identity, and libraries loaded from file descriptors like /proc/self/fd/N don't match directory rules. And in musl, libc.so is literally the dynamic linker binary itself, so OH's loader can preempt inherited shims even inside child namespaces."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "dual_arch",
      "start": 750.168,
      "end": 775.92,
      "text": "Even building a custom dual-domain Bionic loader inside a musl host still forces us to maintain a musl-ported ART fork and chase an infinite third-party Android APK ecosystem. So ADR-0014 takes the cleaner, inverted path: run the entire Android app process natively on real AOSP Bionic via /system/android/bin/linker64!"
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "native_elf",
      "start": 776.352,
      "end": 809.664,
      "text": "Because Android's own Bionic linker and real AOSP 17 ART run natively in the process, every tough ELF and ABI feature works out of the box with zero APK rewriting: DT_ANDROID_RELR, packed APS2 relocations, in-process IFUNCs, native DF_STATIC_TLS, OpenBSD stdio with __sF, std::__ndk1, WebView, and exact tpidr_el0 thread pointers."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "invariants",
      "start": 810.096,
      "end": 853.176,
      "text": "How does a Bionic-native process still talk to OpenHarmony? Across two clean, finite boundaries. First, oh-kit rebuilds 35 OpenHarmony client subsystems\u2014samgr, ipc, wms, rs, mmi, imf, audio, bms, and ability\u2014with the Bionic toolchain so they speak OH's kernel IPC, sockets, and DMA-BUF FDs directly. Second, proprietary musl GPU blobs\u2014like Mali's 27 vendor libraries on D600 or Mesa on OnePlus\u2014sit in an isolated linker namespace bridged by a narrow 349-symbol musl-to-Bionic shim called libmc."
    },
    {
      "chapterId": "ch06",
      "chapterIdx": 5,
      "phase": "gates",
      "start": 853.608,
      "end": 887.016,
      "text": "Let's be honest about the trade-off: oh-kit currently vendors roughly twelve thousand C and C++ files with 98 patches from OH 7.0, so refreshing oh-kit and one GPU island per SoC is a real recurring OH-upgrade cost. Yet maintaining one bounded OS release per year is vastly more sustainable than shimming millions of uncontrolled Android APKs\u2014and ADR-0014 Stage S1 benchmarks that exact cost on hardware alongside our NDK and bionic-unit-tests gates."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "gpu_myth",
      "start": 888.216,
      "end": 903.768,
      "text": "Another common engineering question is graphics performance: if Android expects SurfaceFlinger and OpenHarmony uses RenderService, aren't you copying megabytes of pixels every single frame? The answer is zero pixel copies."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "dmabuf",
      "start": 904.2,
      "end": 919.272,
      "text": "Under the hood on ARM64 Linux, an Android AHardwareBuffer and an OpenHarmony OH_NativeBuffer are both lightweight descriptors pointing to the exact same physical GPU memory backed by a kernel DMA-BUF handle."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "swapchain",
      "start": 919.704,
      "end": 940.176,
      "text": "Watch the three-slot swapchain ring spinning on screen. While OpenHarmony's RenderService scans out Slot 1 to the physical display, Android's HWUI RenderThread\u2014or a Unity Vulkan game, or Chromium's Viz compositor\u2014draws the next frame directly into Slot 3 in GPU VRAM."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "fence",
      "start": 940.608,
      "end": 963.456,
      "text": "When the GPU commands are submitted, Android hands over a Linux SyncFence file descriptor. Westlake's two-faced ANativeWindow adapter translates the format enums and hands that exact buffer and fence straight to OHNativeWindow. RenderService waits on the GPU fence in hardware and composites the frame cleanly at VSync."
    },
    {
      "chapterId": "ch07",
      "chapterIdx": 6,
      "phase": "twofaced",
      "start": 963.888,
      "end": 991.416,
      "text": "Notice the engineering discipline here too: the top face of libnativewindow, libEGL, libGLESv3, and libvulkan speaks pure Android 15 NDK semantics\u2014including strict sync-fence FD ownership and bounded buffer slot tracking\u2014while the bottom face talks cleanly to OpenHarmony's graphics stack. Feel free to switch between HWUI, Vulkan, and WebView right on screen!"
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "no_binder",
      "start": 992.616,
      "end": 1011.816,
      "text": "Android apps rely heavily on Binder IPC\u2014not just for system services, but for multi-process apps, ContentProviders, PendingIntents, and talking to Google Play Services. Yet OpenHarmony does not expose Android's /dev/binder kernel driver to apps."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "socketbinder",
      "start": 1012.248,
      "end": 1044.528,
      "text": "Westlake first validated complete cross-app Binder semantics with SocketBinder over Linux AF_UNIX sockets\u2014handling oneway ordering, callback threads, F_SEAL_SHRINK sealed memfds via SCM_RIGHTS, and 2,000-call stress tests. Under ADR-0014, libbinder's transport layer swaps directly onto OH IPC via liboh_binder_transport inside Bionic oh-kit, keeping Parcel, BpBinder, and Java untouched."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "identity",
      "start": 1044.96,
      "end": 1070.688,
      "text": "Why is kernel-backed transport identity so critical? Sealing shared memory with F_SEAL_SHRINK prevents a peer from truncating a buffer mid-read and triggering SIGBUS. And reading caller identity directly from OH IPC via IPCSkeleton GetCallingUid guarantees that Binder.getCallingUid() always reflects the kernel-enforced package UID, never a self-reported claim."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "play_multi",
      "start": 1071.12,
      "end": 1103.496,
      "text": "Over this single OS security floor, ADR-0001, ADR-0002, and ADR-0014 support both multi-process OH AppMgr siblings and two hardware-matched Google Play tracks: Route A runs GrapheneOS-style Sandboxed Official Play\u2014verified out of the box with uncertified_status 1 and zero manual GSF registration on OnePlus 6, Nord N30, and 8T flashed with OH\u2014while Route B runs shared-process Apache 2.0 microG for uncertified native OH boards like D600."
    },
    {
      "chapterId": "ch08",
      "chapterIdx": 7,
      "phase": "install_flow",
      "start": 1103.928,
      "end": 1134.552,
      "text": "During a Play Store or Aurora install, the unprivileged store streams APK splits into a PackageInstaller session, closes write FDs before confirmation, and hands read-only FDs to patched OH BMS and libapk_installer. BMS verifies real APK v2 and v3 signing certificates, stores base.apk byte-for-byte unmodified with zero host-HAP cloning, and registers BundleType APP_ANDROID on the Home screen immediately."
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "upgrade_q",
      "start": 1135.752,
      "end": 1152.12,
      "text": "Every senior engineer eventually asks the long-term maintenance question: what happens when OpenHarmony upgrades from 6.1 to 7.0, or when Android moves from Android 15 to Android 17? Won't every OS upgrade break everything?"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "oh_churn",
      "start": 1152.552,
      "end": 1180.8,
      "text": "Let's look at real measured data. Comparing OpenHarmony 6.1 against OpenHarmony 7.0, 28 of the 48 OH host firmware libraries Westlake links removed exported C++ symbols, and 42 of 48 changed their exported symbol set, alongside SceneBoard window and foreground timeout shifts. That means OpenHarmony firmware churn is actually a sharper ongoing ABI shock than Android upgrades!"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "bottom_face",
      "start": 1181.232,
      "end": 1205.928,
      "text": "The converged ADR-0014 answer is clean dual-boundary isolation. On the bottom face, OH private C++ innerkits are absorbed inside Bionic oh-kit, the bounded libmc GPU island, and 38 mirrored OH patches\u2014verified in CI against firmware ABI manifests and behavioral wire probes so host churn never leaks up into Android apps."
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "android_compat",
      "start": 1206.36,
      "end": 1233.312,
      "text": "On the top face, Android gives us strong backward compatibility. Most breaking changes in Android 16 and Android 17\u2014such as removing the opt-out for large-screen resizability, stricter memory limits, and the new ACCESS_LOCAL_NETWORK permission\u2014are gated on an app's targetSdkVersion via CompatChanges. Existing API 35 APKs keep running untouched!"
    },
    {
      "chapterId": "ch09",
      "chapterIdx": 8,
      "phase": "a17_delta",
      "start": 1233.744,
      "end": 1269.888,
      "text": "And what actually happens on the Android 17 upgrade under ADR-0014? Convergence brings AOSP 17 r1 built with Soong and Bionic ART\u2014with only three small ART patches\u2014forward right away, natively supplying LIBC_36, LIBC_37, and Safer Native DCL read-only libraries. Meanwhile, advertising SDK_INT 37 stays gated on API 37 Google flows and D600 large-screen resizability checks so existing apps never regress."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "million_myth",
      "start": 1271.088,
      "end": 1284.336,
      "text": "We close with a question that makes or breaks real shipping platforms: there are millions of Android APKs in the wild. How can you confidently ship Westlake on OpenHarmony 7.0 without manually testing millions of apps?"
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "contract",
      "start": 1284.768,
      "end": 1311.144,
      "text": "The secret is the same one Google uses to ship every new version of Android, and Valve uses to ship Proton: you verify the finite platform contract, not the infinite product of all apps. Millions of APKs all rest on roughly 1,300 Bionic symbols, 15 NDK libraries, ART, Android CTS semantics, and about 15 dominant app engines."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "l1_l2",
      "start": 1311.576,
      "end": 1350.0,
      "text": "ADR-0010 unifies contract verification with real app journeys in a four-layer pyramid built on westlake-harness. Layer 1 runs build-time NDK export and sysconf parity gates, OH symbol and behavioral host wire probes, and our extended static APK scanner across the corpus. Layer 2 runs upstream suites on hardware ordered by cost per finding: Khronos dEQP and libcore first, then a curated shared-library AOSP bionic-unit-tests subset, automated ADR-0012 security negative tests, and selective CTS modules."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "l3_l4",
      "start": 1350.432,
      "end": 1375.968,
      "text": "Layer 3 runs fast per-build checks on a reference set derived from populated HK1000 failure clusters\u2014covering UI engines, Google sign-in, outside payment kits, PairIP, packers, and custom loaders. And Layer 4 keeps matrix-ordered HK1000 function journeys compared against a stock Android 15 phone as the primary product compatibility metric."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "ratchet",
      "start": 1376.4,
      "end": 1399.104,
      "text": "The glue holding the pyramid together is the mandatory Bug-to-Contract Ratchet. Whenever a real app exposes a failure in Layer 3 or 4, you never ship a one-off app hack\u2014you convert that root cause into a permanent Layer 1 static rule or Layer 2 conformance test, closing that entire bug class across every future APK."
    },
    {
      "chapterId": "ch10",
      "chapterIdx": 9,
      "phase": "closing",
      "start": 1399.536,
      "end": 1440.984,
      "text": "Combine a Bionic-native AOSP 17 app process, Bionic oh-kit clients, and a narrow libmc GPU island with native BMS APP_ANDROID installation and resident zygote-x confinement from ADR-0014. Pair them with OH IPC Binder, both hardware-matched Play routes, and ADR-0010's contract-plus-journey verification. Together, running unmodified 64-bit Android apps natively on OpenHarmony becomes a principled, maintainable systems architecture. Thanks for watching, and feel free to jump back to any chapter or experiment inside the interactive labs!"
    }
  ]
};
