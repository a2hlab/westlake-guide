/* ==========================================================================
   Westlake Guide — Complete Bilingual i18n Engine (EN / 中文)
   Zero dependencies. Auto-caches English DOM text on first load so EN <-> ZH
   switching is 100% lossless, instant, and persisted in localStorage.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "wl-guide-lang";
  const listeners = [];
  const enTextCache = new Map();
  const enHtmlCache = new Map();
  const enPhCache = new Map();

  function detectInitialLang() {
    try {
      const qs = new URLSearchParams(window.location.search).get("lang");
      if (qs === "zh" || qs === "en") return qs;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "zh" || saved === "en") return saved;
      const nav = (navigator.language || "").toLowerCase();
      if (nav.startsWith("zh")) return "zh";
    } catch (_) {}
    return "en";
  }

  let currentLang = detectInitialLang();

  /* ------------------------------------------------------------------------
     Static HTML Translations (index.html + video.html)
     ------------------------------------------------------------------------ */
  const ZH_TEXT = {
    // Shared brand / nav / header
    "brand.title": "Westlake 架构原理解析",
    "nav.c1": "1. 核心原理",
    "nav.c2": "2. 六层架构",
    "nav.c3": "3. 启动与权限",
    "nav.c4": "4. Bionic vs musl",
    "nav.c5": "5. 零拷贝图形",
    "nav.c6": "6. SocketBinder 与 GMS",
    "nav.c7": "7. OH7 与 A17 升级",
    "nav.c8": "8. 兼容验证",
    "nav.c9": "9. 应用模拟器",
    "nav.videoBtn": "▶ 23 分钟交互视频",
    "theme.dark": "深色",
    "theme.light": "浅色",

    // Hero
    "hero.eyebrow": "交互式系统架构工程指南",
    "hero.ctaVideo": "▶ 观看 23 分钟交互式动画精讲视频",
    "hero.ctaExplore": "浏览交互式图文实验 ↓",
    "legend.android": "Android / Bionic 域",
    "legend.bridge": "Westlake 翻译与桥接层",
    "legend.oh": "OpenHarmony / musl 域",
    "legend.kernel": "共享 Linux ARM64 内核",
    "legend.danger": "ABI 冲突 / 内存隐患",

    // Chapter 1
    "ch1.num": "第 01 章 · 第一性原理",
    "ch1.title": "等等——不靠虚拟机，这到底是怎么跑起来的？",
    "ch1.cardTitle": "交互对比 · 在 OpenHarmony 上运行 Android 应用的三种路线",
    "ch1.tabVm": "A. 虚拟机 (VM)",
    "ch1.tabContainer": "B. 容器方案 (Waydroid)",
    "ch1.tabWestlake": "C. Westlake（原生集成）",
    "ch1.sharedBadge": "原生共享（零翻译开销）",
    "ch1.sharedTitle": "Android 与 OpenHarmony 底层本就完全一致的部分",
    "ch1.bridgedBadge": "由 Westlake 桥接",
    "ch1.bridgedTitle": "用户态真正存在差异的部分",

    // Chapter 2
    "ch2.num": "第 02 章 · 系统全景图",
    "ch2.title": "深入单个 Westlake 应用进程：六层架构栈",
    "ch2.intro": "点击下方任意层级，查看该层运行的核心组件、所讲的 ABI 契约以及上下层数据如何交互。可以看到，Android 应用在 Westlake 中就是由 OpenHarmony 内核与系统服务直接托管的原生 OS 进程。",
    "ch2.cardTitle": "交互式架构栈浏览器 · 点击任意一层查看详情",
    "ch2.cardBadge": "1 个 OH 进程 · 2 个严格隔离的 ELF 域",

    // Chapter 3
    "ch3.num": "第 03 章 · 进程生命周期与隔离 (ADR-0008 + ADR-0012)",
    "ch3.title": "一次点击的生命历程：从桌面图标到第一帧 Android 画面",
    "ch3.intro": "当你在 OpenHarmony 桌面点击 Android 应用图标时，OH 的 AppMgr 将 APK 视作合法注册的 OH Bundle——为其分配独立内核 UID、OH AccessToken 与主窗口会话，同时通过专用 ART 分支将进程孵化交给单权威守护进程 appspawn-x。点击逐步演练全部 7 个阶段。",
    "ch3.cardTitle": "启动流程动画 · 7 阶段状态机模拟器",
    "ch3.prev": "← 上一步",
    "ch3.play": "▶ 播放动画",
    "ch3.pause": "⏸ 暂停",
    "ch3.next": "下一步 →",
    "ch3.ownTitle": "权限分离的所有权模型（ADR-0012 目标蓝图）",
    "ch3.ownBadge": "Root 绝不执行应用可写目录中的文件",
    "ch3.thAsset": "资产",
    "ch3.thOwner": "属主与权限模式",
    "ch3.thWriter": "写入权限方",
    "ch3.thWhy": "安全与工程意义",

    // Chapter 4
    "ch4.num": "第 04 章 · 核心系统难题 (ADR-0011)",
    "ch4.title": "Bionic vs. musl：为什么原生代码会崩溃——以及双域加载如何消除调用方猜测",
    "ch4.labATitle": "实验 4A · 字节级 ABI 冲突可视化器",
    "ch4.simNaive": "💥 模拟直接调用（崩溃）",
    "ch4.simBridge": "✓ 启用 Bionic 桥接层",
    "ch4.labBPreload": "朴素方案：共享 ld-musl + LD_PRELOAD",
    "ch4.labBDual": "ADR-0011：双域 Bionic 加载器",
    "ch4.invTitle": "同一进程内两套 C ABI 和平共存的六大不变量",
    "ch4.invBadge": "基于 ABI 对齐矩阵的编译期门禁验证",
    "ch4.inv1Badge": "1. 线程与 TLS",
    "ch4.inv2Badge": "2. 同步原语",
    "ch4.inv3Badge": "3. 信号与 setjmp",
    "ch4.inv4Badge": "4. 堆、FD 与 stdio",
    "ch4.inv5Badge": "5. DNS 与系统属性",
    "ch4.inv6Badge": "6. 双面 NDK 适配",

    // Chapter 5
    "ch5.num": "第 05 章 · 图形渲染与合成",
    "ch5.title": "零拷贝像素：Android 画面如何直达 OpenHarmony 屏幕",
    "ch5.cardTitle": "交互式 GPU 交换链（Swapchain）模拟器",
    "ch5.modeHwui": "UI 应用 (HWUI/Skia)",
    "ch5.modeVulkan": "3D 游戏 (Vulkan/GLES3)",
    "ch5.modeWebview": "WebView (Chromium)",
    "ch5.stepBtn": "推进一帧 (VSync) →",
    "ch5.autoBtn": "▶ 自动",
    "ch5.stopBtn": "⏸ 停止",

    // Chapter 6
    "ch6.num": "第 06 章 · 跨进程 IPC、多进程与 Google Play 服务 (ADR-0001 / 0002 / 0006)",
    "ch6.title": "没有 /dev/binder 的 Binder：SocketBinder 与共享 Play 服务",
    "ch6.cardTitle": "交互式 IPC 与 Play 服务架构 · 观察 Parcel、FD 与 GMS 托管路线",
    "ch6.btnRpc": "发送 Binder RPC + memfd",
    "ch6.btnSec": "孵化辅助/隔离进程",
    "ch6.btnInstall": "Play 商店安装会话",
    "ch6.btnGms": "microG vs 沙箱化 Play",

    // Chapter 7
    "ch7.num": "第 07 章 · 面向未来的双边界隔离 (ADR-0013)",
    "ch7.title": "平台升级减震器：OpenHarmony 6.1 → 7.0 与 Android 15 → 17",
    "ch7.cardTitle": "交互式升级模拟器 · 切换双端平台版本",

    // Chapter 8
    "ch8.num": "第 08 章 · 规模化兼容性验证 (ADR-0010)",
    "ch8.title": "无需人工扫测百万 APK：契约层 + 真实应用旅程如何验证兼容性？",
    "ch8.cardTitle": "交互式四层验证金字塔（契约门禁 + HK1000 旅程）",
    "ch8.ratchetBtn": "⟳ 演示缺陷到契约棘轮 (Bug Ratchet)",
    "ch8.l4Badge": "第 4 层 · 主产品指标",
    "ch8.l4Title": "HK1000 矩阵分级功能旅程 (device/journey.py)",
    "ch8.l4Sub": "对标原生 Android 15 真机 + 缺陷棘轮回流",
    "ch8.l3Badge": "第 3 层 · 聚类快速门禁",
    "ch8.l3Title": "按失败聚类筛选的参考应用集",
    "ch8.l3Sub": "覆盖引擎、Google 登录、PairIP、加固壳与自定义加载器",
    "ch8.l2Badge": "第 2 层 · 运行时规范证明",
    "ch8.l2Title": "上游规范套件与安全红队测试",
    "ch8.l2Sub": "dEQP、libcore、精选 bionic-unit-tests、安全负例、定向 CTS",
    "ch8.l1Badge": "第 1 层 · 编译期静态门禁（0 秒真机耗时）",
    "ch8.l1Title": "NDK 导出/对齐门禁 + OH 行为探针 + scanner.py 静态扫描",
    "ch8.l1Sub": "自动化符号、结构体、_SC_* 常量、宿主时序与 APK 扫描",

    // Chapter 9
    "ch9.num": "第 09 章 · 心智模型检验",
    "ch9.title": "交互式模拟器：追踪你的 Android 应用在 Westlake 中的运行路径",
    "ch9.intro": "选择下方任意一类 Android 应用，查看它穿越 Westlake 各层的精确执行路径——以及诚实的工程评估：哪些开箱原生运行、哪些依赖 ADR-0009 宿主服务桥接、哪些属于平台物理边界。",
    "ch9.cardTitle": "选择一个 Android 应用类型",
    "ch9.cardBadge": "诚实的工程能力边界",

    // Footer
    "footer.title": "Westlake 交互式系统架构指南",
    "footer.desc": "面向具备基础系统与操作系统知识的工程师，解析如何在不依赖虚拟机的前提下，在 OpenHarmony (OH 6.1 / 7.0+) 上原生运行未修改的 ARM64 Android 应用。零外部追踪，纯静态零依赖。",
    "footer.milestones": "核心架构设计文档 (ADRs)",
    "footer.m1": "ADR-0001 / 0002 / 0006：共享 Play 服务、多进程模型、安装会话",
    "footer.m2": "ADR-0003 / 0008 / 0009：身份认证、OH 统一进程模型、OH 系统服务桥接",
    "footer.m3": "ADR-0010 / 0011 / 0012 / 0013：功能+契约验证、双域 ABI、单权威启动器、A16/17 升级策略",

    // Video page (video.html)
    "vid.badge": "交互式旁白动画视频 · 10 章精讲",
    "vid.backGuide": "← 返回图文交互指南",
    "vid.downloadMp4": "↓ 下载 720p MP4 (RTX 渲染)",
    "vid.centerTitle": "Westlake 原理解析 — 交互式系统架构精讲视频",
    "vid.captionInit": "点击播放，开启 23 分钟交互式系统架构动画精讲（支持中文字幕与随时点击画面实验）。",
    "vid.cpBadge": "交互式随堂测验",
    "vid.cpSkip": "跳过并继续 →",
    "vid.cpContinue": "继续观看 →",
    "vid.play": "▶ 播放",
    "vid.pause": "⏸ 暂停",
    "vid.quizOn": "◆ 测验：开",
    "vid.quizOff": "◇ 测验：关",
    "vid.shortcuts": "快捷键：空格 播放/暂停 · ←/→ 快退/快进 15 秒 · C 字幕 · F 全屏",
    "vid.tabChapters": "章节目录 (10)",
    "vid.tabTranscript": "同步字幕稿",
    "vid.searchPh": "搜索旁白与字幕（如 sigaction、DMA-BUF、OH 7.0、microG）..."
  };

  const ZH_HTML = {
    "hero.h1": `如何零虚拟机在 <span class="accent-oh">OpenHarmony</span> 上原生运行<span class="accent-android">未修改的 Android 应用</span>`,
    "hero.lead": `Android 与 OpenHarmony 拥有不同的应用运行时、不同的 C 标准库（<strong>Bionic</strong> 与 <strong>musl</strong>）、不同的 IPC 机制和不同的窗口管理器。但二者运行在相同的 <strong>ARM64 CPU</strong> 与相同的 <strong>Linux 内核</strong>之上。本交互指南将逐字节、逐系统调用、逐渲染帧拆解 Westlake 如何桥接这两套用户态世界。`,
    "hero.scope": `<strong>架构范围说明：</strong>本指南同时涵盖 Westlake 已落地的运行时底座（OH 上的 AOSP 15 ART、受管 OH AppMgr 启动、HWUI/EGL/OHAudio/SocketBinder 桥接）及演进中的目标架构蓝图（<strong>ADR-0011</strong> 双域 Bionic 加载器、<strong>ADR-0012</strong> 单权威启动器与权限所有权模型、<strong>ADR-0010</strong> 功能旅程+契约门禁统一验证、<strong>ADR-0013</strong> Android 16/17 升级策略）。所有提案蓝图均在文中明确标注。`,
    "ch1.intro": `当工程师第一次听说“在 OpenHarmony 上直接运行 Android APK”时，第一反应通常是重型虚拟机或独立 Linux 容器。Westlake 走了第三条路——思路更接近 Linux 上的 <strong>Wine / Proton</strong>，而且更加干净，因为双方的 CPU 指令集（ARM64）与操作系统内核（Linux）本就完全一致。`,
    "ch1.sharedP": `<strong>ARM64 (AArch64) 机器指令</strong>直接在物理 CPU 上执行。<strong>Linux 系统调用</strong>（<code>openat</code>、<code>read</code>、<code>write</code>、<code>mmap</code>、<code>futex</code>、<code>epoll</code>、<code>socket</code>、<code>rt_sigaction</code>）、<strong>文件描述符 (FD)</strong>、<strong><code>errno</code> 错误码 (1–133)</strong>、<strong>DMA-BUF GPU 显存</strong>以及<strong>内核线程</strong>在底层完全一致。`,
    "ch1.bridgedP": `<strong>应用运行时：</strong>ART (DEX 字节码) vs ArkTS。<strong>C/C++ ABI：</strong>Bionic + <code>std::__ndk1</code> vs OH musl + <code>std::__h</code>。<strong>跨进程通信：</strong>Android Binder vs OH IPC/Samgr。<strong>显示与生命周期：</strong>Activity/SurfaceFlinger vs OH AppMgr/SceneSessionManager/RenderService。<strong>系统 API：</strong>Android SDK/NDK vs OH Kits。`,
    "ch3.r1Asset": `<strong>共享 Westlake 运行时模块 (APEX 式)</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">appspawn-x、ART、libwl_bionic_loader、JARs</span>`,
    "ch3.r1Writer": `签名校验的 Root 更新器（单活跃版本 + 原子回滚）`,
    "ch3.r1Why": `全设备共享同一只读镜像进入内核页缓存；应用无法篡改启动器或运行时代码，同时框架升级无需绑死整机 OTA。`,
    "ch3.r2Asset": `<strong>声明式应用注册表</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">registry/&lt;pkg&gt;.json、package-uids</span>`,
    "ch3.r2Writer": `仅 <code>westlake_installd</code> 原子写入`,
    "ch3.r2Why": `零生成 Shell 脚本。保存校验后的 APK 签名证书、声明的辅助进程和稳定 UID；应用通过受控 RPC 查询包可见性 (<code>&lt;queries&gt;</code>)。`,
    "ch3.r3Asset": `<strong>已安装 APK、分包与提取的 .so</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">apks/&lt;pkg&gt;/&lt;ver-sha&gt;/base.apk、lib/arm64/</span>`,
    "ch3.r3Writer": `仅 <code>westlake_installd</code>（原子版本切换）`,
    "ch3.r3Why": `只读不可变：应用可直接从 APK <code>mmap()</code> 原生 <code>.so</code>，也天然满足 Android 17 Safer Native DCL 的只读加载要求。`,
    "ch3.r4Asset": `<strong>应用私有沙箱数据</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">files/、databases/、shared_prefs/、stderr.log</span>`,
    "ch3.r4Writer": `仅该应用 UID`,
    "ch3.r4Why": `由每应用独立挂载命名空间、DAC、OH AccessToken 与基于 OH 基线的原生 seccomp 严密隔离；Root 绝不在此执行任何文件。`,
    "ch4.intro": `Java/DEX 字节码由 Westlake 为 OH musl 编译的 ART 执行，最棘手的难题在于 APK 内预编译的 <strong>ARM64 C/C++ 原生共享库（<code>.so</code>）</strong>。它们针对 Android <strong>Bionic</strong> 头文件编译，而 OpenHarmony 系统层提供 <strong>musl</strong>——函数名相同，内存字节布局却截然不同。`,
    "ch4.labBTitle": `实验 4B · 为什么 <code>LD_PRELOAD</code> 调用方猜测会失效 vs. ADR-0011 双域加载器`,
    "ch4.inv1H": `统一 <code>tpidr_el0</code> + 双轨 TLS`,
    "ch4.inv1P": `<code>pthread_create</code> 委托 OH musl 确保全进程共享唯一内核 TID。动态 TLS (<code>TLSDESC</code>) 通过单个 musl <code>pthread_key_t</code> 维护每线程 DTV，拥有独立 128 键池；静态 TLS (<code>DF_STATIC_TLS</code>) 从基于语料实测大小的 <code>initial-exec</code> 区域切分（同时坦承直接读取 Bionic 固定 <code>tpidr_el0</code> 槽位属于用户态边界）。`,
    "ch4.inv2H": `移植 AOSP 15 纯 <code>futex</code> 同步原语`,
    "ch4.inv2P": `不采用易泄漏的旁路映射表包裹 musl 互斥锁，而是直接移植 AOSP 15 Bionic 自身的 <code>futex(2)</code> 线程同步代码（约 2,438 行，将 <code>__get_thread()</code> 适配到桥接层 TLS 记录）进入 <code>libbionic_bridge</code>——零内存泄漏、精确匹配 Bionic 布局。`,
    "ch4.inv3H": `异步信号安全翻译桥`,
    "ch4.inv3P": `Linux ARM64 内核信号结构体完全一致。<code>libbionic_bridge</code> 在栈上完成 8 字节 ↔ 128 字节信号掩码无锁转换（零 <code>dladdr</code>、零加载器锁），并通过 ART 线程局部 <code>sigchain</code> 派发。`,
    "ch4.inv4H": `统一堆、统一 <code>errno</code>、OpenBSD <code>stdio</code> 与共享全局数据`,
    "ch4.inv4P": `<code>malloc/free</code> 共用 OH 分配器；内核 FD 与 ARM64 <code>errno</code> 一致（<code>__errno()</code> 直接返回 musl 的 <code>__errno_location()</code>）；AOSP OpenBSD <code>stdio</code> 运行在 Linux FD 之上，<code>environ</code> 等全局数据符号跨域别名保持单实例一致。`,
    "ch4.inv5H": `保留 OH NetManager 策略，输出 Bionic 布局`,
    "ch4.inv5P": `<code>libbionic_bridge</code> 内部转换提示标志后调用 OH musl <code>getaddrinfo()</code> 以遵循 OH DNS 策略，随后统一向所有 Android DSO 返回并释放 Bionic 布局的 <code>addrinfo</code>，杜绝跨库堆损坏。`,
    "ch4.inv6H": `严格上层 Android / 下层 OH 双面适配`,
    "ch4.inv6P": `每个 NDK 适配库（<code>libnativewindow</code>、<code>libEGL</code>、<code>libGLESv1_CM/v3</code>、<code>libvulkan</code>、<code>libaaudio</code>、<code>libOpenSLES</code>、<code>libicu</code> 等，由 NDK <code>.map.txt</code> 与 Khronos XML 自动生成）严格区分上下层类型，绝不直接强转结构体指针。`,
    "ch5.intro": `为什么 Westlake 跑 Android 应用不会掉到 5 FPS？因为 <strong>Android 与 OpenHarmony 之间零像素拷贝</strong>。Android 的 <code>ANativeWindow</code>/<code>AHardwareBuffer</code> 与 OH 的 <code>OHNativeWindow</code>/<code>OH_NativeBuffer</code> 本质上都是指向同一块内核 GPU 显存（<code>DMA-BUF</code>）的轻量句柄。Westlake 仅翻译元数据并将 GPU 同步栅栏 FD（SyncFence）直交 OH <code>RenderService</code>。`,
    "ch6.intro": `Android 应用高度依赖 Binder IPC 实现多进程服务、<code>ContentProvider</code>、<code>PendingIntent</code> 及 Google Play 服务调用，而 OpenHarmony 内核并不向应用开放 <code>/dev/binder</code>。Westlake 通过标准 Linux <code>AF_UNIX</code> 域套接字实现了 <strong>SocketBinder</strong>，配合内核 <code>SCM_RIGHTS</code> 传递封装好的 <code>memfd</code>，并借由 <code>SO_PEERCRED</code> 确立不可伪造的调用方身份；同时支持在统一安全底座上灵活运行 <strong>microG</strong> 或 <strong>GrapheneOS 式沙箱化官方 Play 服务</strong>。`,
    "ch7.intro": `工程师常担心：<em>“以后 Android 或 OpenHarmony 一升级，是不是所有应用都要炸？”</em> 点击切换下方双端版本号，看看<strong>双边界隔离</strong>如何把平台升级吸收在 Westlake 内部——以及为什么 OpenHarmony 宿主固件的 C++ 变动其实比 Android 升级冲击更大。`,
    "ch8.intro": `不需要也不可能靠人工扫测数百万个 APK——Google 自己也不会这么做。百万应用共同建立在<strong>有限的平台契约</strong>之上。ADR-0010 将<strong>构建期静态/ABI 门禁、上游规范套件</strong>与 <strong>HK1000 矩阵分级真实应用旅程</strong>深度融合：真实旅程负责发现跨组件问题并作为产品指标，契约门禁与<strong>缺陷棘轮</strong>负责把每一次修复永久锁死。`,
    "vid.hint": `<strong>交互提示：</strong>随时点击视频右上角的场景控制按钮——或直接点击画面里的架构节点——即可实时切换 ABI 内存布局、注入 <code>dlopen()</code> 信号死锁、单步推进零拷贝 GPU 交换链、演示 <code>SocketBinder</code> 与双端版本升级。`
  };

  /* ------------------------------------------------------------------------
     Dynamic app.js Datasets (ZH Translations)
     ------------------------------------------------------------------------ */
  const APP_ZH = {
    ui: {
      topIf: "上层接口（接收）",
      botIf: "下层接口（调用）",
      deepDive: "跳转到深度解析 ↓",
      stepFmt: (i, n) => `第 ${i} / ${n} 步`,
      failureElim: "消除的故障类别",
      execPath: "穿越 Westlake 各层的执行路径",
      verdictLabel: "工程结论与边界说明",
      playAnim: "▶ 播放动画",
      pauseAnim: "⏸ 暂停",
      gpuAuto: "▶ 自动",
      gpuStop: "⏸ 停止",
      hudKeys: { pid: "进程 PID", uid: "内核 UID", confinement: "沙箱隔离", owner: "当前主导方", window: "窗口状态" }
    },
    approaches: {
      vm: {
        badge: `<span class="badge danger">开销过重</span>`,
        title: "A. 虚拟机 / 模拟器方案",
        desc: "在 Hypervisor 内部完整启动第二个 Android Linux 内核。每次系统调用、内存页、音频缓冲与 GPU 帧都必须穿越虚拟化边界（virtio-gpu / virtio-snd）再拷贝到宿主窗口。",
        metrics: [
          { k: "内核数量", v: "2 个（宿主 + 客体）" },
          { k: "内存开销", v: "空载约 1.5 – 3.0 GB" },
          { k: "窗口融合", v: "困在单一窗口盒内" },
          { k: "启动延迟", v: "15 – 40 秒" }
        ],
        insight: "系统级隔离强，但对手机过于沉重：页缓存翻倍、双调度器竞争、续航受损，且 Android 应用像“画中画”一样游离于宿主桌面之外。"
      },
      container: {
        badge: `<span class="badge warn">割裂的双桌面体验</span>`,
        title: "B. Linux 容器方案（如 Waydroid）",
        desc: "共享宿主 Linux 内核（无需 Hypervisor），但仍需在 Linux 命名空间内拉起一整套第二 Android 用户态：Android init、Zygote、SystemServer、SurfaceFlinger 与独立的合成器栈。",
        metrics: [
          { k: "内核数量", v: "1 个共享内核" },
          { k: "内存开销", v: "约 600 MB – 1.2 GB" },
          { k: "窗口 / 进程管理", v: "两套割裂的世界" },
          { k: "内核依赖", v: "需 /dev/binder 驱动" }
        ],
        insight: "C ABI 保真度高（容器内运行真实 Bionic），但 OpenHarmony 的 AppMgr、窗口管理、通知中心、音频焦点与权限开关无法统一管控容器里的应用。"
      },
      westlake: {
        badge: `<span class="badge android">Westlake 路线 · 零虚拟机、统一 OS 模型</span>`,
        title: "C. Westlake：原生运行时集成",
        desc: "无 Hypervisor、无第二内核、无第二套 SystemServer 或 SurfaceFlinger。每个 Android APK 注册为真实的 OpenHarmony Bundle，由 OH AppMgr 直接孵化独立进程，内部运行 Android ART + Bionic 并直接桥接到 OH RenderService、OHAudio 与窗口管理器。",
        metrics: [
          { k: "内核 / 合成器", v: "1 个内核 · 1 个合成器" },
          { k: "内存开销", v: "仅单应用 ART（近零重复 OS）" },
          { k: "窗口 / 进程管理", v: "一等公民 OH 进程与窗口" },
          { k: "指令与系统调用", v: "100% 原生 ARM64 执行" }
        ],
        insight: "既然 ARM64 CPU 与 Linux 内核本就共享，Westlake 只需精准桥接用户态真正不同的契约：Bionic↔musl ABI (ADR-0011)、启动器与身份模型 (ADR-0012)、SocketBinder 以及 OH 图形/服务适配器。"
      }
    },
    stack: {
      apk: {
        badge: `<span class="badge android">Android 域</span>`,
        title: "1. 未修改的 Android APK",
        what: "直接来自应用商店或侧载的原始 APK——零重新编译、零源码修改。内含 Dalvik 字节码 (DEX)、Android 二进制 XML 资源以及预编译的 ARM64 C/C++ 原生库（Unity、Flutter、Chromium、Cronet、ExoPlayer、加密库等）。",
        inContract: "用户触控事件、Intents、生命周期回调、Android SDK 与 NDK 调用。",
        outContract: "DEX 交由 ART 执行；原生 .so 通过 Westlake Bionic ELF 加载器映射（绕开 OH ld-musl）。"
      },
      art: {
        badge: `<span class="badge android">Android 运行时</span>`,
        title: "2. Android 15 ART + Framework JAR",
        what: "Westlake 将 AOSP 15 真实的 ART 虚拟机（解释器、JIT、GC、JNI，已启用 A15 ARM64 汇编入口）及核心 Java 框架直接编译到 OpenHarmony ARM64/musl。Android View、Jetpack Compose、ActivityThread 与 Skia/HWUI 原样运行。",
        inContract: "加载 APK 的 DEX 字节码，并在 Java 调用 System.loadLibrary() 时触发 OpenNativeLibrary()。",
        outContract: "系统服务经 Westlake 框架适配器转发；原生库加载通过 NativeBridge 钩子无缝路由到 libwl_bionic_loader。"
      },
      bionic: {
        badge: `<span class="badge bridge">ADR-0011 演进蓝图</span>`,
        title: "3. 双域 Bionic ABI 与 NDK 适配器",
        what: "将 Android .so 与 OpenHarmony musl 动态链接器彻底隔离。直接从只读 APK 文件描述符映射 ELF 段，原生处理 DT_ANDROID_RELR / APS2 / 无 fork IFUNC / TLSDESC，提供编译期门禁校验的 Bionic libc/pthreads/stdio/信号/sysconf/共享全局变量，并暴露双面 NDK 适配库。",
        inContract: "Android 15/17 Bionic 与 NDK ABI（编译期验证结构体布局、_SC_* 常量与 @LIBC..@LIBC_37 符号版本）。",
        outContract: "直达 Linux ARM64 系统调用 + 向 OH 公共 C NDK 接口的确定性翻译。"
      },
      bridges: {
        badge: `<span class="badge bridge">Westlake 宿主桥接层</span>`,
        title: "4. 启动器、窗口与 SocketBinder 桥接",
        what: "将 Android 的 OS 级生命周期与 IPC 契约翻译为 OpenHarmony 原语：appspawn-x 响应 OH AppMgr 孵化请求 (ADR-0012)，窗口/Ability 适配器将 Android Activity 接入 OH SceneSessionManager 主会话，SocketBinder 基于 AF_UNIX 承载跨进程 Binder IPC。",
        inContract: "Android ActivityManager、WindowManager、IBinder/Parcel、AudioTrack、MediaCodec、PackageInstaller。",
        outContract: "按版本隔离的薄 C 宿主适配器，屏蔽 OH 6.1 / 7.0 私有 C++ innerkit 变动。"
      },
      oh: {
        badge: `<span class="badge oh">OpenHarmony 宿主层</span>`,
        title: "5. OpenHarmony 系统服务",
        what: "与原生 ArkTS HAP 应用共享的真实 OpenHarmony 平台服务。OH 统一掌控进程记账、独立 UID 与 AccessToken、窗口层级/焦点/输入法、GPU 合成、音频焦点与网络 DNS 策略。",
        inContract: "携带应用真实 OH UID 与 AccessToken 鉴权的标准 OH IPC 与 NDK 请求。",
        outContract: "硬件合成器 (HWC/DRM)、音频 HAL、相机/视频硬件编解码与系统电源/内存策略。"
      },
      kernel: {
        badge: `<span class="badge kernel">共享硬件底座</span>`,
        title: "6. 共享 Linux ARM64 内核",
        what: "整台设备唯一运行的物理 ARM64 Linux 内核。Android 原生机器码零陷阱全速执行；GPU DMA-BUF、内核文件描述符、errno 与 futex 锁在两个域之间无缝共享。",
        inContract: "来自 Android/Bionic 域与 OH/musl 域的原生 ARM64 Linux 系统调用。",
        outContract: "物理硬件执行、进程/挂载/seccomp 沙箱隔离以及零拷贝 GPU 显存共享。"
      }
    },
    tapSteps: [
      { label: "1. 点击图标", title: "用户在 OpenHarmony 桌面点击 Android 应用图标", desc: "由于 westlake_installd 已向 OH BundleManager (BMS) 注册了轻量托管 Bundle 存根，Android 应用与原生 ArkTS 应用并排显示在桌面。点击直接调用 OH StartAbility()。", hud: { pid: "未孵化", uid: "—", confinement: "待建立", owner: "OH 桌面 → AppMgr", window: "尚未创建" } },
      { label: "2. 路由孵化", title: "OH AppMgr 通过专用 ART 分支请求单权威 appspawn-x", desc: "OH AppMgr 识别该 Bundle 的 ART 运行时类型（ADR-0008 产品路径，替代测试板上的 CJAppSpawn 快捷方式，保证仓颉应用正常启动），连接 appspawn-x 专用 init 套接字。appspawn-x 通过内核 SO_PEERCRED 严格校验对端为 foundation/AppMgr。", hud: { pid: "spawner (root)", uid: "0 (已校验)", confinement: "对端 = foundation", owner: "appspawn-x (单守护进程)", window: "尚未创建" } },
      { label: "3. 查注册表", title: "appspawn-x 读取 Root 只读声明式注册表（零 Shell 脚本）", desc: "在 ADR-0012 下，appspawn-x 直接读取 root 属主 0600 的 registry/<pkg>.json，获取已校验的 APK 路径、签名证书、声明的辅助进程和权限列表。不再存在每应用一个 root 守护进程或动态拼装的 run.sh。", hud: { pid: "spawner (root)", uid: "BMS uid=20010042", confinement: "签名与清单已验", owner: "root:root 0600 注册表", window: "尚未创建" } },
      { label: "4. 孵化与隔离", title: "Fork 子进程 → 挂载命名空间 → AccessToken → 降权 → 原生 Seccomp", desc: "appspawn-x 复用预加载的 ART/框架页（Zygote 写时复制 COW）fork 子进程，建立独立挂载命名空间（只读运行时 + 只读 APK + 私有 0700 数据目录），挂载 OH AccessToken，设置 PR_SET_NO_NEW_PRIVS、降至应用 UID、加载基于 OH 基线的 seccomp 过滤，并移交继承的私有 socketpair。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "NoNewPrivs=1 · Seccomp=2", owner: "0700 应用沙箱", window: "尚未创建" } },
      { label: "5. ART + 直接 mmap", title: "启动 ART 并由 libwl_bionic_loader 直接从只读 APK 映射 .so", desc: "完全降权后，子进程在私有目录打开 stderr.log (0600)，启动 Android 15 ART，向 OH AppMgr 发起 AttachApplication，并由 ADR-0011 Bionic 加载器直接从只读 APK 映射未修改的 ARM64 .so 库。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "双域 ELF 生效", owner: "只读 APK mmap", window: "Activity 创建中" } },
      { label: "6. 窗口会话", title: "Ability 获取 OH 会话令牌 → Android DecorView 直连 WMS", desc: "OH AbilityManager 下发 ScheduleLaunchAbility 与 OH ISession 令牌。Westlake 将 Android ViewRootImpl 主窗口直接接入该 OH 主会话，使 OH 原生掌控焦点、触控、输入法与任务切换。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "拥有 OH 主会话", owner: "SceneSessionManager", window: "主窗口会话已连接" } },
      { label: "7. 首帧上屏！", title: "HWUI / Vulkan 零拷贝直绘至 OH RenderService", desc: "Android Activity 通过 HWUI/Skia（或 Vulkan/GLES3）直接绘制到基于 DMA-BUF 的 OHNativeWindow 缓冲区，将 GPU SyncFence FD 交给 OH RenderService，呈现与原生 OH 应用无异的 60/120 Hz 流畅画面。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "前台活跃态", owner: "RenderService VSync", window: "60/120 FPS 运行中" } }
    ],
    abiStructs: {
      sigaction: {
        summary: "Android .so 在栈上分配 32 字节的 Bionic struct sigaction（含 8 字节 sigset_t）并调用 sigaction()。但 OH musl 期望 152 字节结构体（含 128 字节 sigset_t）！",
        naiveResult: "💥 栈溢出踩踏！不仅 sa_flags 与 sa_handler 偏移互换，musl 还会向 Android 结构体之后越界写入 120 字节，直接破坏相邻局部变量和 ARM64 返回地址寄存器 (x30 / LR)。",
        bridgeResult: "✓ 精确且异步信号安全：在 ADR-0011 下，Android DSO 绑定到 libbionic_bridge 的 sigaction()，直接在栈上转换为 Linux ARM64 内核布局并经 ART sigchain 注册——零锁、零栈溢出。"
      },
      addrinfo: {
        summary: "Bionic 与 OH musl 的 sizeof(struct addrinfo) 恰好都是 48 字节——极其隐蔽的陷阱！两者在 +32 和 +40 偏移处把 ai_canonname 与 ai_addr 指针彻底互换，且 EAI_* 错误码正负号相反。",
        naiveResult: "💥 指针互换与跨库堆损坏：Android 代码把主机名字符串当成二进制 sockaddr 解析导致失败；更糟的是若 DSO A 分配、DSO B 释放，基于调用方猜测的 freeaddrinfo() 会对 musl 连续块中间地址调用 free()，直接损坏堆！",
        bridgeResult: "✓ 跨所有 DSO 一致：所有 Android DSO 的 getaddrinfo() 与 freeaddrinfo() 均绑定到 libbionic_bridge。内部仍调用 OH musl 以遵循 OH NetManager DNS 策略，向外统一返回和释放 Bionic 布局。"
      },
      opensles: {
        summary: "OH 的 OpenSL ES 头文件在 64 位 ARM 上把 SLuint32 定义为 8 字节 unsigned long，而 Android 定义为 4 字节 unsigned int。所有 PCM 结构体与出参在 OH 侧都宽了一倍！",
        naiveResult: "💥 音频初始化失败与栈破坏：OH 把 Android 紧挨着的 4 字节声道数与采样率拼接成一个巨大的 64 位乱码整数，且 GetState(&val) 等出参会向 4 字节变量写入 8 字节，破坏相邻栈内存。",
        bridgeResult: "✓ 干净的音频双面桥接：游戏引擎（Godot、Unity/Oboe、SoLoud 等）绝不接触裸 OH OpenSL 对象。适配器将 4 字节字段无损展宽为 8 字节，并将 Android 推模式缓冲队列平滑转为 OH 拉模式。"
      },
      stdio: {
        summary: "早期 Android NDK 库直接引用 3 个内联 152 字节 Bionic FILE 结构体数组 __sF[0..2] 作为 stdin/stdout/stderr；且 Android C++ 库链接 std::__ndk1，而 OH 系统 libc++.so 导出 std::__h。",
        naiveResult: "💥 立即崩溃或加载失败：多个垫片重复定义 __sF 会把未翻译的占位结构体直接传给 musl stdio 引发 SIGSEGV；而共享全局链接命名空间会把 APK 的 C++ 导入误绑到不兼容的 OH std::__h。",
        bridgeResult: "✓ 完整的 stdio 与 C++ ABI 隔离：Android NDK 接口之间只传递整数 FD 而非 FILE*，因此将 AOSP 自带的 OpenBSD stdio 直接运行在 Linux FD 上即可完整覆盖所有 FILE*/__sF 接口；同时双域加载器彻底隔离 std::__ndk1 与 std::__h。"
      }
    },
    loaderPoints: {
      preload: [
        { b: "danger", t: "信号处理死锁", p: "在 sigaction()/pthread_sigmask() 中调用 dladdr() 会争抢 musl 加载器锁。当同线程重入或 ART STW-GC 暂停持锁线程时，整个进程永久死锁。" },
        { b: "danger", t: "不可判定的调用方猜测", p: "尾调用优化、跨库函数指针、/proc/self/fd/N 文件描述符加载以及应用自研 ELF 加载器（如支付宝 UC Linker 曾触发 _SC_PAGESIZE=39 错读成 1000 而 SIGTRAP）都会击穿路径猜测。" },
        { b: "warn", t: "运行时改写 ELF 与 fork()", p: "为绕过 musl 缺失的 DT_ANDROID_RELR / APS2 / IFUNC / 空 INIT_ARRAY，不得不在多线程 ART 的 dlopen() 内部复制文件并调用高代价 fork()。" }
      ],
      dual: [
        { b: "android", t: "加载期确定性绑定", p: "OH ld-musl 永不接触 Android DSO。每个 Android .so 在重定位阶段即绑定 libbionic_bridge，并通过 ART 原生 NativeBridgeGetTrampoline2 零补丁解析 JNI 符号。" },
        { b: "bridge", t: "零 fork() 与原位映射", p: "libwl_bionic_loader 直接从不可变 APK FD 映射 PT_LOAD 段，原位处理 DT_ANDROID_RELR、APS2、进程内 IFUNC 与空 INIT_ARRAY，并在 Spike 中与构建期导入重命名做实测对比。" },
        { b: "oh", t: "构建期门禁 + 上游单测", p: "CI 自动解析全部 NDK .map.txt 并编译双头文件结构体与 _SC_*/_PC_*/_CS_* 常量对齐矩阵，再配合 Android 域内精选的 AOSP bionic-unit-tests 持续回归。" }
      ]
    },
    gpu: {
      hwui: { note: "UI 应用在 Android RenderThread 上将 DisplayList 直接绘制到由 DMA-BUF 支持的 AHardwareBuffer。Westlake 仅翻译元数据并安全移交 SyncFence FD——零 CPU 像素拷贝。" },
      vulkan: { note: "3D 游戏直接向物理 GPU 驱动提交 Vulkan / GLES3 命令缓冲，仅交换链 acquire/present 与同步栅栏经过薄 NDK 适配层，实现接近原生的帧率表现。" },
      webview: { note: "Chromium 在独立 GPU 进程渲染网页图块并通过 ASurfaceTransaction 提交硬件缓冲区，Westlake 将其直接映射为挂在应用自身 OH 主窗口会话下的子表面。" },
      states: [
        (f) => ({ cls: "state-render", label: "正在渲染 (Android GPU)", desc: `应用正在绘制第 #${f + 3} 帧` }),
        () => ({ cls: "state-queue", label: "已入队 (SyncFence FD)", desc: "仅传递 DMA-BUF 句柄（0 字节拷贝）" }),
        (f) => ({ cls: "state-display", label: "扫描输出 (OH 显示屏)", desc: `RenderService 正在合成第 #${f + 1} 帧` })
      ]
    },
    ipc: {
      rpc: "SocketBinder 通过标准 Linux AF_UNIX 域套接字序列化 Android Parcel。大块数据（SQLite CursorWindow、Bitmap）封装在带 F_SEAL_SHRINK 封印的 memfd 中经内核 SCM_RIGHTS 零拷贝传递——无需 /dev/binder，且内核 SO_PEERCRED 防止身份伪造。",
      secondary: "Play 服务或 Chromium 等应用声明了多个进程（如 :persistent、:phoenix 或 isolatedProcess=\"true\"）。遵循 ADR-0008 与 ADR-0012，辅助进程由 AppMgr 作为兄弟进程记录与托管（主 UI 退出后 :phoenix 等辅助进程可按 Android 语义存活，仅在强行停止或卸载时一并清理），并严格受限于注册表声明列表、进程数上限与独立隔离 UID。",
      install: "Play 商店全程保持非特权态！它将 APK 分包流式写入 PackageInstaller 会话、确认前关闭所有写 FD，再将只读 FD 移交 Root 的 westlake_installd。installd 校验 APK v2/v3 签名链，原子写入只读 apks/<pkg>/<ver-sha>/，向 OH BMS 注册托管 Bundle 存根并提交注册表，实现首次点击即刻启动。",
      gms: "在统一安全底座（独立 OH UID + 鉴权 SocketBinder + 真实权限分级）之上，Westlake 按硬件类别划分两条 Play 服务路线：轨道 1（原生未认证 OH 硬件如 DAYU200/D600 的默认方案，已由 PR #188 与华为 -hw/GBox 验证）采用共享进程 microG（Apache 2.0，免疫 uncertified_status=3、零 GSF 注册，可配 Aurora/Companion 或用户自行安装的 Play 商店）；轨道 2（GrapheneOS 式沙箱化官方 Play）在刷入 OH 的原认证安卓手机上（已在 OnePlus 6 / Nord N30 / 8T 上实测，通过真实 OEM ro.product.* 身份直接获得 uncertified_status=1，无需手工 GSF 注册）开箱可用，而在原生未认证 OH 板卡上仍会触发 status=3。两条路线均不伪造 Play Integrity DEVICE/STRONG。"
    },
    upgrade: {
      a17Badge: "Android 侧：升级至 API 37 (Android 17)",
      a15Badge: "Android 侧：基线 API 35 (Android 15)",
      a17Title: "由 minSdk 遥测触发，收敛于 Westlake 顶层",
      a15Title: "强大的 Android 向后兼容性",
      a17Body: "Bionic 仅在 <code>LIBC_36</code>/<code>LIBC_37</code> 增量新增少量符号（如 <code>qsort_r</code>、<code>mseal</code>、<code>sched_*attr</code>）。由于硬性安装门槛是 <code>minSdkVersion</code> 而非 <code>targetSdkVersion</code>，ADR-0013 按语料 <code>minSdk</code> 分布触发升级：跟进上游 ART/Framework、支持 API 37 强制大屏自适应缩放与 Safer Native DCL 只读 <code>.so</code>，存量 API ≤35 应用继续无缝运行。",
      a15Body: "Android 拥有严格的向后兼容保证：新应用提高 <code>targetSdkVersion</code> 仍可在 API 35 上运行（只要 <code>minSdkVersion ≤ 35</code>），保持 Westlake 对 AOSP 的极小侵入差异可让未来跨代升级平稳可控。",
      oh7Badge: "OH 侧：已吸收 OH 7.0 宿主变动！",
      oh6Badge: "OH 侧：OH 6.1 基线",
      oh7Title: "为什么 OH 固件升级才是更大的 ABI 冲击",
      oh6Title: "隔离 OH 私有 C++ Innerkits",
      oh7Body: "实测 OH 6.1 → 7.0 固件对比：Westlake 链接的 48 个 OH 宿主库中，<strong>28 个（58%）移除了导出 C++ 符号</strong>（42/48 发生任意符号变化，其中 13 个为纯新增），并伴随前台半超时堆栈转储等行为时序变化。将私有 innerkit 隔离在带版本标签的薄 C 宿主适配器之后，并配以符号+行为线契约探针，即可完全隔绝向上层应用的冲击。",
      oh6Body: "OH 公共 C NDK 接口相对稳定，但私有 C++ innerkit（AppMgr、AbilityMgr、SceneBoard）每个大版本都会变动。在底边界将其彻底封装是跨版本维护的生命线。"
    },
    pyramid: {
      "1": {
        badge: `<span class="badge kernel">第 1 层 · 构建期 CI（0 秒真机耗时）</span>`,
        title: "静态 ABI 证明 + OH 行为探针 + 扩展 scanner.py 扫描器",
        desc: "每次提交数秒内完成：解析全部 AOSP NDK .map.txt 与双头文件结构体/_SC_* 常量对齐矩阵；在每次 OH 固件更新时执行符号与前台/窗口行为线契约探针；并扩展 westlake-harness 的 scanner.py 扫描全量语料（检查 16 KB p_align、DF_STATIC_TLS、32 位独占、minSdk/targetSdk 与排除类占比）。",
        catches: "缺失符号、结构体偏移漂移、错误 @LIBC 版本、OH 7.0 C++ 符号移除与超时回归、32 位独占排除。"
      },
      "2": {
        badge: `<span class="badge bridge">第 2 层 · 上游规范与安全套件（按性价比排序）</span>`,
        title: "dEQP · libcore · 精选 bionic-unit-tests · ADR-0012 安全红队 · 定向 CTS",
        desc: "按每投入发现缺陷效率排序：先在 Mali (D600) 与 Mesa (OnePlus 6) 上跑通 APK 形态的 Khronos dEQP 与 libcore/Conscrypt TLS 套件；随后在 Android 域内以共享库形式运行精选 AOSP bionic-unit-tests（附明确设计排除清单）与 ADR-0012 安全负例测试；待 Instrumentation 运行器落地后再按需引入定向 CTS 模块。",
        catches: "并发竞态、信号锁死锁、FD/栅栏泄漏、TLS 主机名校验缺陷、沙箱/提权绕过漏洞。"
      },
      "3": {
        badge: `<span class="badge android">第 3 层 · 聚类驱动快速门禁参考集</span>`,
        title: "覆盖每个 HK1000 真实失败聚类的每构建快速门禁",
        desc: "摒弃拍脑袋的固定应用数量，直接依据 app_matrix.py 统计的 HK1000 活跃聚类抽样（UI 引擎、Google 登录、外部支付、PairIP、libDexHelper 加固壳、Meta/支付宝自定义加载器、MS Office、相机/视频），在 Mali 与 Mesa 双 GPU 栈上做部署前快速防回归门禁。",
        catches: "跨层集成回归（音频拉取时序、输入法焦点、自定义加载器解包、商店安装链路）。"
      },
      "4": {
        badge: `<span class="badge oh">第 4 层 · 主产品指标与缺陷棘轮</span>`,
        title: "HK1000 矩阵分级功能旅程 (device/journey.py) + 永久棘轮",
        desc: "按难度分级（Tier 1–5）自动执行“桌面图标启动 → 同意协议 → 首屏 → 两分钟探索 → 退回桌面再切回 → 崩溃归因”，并与原生 Android 15 参考机逐项对标。每次真实应用失败在修复后，必须向 probes/suite.json 或第 1/2 层追加永久契约探针（Bug Ratchet），永久关闭整类故障。",
        catches: "PR #191–#207 这类单元测试看不见的跨组件集成缺陷，并将其固化为永久自动防线。"
      }
    },
    ratchetSeq: [
      { t: "4", msg: "第 1 步（第 4 层 HK1000 旅程发现）：矩阵分级真实应用旅程捕获一个因未处理 ELF 重定位标志或跨进程广播导致的崩溃。" },
      { t: "3", msg: "第 2 步（根因定位与聚类验证）：工程师隔离出缺失的 Android 平台契约并修复根因——绝不写单应用补丁，随后在同特征语料队列做 A/B 验证。" },
      { t: "2", msg: "第 3 步（第 2 层规范锁定）：将该契约写成最小确定性探针加入 probes/suite.json 或精选 bionic-unit-tests 套件。" },
      { t: "1", msg: "第 4 步（第 1 层静态门禁）：扩展 scanner.py 与 CI 门禁在全量语料上持续扫描——这一整类故障从此永久封死！" }
    ],
    profiles: {
      compose: { name: "Jetpack Compose / Material 应用", meta: "Kotlin · DEX · HWUI · OkHttp", verdict: `<span class="badge android">一级 · 原生流畅运行</span>`, notes: "纯 Kotlin/Java + Compose 直接运行在 Westlake 编译的 ART 与 HWUI/Skia RenderThread 上，零拷贝 DMA-BUF 渲染并原生接入 OH 焦点与输入法。升级 Android 17 后由 OH WindowManager 承载强制大屏自适应缩放。" },
      flutter: { name: "Flutter 跨平台应用", meta: "libflutter.so · Impeller/Skia · NDK", verdict: `<span class="badge android">一级 · 原生流畅运行</span>`, notes: "Flutter ARM64 引擎 (libflutter.so) 经 ADR-0011 Bionic 加载器映射，通过 libbionic_bridge 获得一致的线程/信号/网络语义，再经双面 libnativewindow/EGL/Vulkan 适配器零拷贝绘制至 OH 屏幕。" },
      unity: { name: "Unity / Unreal 3D 游戏", meta: "IL2CPP · Vulkan/GLES3 · Oboe/OpenSL", verdict: `<span class="badge android">一级 · 接近原生帧率</span>`, notes: "大型 ARM64 游戏库直接从只读 APK 内存映射，图形指令直达物理 GPU 驱动（Mali Vulkan / Mesa GLES 兼容），Oboe/FMOD 音频通过 AAudio (OHAudio) 与 4B↔8B OpenSL ES 适配器平滑输出。" },
      webview: { name: "Chromium / WebView 重度应用", meta: "多进程 · DF_STATIC_TLS · Viz", verdict: `<span class="badge android">一级 · 完整支持</span>`, notes: "全面考验底层能力：DF_STATIC_TLS 从语料实测的 initial-exec 区域分配，支持 USE_RELRO/WRITE_RELRO、ASurfaceTransaction 合成以及由 AppMgr/appspawn-x 托管的隔离渲染进程。" },
      meta: { name: "重度原生应用 (Superpack / Folly)", meta: "运行时解包 .so · std::__ndk1 · epoll", verdict: `<span class="badge android">一级 · 由 ADR-0011 支撑</span>`, notes: "运行时动态解包的原生库直接由 libwl_bionic_loader 进程内加载，无需 dlopen 内 fork() 或离线重写；Bionic struct addrinfo 翻译与隔离的 std::__ndk1 彻底消除网络与 C++ 崩溃。" },
      voip: { name: "音视频 / 地图 / 传感器与 GMS 应用", meta: "Camera2 · 定位 · 通知 · microG/Play", verdict: `<span class="badge warn">二级 · 依赖 ADR-0009 与 Play 路线</span>`, notes: "核心音视频 (AAudio/MediaCodec/Camera2/TLS) 运行在 OH 硬件适配器上；完整体验取决于 ADR-0009 宿主服务桥接（定位/通知/后台唤醒）以及轨道 1（共享 microG + 可选 Play 商店，PR #188）覆盖度。" },
      arm32: { name: "老旧纯 32 位游戏", meta: "仅 armeabi-v7a · 无 arm64-v8a .so", verdict: `<span class="badge danger">平台边界 · 不支持</span>`, notes: "现代 ARM64 OH 7.0 硬件（视 SoC/内核 AArch32 硬件支持）与 Android 15–17 全面转向 64 位。仅含 armeabi-v7a 的 APK 会被 ADR-0010 扩展后的 scanner.py 在静态阶段直接识别并统计占比。" },
      drm: { name: "Widevine L1 / Play Integrity 强认证应用", meta: "硬件 TEE 密钥盒 · 内核反作弊", verdict: `<span class="badge danger">平台边界 · 硬件认证门槛</span>`, notes: "硬性要求 Google 签发硬件证明 (MEETS_DEVICE/STRONG_INTEGRITY)、Widevine L1 TEE 密钥或私有 Android 内核反作弊驱动的应用，在未获 Google MADA 认证的 OpenHarmony 设备上属于明确排除边界（无论是 microG 还是 GrapheneOS 沙箱化 Play 均无法诚实通过）。" }
    }
  };

  function applyDomTranslations(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (!enTextCache.has(k)) enTextCache.set(k, el.textContent);
      if (lang === "zh" && ZH_TEXT[k] !== undefined) {
        el.textContent = ZH_TEXT[k];
      } else if (enTextCache.has(k)) {
        el.textContent = enTextCache.get(k);
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      if (!enHtmlCache.has(k)) enHtmlCache.set(k, el.innerHTML);
      if (lang === "zh" && ZH_HTML[k] !== undefined) {
        el.innerHTML = ZH_HTML[k];
      } else if (enHtmlCache.has(k)) {
        el.innerHTML = enHtmlCache.get(k);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (!enPhCache.has(k)) enPhCache.set(k, el.getAttribute("placeholder") || "");
      if (lang === "zh" && ZH_TEXT[k] !== undefined) {
        el.setAttribute("placeholder", ZH_TEXT[k]);
      } else if (enPhCache.has(k)) {
        el.setAttribute("placeholder", enPhCache.get(k));
      }
    });

    // Update page title & toggle button label
    if (document.body.classList.contains("video-page")) {
      document.title = lang === "zh"
        ? "23 分钟交互式动画精讲 — Westlake 系统架构原理解析"
        : "Interactive Video Deep Dive (23 Min) — How Westlake Works";
    } else {
      document.title = lang === "zh"
        ? "Westlake 架构原理解析 — 零虚拟机在 OpenHarmony 上原生运行 Android 应用"
        : "How Westlake Works — Running Android Apps Natively on OpenHarmony";
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = lang === "zh" ? "EN / 中文" : "中文 / EN";
      langBtn.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    }
  }

  function setLang(lang) {
    currentLang = lang === "zh" ? "zh" : "en";
    try { localStorage.setItem(STORAGE_KEY, currentLang); } catch (_) {}
    applyDomTranslations(currentLang);
    listeners.forEach((fn) => { try { fn(currentLang); } catch (e) { console.error(e); } });
  }

  window.WL_I18N = {
    getLang: () => currentLang,
    isZh: () => currentLang === "zh",
    setLang,
    toggle: () => setLang(currentLang === "zh" ? "en" : "zh"),
    onChange: (fn) => { listeners.push(fn); },
    t: (k, enFallback) => (currentLang === "zh" && ZH_TEXT[k] !== undefined ? ZH_TEXT[k] : enFallback),
    APP_ZH
  };

  function boot() {
    applyDomTranslations(currentLang);
    const btn = document.getElementById("langToggle");
    if (btn) btn.addEventListener("click", () => window.WL_I18N.toggle());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
