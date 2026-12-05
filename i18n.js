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
    "ch2.cardBadge": "1 个原生 Bionic OH 进程 · oh-kit + GPU 隔离岛",

    // Chapter 3
    "ch3.num": "第 03 章 · 进程生命周期与隔离 (ADR-0008 / 0012 / 0014)",
    "ch3.title": "一次点击的生命历程：从桌面图标到第一帧 Android 画面",
    "ch3.intro": "当你在 OpenHarmony 桌面点击 Android 应用图标时，补丁版 OH BMS 将未修改的 APK 原生识别为 BundleType::APP_ANDROID——分配独立内核 UID、OH AccessToken 与 SceneBoard 窗口会话，同时 OH AppMgr 直接通过常驻的 Bionic zygote-x 孵化子进程。点击逐步演练全部 7 个阶段。",
    "ch3.cardTitle": "启动流程动画 · 7 阶段状态机模拟器",
    "ch3.prev": "← 上一步",
    "ch3.play": "▶ 播放动画",
    "ch3.pause": "⏸ 暂停",
    "ch3.next": "下一步 →",
    "ch3.ownTitle": "权限分离的所有权模型（ADR-0012 / ADR-0014 收敛目标）",
    "ch3.ownBadge": "Root 绝不执行应用可写目录中的文件",
    "ch3.thAsset": "资产",
    "ch3.thOwner": "属主与权限模式",
    "ch3.thWriter": "写入权限方",
    "ch3.thWhy": "安全与工程意义",

    // Chapter 4
    "ch4.num": "第 04 章 · 核心系统难题 (ADR-0011 + ADR-0014)",
    "ch4.title": "Bionic vs. musl：为什么原生代码会崩溃——以及为何反转到原生 Bionic 进程胜出",
    "ch4.labATitle": "实验 4A · 字节级 ABI 冲突可视化器",
    "ch4.simNaive": "💥 模拟直接调用（崩溃）",
    "ch4.simBridge": "✓ 原生 Bionic 进程 (ADR-0014)",
    "ch4.labBPreload": "旧路线：musl 宿主 + LD_PRELOAD 垫片",
    "ch4.labBDual": "ADR-0014：原生 Bionic + oh-kit + libmc",
    "ch4.invTitle": "收敛后的原生 Bionic 进程如何运作：六大架构支柱",
    "ch4.invBadge": "反转垫片边界：Android 原生运行 · OH 边界有界收敛",
    "ch4.inv1Badge": "1. 真实 AOSP 链接器",
    "ch4.inv2Badge": "2. 原生 libc 与线程",
    "ch4.inv3Badge": "3. Bionic oh-kit",
    "ch4.inv4Badge": "4. musl GPU 隔离岛",
    "ch4.inv5Badge": "5. 坦诚的工程权衡",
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
    "ch6.num": "第 06 章 · 跨进程 IPC、多进程与 Google Play 服务 (ADR-0001 / 0002 / 0006 / 0014)",
    "ch6.title": "没有 /dev/binder 的 Binder：OH IPC 传输、SocketBinder 与 Play 服务",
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
    "ch8.l4Badge": "第 4 层 · 主产品指标与 ≥ 99% 放行门禁",
    "ch8.l4Title": "双轨全量 L4 功能旅程（国内 A/B 对照 + HK1000 GMS）",
    "ch8.l4Sub": "对标原生 Android 17 真机 + 缺陷棘轮永久锁死",
    "ch8.resTitle": "真机实测认证 · 收敛计分卡（OH 7.0 · Wave 1–16）",
    "ch8.resBadge": "双轨全量实测：L2 131/131 · 安全 7/7 · 每轨已完成 650 款 · Wave-C 运行中",
    "ch8.m1k": "L2 白盒契约套件",
    "ch8.m1s": "framework 42/42 · media 14/14 · 0 FAIL",
    "ch8.m2k": "L1 线契约与安全门禁",
    "ch8.m2s": "p0_failed=0 · security-isolation 14/14",
    "ch8.m3k": "dEQP-EGL 与 API 37 NDK",
    "ch8.m3s": "4,495/4,581 符号 · 0 退出崩溃",
    "ch8.m4k": "国内 CN-30 头部对照",
    "ch8.m4s": "True Board ID + RC-38 微信 :push 稳定",
    "ch8.m5k": "Arm B1 · OP8T 官方 GMS（650 款）",
    "ch8.m5s": "剔除外部硬边界审计 97.52% · Wave-C 运行中",
    "ch8.m6k": "Arm B2 · OP6T/6 microG 0.3.17（650 款）",
    "ch8.m6s": "原始 601/624 · 剔除外部硬边界审计 97.88%",
    "ch8.wBadge": "Wave 1–16 里程碑平台根因与永久 L2 棘轮",
    "ch8.imgBadge": "阶段基线实拍证据（Wave 7 CN-30 · Wave 8 双轨 GMS 齐平）",
    "ch8.imgOpen": "查看高清大图 ↗",
    "ch8.gmsImgBadge": "Wave 9–16 双轨 L4 真机实拍证据（16 款隐私审查截图 · OP8T 官方 GMS vs. OP6T/6 microG 0.3.17）",
    "ch8.gmsImgCap": "第一行（Arm B1 · OnePlus 8T 官方 GMS + True Board ID）：微信（RC-38 多进程）、Pokémon GO（Wave-A）、巴哈姆特動畫瘋（RC-59）、Olive Young（Wave-B）、ExpressVPN（RC-60）、BandLab（Wave-C 实时）。第二行（Arm B2 · OnePlus 6T/6 microG 0.3.17 + True Board ID + Wave-16）：Microsoft Edge（RC-62 v2 + RC-65 nativeService）、Adobe Acrobat（RC-57）、Pinterest（microG OAuth）、地铁跑酷（Wave-B + RC-61）、Signal 与 Google Home（Wave-C 实时）。第三行（横屏 3D 与应用）：OP8T 官方 GMS 的登山赛车（RC-64 FFmpeg OGG seek）与狂野飙车 8；OP6T microG 0.3.17 的游戏王 Master Duel 与 ArtWorkout（Wave-C 实时）。全部 16 格均经逐格人工隐私审查确认零 PII。",
    "ch8.s2Title": "阶段二 Wave 9–16 双轨 L4 规模化扩测（每轨已完成 650 款 → 982 款 Wave-C 运行中）",
    "ch8.s2Badge": "microG 0.3.17 等价性已验证 · Wave-C (332 款) 积极运行中",
    "ch8.s2TblTrack": "轨道与波次（完全相同语料）",
    "ch8.s2TblProg": "已完成",
    "ch8.s2TblRaw": "原始 JSONL 合格通过率",
    "ch8.s2TblExcl": "自动 / 视觉排除项",
    "ch8.s2TblAudit": "终审（剔除已证实外部边界）*",
    "ch8.s2TblStatus": "状态",
    "ch8.stDone": "已完成",
    "ch8.stDone650": "650 款已完成",
    "ch8.stRunning": "运行中",
    "ch8.stPendingAudit": "待 Wave-C 完工后统一终审",
    "ch8.s2ArmABadge": "结论 1 · 真实主板 ID（零伪造）+ 国内 CN-30 30/30",
    "ch8.s2ArmATitle": "诚实 OEM 主板身份在规模化商用应用上 100% 可行",
    "ch8.s2ArmBBadge": "结论 2 · microG 0.3.17 与官方 GMS 达成统计等价",
    "ch8.s2ArmBTitle": "开源、免 GMS 授权的生产级路线已在 650+ 应用实证跑通",
    "ch8.s2ThPhase": "阶段二步骤",
    "ch8.s2ThAction": "核心工程动作",
    "ch8.s2ThGate": "退出门禁",
    "ch8.s2P1Status": "100% 已闭环 (Wave 7)",
    "ch8.s2P1Gate": "0 未处理 NDK 强依赖（已达成）；BMS 安装率 ≥ 99.8%",
    "ch8.s2P2Status": "100% 已闭环 (Wave 8)",
    "ch8.s2P2Gate": "官方 GMS 与 microG 0.3.17 双轨均达成 0 崩溃就绪 — 已完成",
    "ch8.s2P3Status": "Wave-A/B 650 完成 · Wave-C 运行中",
    "ch8.s2P3Gate": "完成 982/轨全量 L4 + 最终尾项收口，剔除外部硬边界冲刺 ≥ 99.0%",
    "ch8.s2P4Status": "发版治理体系",
    "ch8.s2P4Gate": "scorecard.py --baseline 零回归",
    "ch8.l3Badge": "第 3 层 · 聚类快速门禁",
    "ch8.l3Title": "按失败聚类筛选的参考应用集",
    "ch8.l3Sub": "覆盖引擎、Google 登录、PairIP、加固壳与自定义加载器",
    "ch8.l2Badge": "第 2 层 · 运行时规范证明",
    "ch8.l2Title": "上游规范套件与安全红队测试",
    "ch8.l2Sub": "dEQP、libcore、精选 bionic-unit-tests、安全负例、定向 CTS",
    "ch8.l1Badge": "第 1 层 · 编译期静态门禁（0 秒真机耗时）",
    "ch8.l1Title": "NDK 导出/对齐门禁 + OH 行为探针 + scanner.py 静态扫描",
    "ch8.l1Sub": "自动化符号、结构体、_SC_* 常量、宿主时序与 APK 扫描",
    "ch8.confTitle": "深度拆解 · L1 / L2 / L3 / L4 完整验证蓝图，以及四层联动为何能提供高确定性",
    "ch8.confBadge": "纵深防御 · 统计学边界 · 不可逆缺陷棘轮",
    "ch8.confThLayer": "层级与运行节奏",
    "ch8.confThWhat": "具体执行内容与实测资产",
    "ch8.confThWhy": "为何提供高置信度（证明来源）",
    "ch8.confThLimit": "诚实的盲区边界（由上层接棒）",
    "ch8.confL1Cad": "每次 PR · 0 秒冷启应用（~2.5 分钟全量 BOM）",
    "ch8.confL2Cad": "每次 PR · 单板约 3 分钟",
    "ch8.confL3Cad": "每日 / 每轮修复门禁 · 约 15–30 分钟",
    "ch8.confL4Cad": "发版 / RC 放行门禁 · 过夜自动化",
    "ch8.confP1B": "支柱 1 · 零盲区（四层正交互补）",
    "ch8.confP1T": "每一层都精准堵住相邻层级的盲区",
    "ch8.confP2B": "支柱 2 · 拒绝单应用补丁（单调棘轮）",
    "ch8.confP2T": "修复一个平台契约 = 永久保护数百款未来应用",
    "ch8.confP3B": "支柱 3 · 真值验收（彻底杜绝假通过）",
    "ch8.confP3T": "实拍像素验屏 + 故障日志清零 + 原生 Android 17 配对",
    "ch8.confP4B": "支柱 4 · 统计学置信边界（三倍法则）",
    "ch8.confP4T": "样本量 N 如何直接映射为客户 SLA 确定性",
    "ch8.confStN": "盲测样本量 (N)",
    "ch8.confStTier": "对应层级",
    "ch8.confStBound": "95% 置信度未见失败率上限（0 失败时）",
    "ch8.confStRole": "置信度定位",
    "ch8.confStR1": "每轮快速健康抽检",
    "ch8.confStR2": "证明核心 P0 平台收敛",
    "ch8.confStR3": "每日回归防线",
    "ch8.confStR4": "证明 ≥ 99% SLA 的最小样本",
    "ch8.confStR5": "客户 GA 签发 + 捕捉 0.2% 长尾库",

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
    "footer.m3": "ADR-0010 / 0011 / 0012 / 0013 / 0014：兼容验证、原生 Bionic + oh-kit/libmc、zygote-x 与 A17 收敛",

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
    "vid.searchPh": "搜索旁白与字幕（如 sigaction、oh-kit、libmc、zygote-x、microG）..."
  };

  const ZH_HTML = {
    "hero.h1": `如何零虚拟机在 <span class="accent-oh">OpenHarmony</span> 上原生运行<span class="accent-android">未修改的 Android 应用</span>`,
    "hero.lead": `Android 与 OpenHarmony 拥有不同的应用运行时、不同的 C 标准库（<strong>Bionic</strong> 与 <strong>musl</strong>）、不同的 IPC 机制和不同的窗口管理器。但二者运行在相同的 <strong>ARM64 CPU</strong> 与相同的 <strong>Linux 内核</strong>之上。本交互指南将逐字节、逐系统调用、逐渲染帧拆解 Westlake 如何桥接这两套用户态世界。`,
    "hero.scope": `<strong>架构与真机认证进展（2026 年 12 月）：</strong>本指南系统解析 Westlake 收敛后的 <strong>ADR-0014</strong> 原生 Bionic 架构（AOSP 17 ART + <code>/system/android/bin/linker64</code> + Bionic <code>oh-kit</code> + 有界 <code>libmc</code> GPU 隔离岛 + 原生 OH <code>BMS APP_ANDROID</code> / <code>zygote-x</code>），并同步公布 <strong>OH 7.0 Wave 9–16 双轨大规模 L4 实测进展</strong>：<strong>L2 16/16 套件 131/131 全绿</strong>（<code>framework-contracts 42/42</code>、<code>media-contracts 14/14</code>、<code>security-isolation 14/14</code>）、<strong>宿主安全审计 7/7</strong>、<strong>L1 线契约 8/8+7/7</strong>、<strong>dEQP-EGL 25/25</strong>、<strong>API 37 NDK 98.1%</strong>、<strong>国内 CN-30 30/30（100.0%）</strong>，以及<strong>每轨已完成 650 款商用应用</strong>（Wave-A 300 + Wave-B 350）——在真实 <strong>True Board ID</strong> 下 <strong>microG 0.3.17（Arm B2：视觉复核原始 96.30% / 剔除外部硬边界 97.88%）</strong> 与 <strong>官方 GMS（Arm B1：原始 95.62% / 剔除外部硬边界 97.52%）</strong> 达成完全统计等价，同时 <strong>332 款 Wave-C 扩展扫测</strong>正全速推进至 <strong>982 款</strong>全量语料。`,
    "ch1.intro": `当工程师第一次听说“在 OpenHarmony 上直接运行 Android APK”时，第一反应通常是重型虚拟机或独立 Linux 容器。Westlake 走了第三条路——思路更接近 Linux 上的 <strong>Wine / Proton</strong>，而且更加干净，因为双方的 CPU 指令集（ARM64）与操作系统内核（Linux）本就完全一致。`,
    "ch1.sharedP": `<strong>ARM64 (AArch64) 机器指令</strong>直接在物理 CPU 上执行。<strong>Linux 系统调用</strong>（<code>openat</code>、<code>read</code>、<code>write</code>、<code>mmap</code>、<code>futex</code>、<code>epoll</code>、<code>socket</code>、<code>rt_sigaction</code>）、<strong>文件描述符 (FD)</strong>、<strong><code>errno</code> 错误码 (1–133)</strong>、<strong>DMA-BUF GPU 显存</strong>以及<strong>内核线程</strong>在底层完全一致。`,
    "ch1.bridgedP": `<strong>应用运行时：</strong>ART (DEX 字节码) vs ArkTS。<strong>C/C++ ABI：</strong>Bionic + <code>std::__ndk1</code> vs OH musl + <code>std::__h</code>。<strong>跨进程通信：</strong>Android Binder vs OH IPC/Samgr。<strong>显示与生命周期：</strong>Activity/SurfaceFlinger vs OH AppMgr/SceneSessionManager/RenderService。<strong>系统 API：</strong>Android SDK/NDK vs OH Kits。`,
    "ch3.r1Asset": `<strong>只读原生 Bionic 运行时 (<code>/system/android/**</code>)</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">zygote-x、AOSP 17 ART、linker64、oh-kit、libmc、BCP JARs</span>`,
    "ch3.r1Writer": `经签名的系统部署 / 更新器（只读）`,
    "ch3.r1Why": `全设备由常驻 <code>zygote-x</code> 通过写时复制 (COW) 共享同一只读镜像；取消开机 <code>/data</code> 暂存，应用绝无法写入运行时路径。`,
    "ch3.r2Asset": `<strong>OH BMS <code>APP_ANDROID</code> 原生包元数据</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">BMS 数据库 + <code>libapk_installer.so</code></span>`,
    "ch3.r2Writer": `仅补丁版 OH BMS（<code>bm install -p</code>）`,
    "ch3.r2Why": `零宿主 HAP 克隆、零生成 Shell 脚本。BMS 原生记录真实 APK 签名证书、权限与每包独立内核 UID。`,
    "ch3.r3Asset": `<strong>已安装未修改 APK 与原生 <code>.so</code></strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">base.apk（原样复制）、split APK、lib/arm64/</span>`,
    "ch3.r3Writer": `仅 BMS <code>libapk_installer</code>（原子安装）`,
    "ch3.r3Why": `原始 APK 逐字节原样复制、零 <code>.so</code> 重写；由 AOSP Bionic <code>linker64</code> 直接加载，天然满足 Android 17 Safer Native DCL。`,
    "ch3.r4Asset": `<strong>应用私有沙箱数据</strong><br><span class="mono" style="font-size:0.78rem; color:var(--muted);">files/、databases/、shared_prefs/、code_cache/</span>`,
    "ch3.r4Writer": `仅该应用 UID`,
    "ch3.r4Why": `由 <code>SetSelfTokenID</code>、<code>setresuid</code>、SELinux <code>normal_hap:s0</code>（<code>HapDomainSetcontext</code>）与 OH 沙箱严密隔离；Root 绝不在其中执行文件。`,
    "ch4.intro": `在 OpenHarmony 上运行未修改 Android APK 最棘手的难题是 <strong>预编译 ARM64 C/C++ 共享库（<code>.so</code>）</strong>：它们针对 Android <strong>Bionic</strong> 头文件编译，而 OH 用户态提供 <strong>musl</strong>——函数名相同、内存布局迥异。收敛后的 <strong>ADR-0014</strong> 架构选择<strong>反转垫片边界</strong>：整个应用进程直接跑在真实 AOSP Bionic（<code>/system/android/bin/linker64</code>）上，仅用 Bionic 重编有限的 OH 客户端库（<code>oh-kit</code>），并把私有 musl GPU 驱动关进有界隔离岛（<code>libmc</code>）。`,
    "ch4.labBTitle": `实验 4B · 为什么 musl 宿主垫片难以持续 vs. ADR-0014 原生 Bionic 进程 + <code>oh-kit</code> + <code>libmc</code>`,
    "ch4.inv1H": `<code>/system/android/bin/linker64</code>`,
    "ch4.inv1P": `AOSP 17 <code>libart</code>（仅 3 个轻量补丁）、Chromium WebView 与所有 APK <code>.so</code> 均由原生 Bionic 链接器直接加载——零 APK <code>.so</code> 重写，原生支持 <code>RELR</code>/<code>APS2</code>/<code>IFUNC</code>/<code>TLSDESC</code> 与精确 <code>tpidr_el0</code>。`,
    "ch4.inv2H": `应用侧零 Bionic-on-musl 垫片`,
    "ch4.inv2P": `应用直接调用真实 AOSP Bionic 的 <code>pthreads</code>、<code>sigaction</code>、<code>addrinfo</code>、OpenBSD <code>stdio</code>（<code>__sF</code>）与 <code>std::__ndk1</code> 直达 Linux ARM64 系统调用——从结构上消灭调用方猜测与结构体错位。`,
    "ch4.inv3H": `用 Bionic 工具链重编 OH 客户端`,
    "ch4.inv3P": `35 个 OpenHarmony 系统服务客户端子系统（<code>samgr</code>、<code>ipc</code>、<code>wms</code>、<code>rs</code>、<code>mmi</code>、<code>imf</code>、<code>audio</code>、<code>bms</code>、<code>ability</code> 等）以 Bionic 重编（<code>oh-kit</code>），在 Bionic 进程内直接通过内核 IPC、套接字与 DMA-BUF FD 对接 OH 服务。`,
    "ch4.inv4H": `有界 <code>libmc</code> 垫片（349 个符号）`,
    "ch4.inv4P": `厂商闭源 musl GPU 驱动（如 D600 Mali 的 27 个 vendor 库 + OH <code>libc++</code>，或 OnePlus Mesa）隔离在独立链接命名空间内，仅由极小的 349 符号 musl→Bionic 垫片（<code>libmc</code>）与 <code>egl-glue</code> 桥接。`,
    "ch4.inv5H": `有界的 OH 升级维护成本`,
    "ch4.inv5P": `<code>oh-kit</code> 目前引入了约 12.3k 个 OH 7.0 源码文件与 98 个补丁。每次 OH 大版本刷新一套有限的 <code>oh-kit</code> 与单颗 SoC 的 GPU 岛，远胜于无穷无尽地追赶数百万第三方 Android APK——并在 <code>ADR-0014</code> <code>S1</code> 阶段实测量化。`,
    "ch4.inv6H": `清晰的音频、窗口与表面双面适配`,
    "ch4.inv6P": `Android NDK 硬件接口（<code>ANativeWindow</code>、<code>EGL/GLES/Vulkan</code>、<code>AAudio</code>、<code>OpenSL ES</code> 4B↔8B）继续保持严格双面适配，把 Android 语义无损接入 <code>oh-kit</code> 与 GPU 隔离岛。`,
    "ch5.intro": `为什么 Westlake 跑 Android 应用不会掉到 5 FPS？因为 <strong>Android 与 OpenHarmony 之间零像素拷贝</strong>。Android 的 <code>ANativeWindow</code>/<code>AHardwareBuffer</code> 与 OH 的 <code>OHNativeWindow</code>/<code>OH_NativeBuffer</code> 本质上都是指向同一块内核 GPU 显存（<code>DMA-BUF</code>）的轻量句柄。Westlake 仅翻译元数据并将 GPU 同步栅栏 FD（SyncFence）直交 OH <code>RenderService</code>。`,
    "ch6.intro": `Android 应用高度依赖 Binder IPC 实现多进程服务、<code>ContentProvider</code>、<code>PendingIntent</code> 及 Google Play 服务调用，而 OpenHarmony 内核并不向应用开放 <code>/dev/binder</code>。Westlake 先通过 <code>AF_UNIX</code> 套接字（<strong>SocketBinder</strong>）验证了完整语义（2,000 次压测 + <code>SCM_RIGHTS</code>），收敛后的 <strong>ADR-0014</strong> 将 <code>libbinder</code> 底层传输直接切到 <strong>OH IPC</strong>（<code>liboh_binder_transport.so</code>），获得内核签发的调用方 UID，并在同一安全底座上同时支撑 <strong>共享 microG</strong> 与 <strong>GrapheneOS 式沙箱化官方 Play</strong>。`,
    "ch7.intro": `工程师常担心：<em>“以后 Android 或 OpenHarmony 一升级，是不是所有应用都要炸？”</em> 点击切换下方双端版本号，看看<strong>双边界隔离</strong>如何把平台升级吸收在 Westlake 内部——以及为什么 OpenHarmony 宿主固件的 C++ 变动其实比 Android 升级冲击更大。`,
    "ch8.intro": `不需要也不可能靠人工扫测数百万个 APK——Google 自己也不会这么做。百万应用共同建立在<strong>有限的平台契约</strong>之上。ADR-0010 将<strong>构建期静态/ABI 门禁、上游规范套件</strong>与 <strong>HK1000 / 国内 A/B 真实应用旅程</strong>深度融合：阶段一先用 L1/L2/L3 与盲测清零共性大 Bug，阶段二再通过全量静态依赖补齐 + 全量 L4 Sweep 冲刺 <strong>≥ 99% 客户确定性</strong>。`,
    "ch8.resIntro": `经过 <strong>16 轮根因修复（Waves 1–16）</strong>（<code>OpenHarmony-7.0.0.38</code> <code>mesa-adreno</code>），L1/L2/安全门禁保持 100% 全绿，L2 白盒探针由 <code>109</code> 扩展至 <strong>131/131 PASS</strong>（<code>framework-contracts 42/42</code>、<code>media-contracts 14/14</code>、<code>security_audit 7/7</code>）。L4 实测由 30 款扩展至<strong>每轨已完成 650 款真实商用应用</strong>（Wave-A 300 + Wave-B 350，332 款 Wave-C 正三机并行冲刺 982 款全语料），在真实 <strong>True Board ID</strong> 下实证了 <strong>L1–L4 棘轮收敛</strong>以及 <strong>OnePlus 6T/6（microG 0.3.17，Arm B2）</strong> 与 <strong>OnePlus 8T（官方 GMS，Arm B1）</strong> 的统计等价性。`,
    "ch8.wList": `<li><strong>Wave 1–8 地基闭环（<code>RC-01..RC-37</code> + <code>G1</code>）：</strong>攻克 BufferQueue/AVCodec/EGL、5 秒 AMS <code>LIFECYCLE_TIMEOUT</code>、AccessToken 权限、零桩 SA 3008 <code>libcamera2ndk.so</code>（API 37 NDK <strong>98.1%</strong>）、AOSP <code>com.android.location.provider</code>（官方 GMS <code>Lemxs</code> <code>6/15 → 0/18</code>）、指纹锚定 <code>MicrogSignaturePolicy</code>（<code>G1</code>：<code>SERVICE_INVALID 11/17 → 0/18</code>）与双板 <strong>True Board ID</strong>（CN-30 <strong>30/30</strong>）。</li><li><strong>Wave 9–13 规模扩测（<code>RC-38</code>、<code>RC-47..49</code>、<code>RC-55..57</code>）：</strong><code>RC-38</code> 在 <code>ActivityManagerAdapter.getRunningAppProcesses</code> 中合并同 UID <code>OhAndroidBroker</code> 进程（微信 <code>:push</code> 多进程稳定）；闭环无窗口 trampoline 退出（<code>RC-47</code>）、<code>ImageReader</code> DMABUF <code>HardwareBuffer</code>（<code>RC-48</code>）、<code>UsbManager</code>（<code>RC-49</code>）、ICU/Scudo <code>RegexPattern</code>（<code>RC-55</code>）、Unity <code>SURFACE_OPAQUE</code>（<code>RC-56</code>）与隐式自定义 Action（<code>RC-57</code>，Adobe Acrobat）。</li><li><strong>Wave 14 媒体与系统服务（<code>RC-58</code>、<code>RC-59/60</code>）：</strong><code>liboh_media_bridge.so</code> 改用 NDK <code>ANativeWindow_fromSurface</code>（补齐 AOSP BufferQueue <code>Surface</code> +16 基类偏移，根治 Chromium/WebView 视频 <code>SIGSEGV</code>；L2 <code>media:rc58-configure-aosp-surface-no-segv</code>），并落地 <code>SearchManagerAdapter</code>（<code>RC-59</code>，巴哈姆特動畫瘋）与 <code>StatusBarServiceAdapter</code>（<code>RC-60</code>，ExpressVPN）。</li><li><strong><code>RC-61</code> 零欠载音频环形缓冲：</strong>落地 <code>liboh_audio_rc61.so</code>（<code>ANDROID_PRIORITY_URGENT_AUDIO</code>、写前即时 <code>releaseBuffer</code>、跨回绕拼接、25 ms 短宽限窗），消除 250 ms OH ALSA 突发排空导致的 61% 静音断续；永久棘轮入 L2 <code>media:rc61-aaudio-zero-xrun</code>（<code>xruns=0</code>）。</li><li><strong>Wave 15–15b 盲测收口（<code>RC-62 v2</code>、<code>RC-63</code>、<code>RC-64</code>）：</strong><code>RC-62 v2</code> 在 <code>AppSchedulerBridge.buildIntentFromWant</code> / <code>AndroidPackageResolver.queryActivityLauncherFlags</code> 中补全 <code>ACTION_MAIN</code> + <code>CATEGORY_LAUNCHER</code> + <code>FLAG_ACTIVITY_NEW_TASK</code> 并剥离误映射 <code>CATEGORY_HOME</code>（L2 <code>am:rc62-launcher-main-category</code>）；<code>RC-63</code> 实现完整有状态 AOSP 17 <code>NsdServiceAdapter</code>（<code>INsdManager</code> <code>"servicediscovery"</code>，L2 <code>svc:servicediscovery</code>，恢复三星遥控器与局域网发现）；<code>RC-64</code> 将 FFmpeg <code>ff_seek_frame_binary()</code> 的 <code>pos_min</code>/<code>pos_max</code> 显式零初始化，修复 Clang <code>-O2</code> <code>av_uninit</code> UB 守卫消除崩溃（L2 <code>media:rc64-mediaplayer-ogg-seek</code>，恢复登山赛车与 Cocos2dx OGG 音频游戏）。</li><li><strong>Wave 16 AOSP 17 原生服务回退（<code>RC-65</code>）：</strong>完整解析 AOSP 17 <code>android:nativeService="true"</code>（<code>0x010106ae</code> → <code>ServiceInfo.FLAG_NATIVE_SERVICE 0x20</code>）并安全拒绝 bind/start，使 Chromium/Edge 干净回退至 Java <code>SandboxedProcessService0</code>（L2 <code>svc:rc65-native-service-fallback</code>，实机恢复 <strong>Microsoft Edge</strong>！）。</li>`,
    "ch8.imgCap": `Wave-8 双轨 GMS 齐平基线：官方 GMS（OnePlus 8T，Arm B1）与 microG 0.3.17 + G1（OnePlus 6T，Arm B2）在 True Board ID 下同屏运行 Maps、YouTube 首页流、LinkedIn、Trip.com、microG Self-Check 3/3 全绿与微信。另见 <a href="media/wave7-verified-contact-sheet.jpg" target="_blank" rel="noopener">Wave-7 CN-30 ↗</a> 与 <a href="media/wave6-verified-contact-sheet.jpg" target="_blank" rel="noopener">Wave-6 实拍 ↗</a>。`,
    "ch8.s2Why": `<strong>L1–L4 棘轮收敛已在 650+ 商用应用上实证跑通：</strong><strong>Wave-A（300 款）</strong>集中暴露了框架、媒体、GPU 与多进程 Broker 共性短板——逐项通用修复并焊入 L1/L2 棘轮后，Arm B2（microG）合格通过率由 <code>69.7% → 96.8%</code>，Arm B1（官方 GMS）由 <code>89.8% → 96.5%</code>。进入全新盲测 <strong>Wave-B（350 款）</strong>后，新冒出的平台根因骤降至仅 <strong>4 个通用缺陷</strong>（<code>RC-62</code>..<code>RC-65</code>），而 <strong>Wave-C（332 款新盲测，正积极运行中）</strong> 双轨开局即达 <strong>95.6%–100%</strong> 合格通过率。`,
    "ch8.r1Track": `<strong>Arm B1 · OnePlus 8T（官方 GMS）</strong> — Wave-A`,
    "ch8.r1Excl": `<code>17</code> 自动排除`,
    "ch8.r2Track": `<strong>Arm B1 · OnePlus 8T（官方 GMS）</strong> — Wave-B <span class="mono" style="font-size:0.75rem; color:var(--muted);">（含 Wave-15b 复测）</span>`,
    "ch8.r2Excl": `<code>16</code> 自动排除`,
    "ch8.r3Track": `<strong>Arm B1 · OnePlus 8T（官方 GMS）— Wave A+B 合计</strong>`,
    "ch8.r3Excl": `<code>33</code> 自动 <span class="mono" style="font-size:0.73rem;">(24 PI · 5 RASP · 2 WV · 2 32位)</span>`,
    "ch8.r3Audit": `<strong>590 / 605 (97.52%)</strong> <span class="mono" style="font-size:0.73rem;">(15 尾项†)</span>`,
    "ch8.r4Track": `<strong>Arm B2 · OnePlus 6T（microG 0.3.17）</strong> — Wave-A`,
    "ch8.r4Excl": `<code>19</code> 自动 <span class="mono" style="font-size:0.73rem;">(+1 视觉 WV → 271/280)</span>`,
    "ch8.r5Track": `<strong>Arm B2 · OnePlus 6T（microG 0.3.17）</strong> — Wave-B <span class="mono" style="font-size:0.75rem; color:var(--muted);">（含 Wave-16 RC-65）</span>`,
    "ch8.r5Raw": `<strong>329 / 343 (95.92%)</strong><br><span class="mono" style="font-size:0.73rem;">视觉复核：328/342 (95.91%)</span>`,
    "ch8.r5Excl": `<code>7</code> 自动 + <code>1</code> 视觉 PI`,
    "ch8.r6Track": `<strong>Arm B2 · OnePlus 6T（microG 0.3.17）— Wave A+B 合计</strong>`,
    "ch8.r6Raw": `<strong>601 / 624 (96.31%)</strong><br><span class="mono" style="font-size:0.73rem;">视觉复核：599/622 (96.30%)</span>`,
    "ch8.r6Excl": `<code>26</code> 自动 + <code>2</code> 视觉 <span class="mono" style="font-size:0.73rem;">(overgeared PI + Netflix WV)</span>`,
    "ch8.r6Audit": `<strong>599 / 612 (97.88%)</strong> <span class="mono" style="font-size:0.73rem;">(13 尾项)</span>`,
    "ch8.r7Track": `<strong>Wave-C 实时快照 · Arm B1（OP8T 官方 GMS）</strong>`,
    "ch8.r7Raw": `<strong>45 / 50 (90.00%)</strong> <span class="mono" style="font-size:0.73rem;">(开局 24/24 连过)</span>`,
    "ch8.r7Excl": `<code>19</code> 自动 <span class="mono" style="font-size:0.73rem;">(17 PI · 2 WV)</span>`,
    "ch8.r8Track": `<strong>Wave-C 实时快照 · Arm B2（OP6T/6 microG，双机分片）</strong>`,
    "ch8.r8Raw": `<strong>43 / 45 (95.56%)</strong> <span class="mono" style="font-size:0.73rem;">(片1 21/21 · 片2 22/24)</span>`,
    "ch8.r8Excl": `<code>0</code> 自动`,
    "ch8.s2TblFoot": `*<strong>诚实的外部硬边界核算口径：</strong>自动排除涵盖 Play Integrity/PairIP、商业 RASP、Widevine DRM 与纯 32 位 APK。Arm B2 视觉复核如实将 <code>com.fiveminlab.overgeared.hero.backpack.merge</code>（microG 上明确弹出 Play Integrity 拒绝框）与 <code>com.netflix.mediaclient</code>（Widevine 不兼容弹窗）从通过项划归排除项。终审剔除项进一步区分了自动脚本未捕获、但经崩溃栈/日志取证确认的外部边界：商业 RASP/加固壳（PayPal <code>RootDetectionSecurityException</code>、铁路 12306 与方德智投 Bangcle <code>libDexHelper.so</code>、8 Ball Pool <code>libloader.so</code>、中银香港银行 RASP、LIAPP v5.1、腾讯乐固）及宿主 OH/Mesa 限制（原神双板宿主 <code>libgallium-25.0.1.so</code> SIGSEGV、Chrome/Brave OH BMS 多分包安装限制）。†OP8T Arm B1 剩余 15 项中包含待 Wave-C 结束后同步 Wave-16 <code>RC-65</code> 的 Microsoft Edge。`,
    "ch8.s2ArmADesc": `在 <strong>650+ 款国内与海外商用应用</strong>（含国内 <strong>CN-30 30/30 = 100.0%</strong>，且 <code>RC-38</code> 彻底稳定微信 <code>:push</code> 多进程）上，诚实 OEM <strong>True Board ID</strong>（<code>OnePlus 8T</code> / <code>OnePlus 6T/6</code>、<code>user/release-keys</code>，零机型伪造）从未因设备型号字符串触发拒绝。所有外部硬拦截均来自硬件密钥证明（Play Integrity/PairIP、商业 RASP、Widevine L1）或宿主 Mesa/BMS 限制。`,
    "ch8.s2ArmBDesc": `在<strong>完全相同的 650 款商用应用</strong>上，<strong>Arm B2（OnePlus 6T/6 microG 0.3.17）</strong>不仅与 <strong>Arm B1（OnePlus 8T 官方 GMS）</strong>达成统计齐平，在 Wave-B 上甚至略有领先——视觉复核原始 <strong>96.30%</strong>（剔除已证实外部边界 <strong>97.88%</strong>）对比官方 GMS 原始 <strong>95.62%</strong>（剔除外部 <strong>97.52%</strong>）。microG 规避了官方 GMS 复杂的 Chimera/Dynamite 配置漂移（如 NYTimes 在 microG 上直接正常运行）并减少了部分应用的 Play Store PairIP 强跳；两条路线均不伪造 Play Integrity 或 Widevine DRM。`,
    "ch8.s2P1Desc": `<strong>全量静态依赖账本（983 包 149s）+ NDK 补齐闭环：</strong>已精准锁定 <code>libcamera2ndk.so</code>（<strong>22 个应用</strong>）为全量唯一高优缺失 NDK 库，并已在 <strong>Wave 7 彻底闭环</strong>（零桩 SA 3008 真实现，<code>70</code> 导出符号，API 37 NDK 升至 <strong>98.1%</strong>；剩余 <code>libneuralnetworks.so</code> 仅 1 款可选、<code>libamidi.so</code> 为 0、纯 32 位仅 2 款）。`,
    "ch8.s2P2Desc": `<strong>双板 A/B 实测与 Wave-8 双轨 GMS 齐平已完成：</strong><strong>Phase 2A（Arm A 国内 30 款）</strong>达成 <strong>30/30（100.0%）</strong>；<strong>Wave-8（Arm B 双轨 GMS）</strong>同步闭环 <code>com.android.location.provider</code>（<code>Lemxs</code> <strong>6/15 → 0/18</strong>）、跨 UID broker、<code>RC-36/37</code> 与 <code>microG 0.3.17 G1</code>（<code>SERVICE_INVALID</code> <strong>11/17 → 0/18</strong>、Self-Check <strong>3/3 全绿</strong>、双轨均 <strong>0/18 崩溃</strong>）。`,
    "ch8.s2P3Desc": `<strong>Wave 9–16 双轨 982 款 L4 全量扫测与棘轮清零：</strong>已完成<strong>每轨 650 款</strong>（Wave-A 300 + Wave-B 350），闭环 <code>RC-38</code>..<code>RC-65</code> 并将 L2 扩充至 <strong>131/131 PASS</strong>（<code>framework-contracts 42/42</code>、<code>media-contracts 14/14</code>、<code>security_audit 7/7</code>）。当前<strong>三机并行 Wave-C（332 款）</strong>正全速推进至 982 款/轨，完工后统一聚尾、向 OP8T 同步 Wave-16 并签发双板 GA 认证。`,
    "ch8.s2P4Desc": `<strong>三级发版治理体系：</strong>PR 门禁（~5 分钟 L1+L2 131/131+安全 7/7+dEQP）· 每日构建（~30 分钟静态 Diff + 双轨 Top-100 + 盲测 30）· 客户 RC/GA 发版（强制过夜全量 L4 ≥ 99.0% + Top-50 登录后 E2E）。`,
    "ch8.confLead": `<strong>核心工程论点：</strong>没有任何单一测试层能独立保证兼容性——静态扫描看不到运行时竞态，单元测试覆盖不了真实 SDK 组合，小样本盲测撞不到占比 0.2%–1% 的长尾库。高置信度来自<strong>四个正交层级组成的闭环体系</strong>：<strong>L1</strong> 对全量静态 ABI 依赖做 100% 普查，<strong>L2</strong> 在 3 分钟内确定性证明 OS/GPU/媒体/安全契约，<strong>L3</strong> 用零重叠盲测证明“绝无过拟合”，<strong>L4</strong> 通过双轨全量语料提供统计学 <strong>≥ 99%</strong> 客户 SLA 证明，并把每个新发现缺陷通过棘轮永久沉淀回 L1/L2。`,
    "ch8.confL1What": `<strong>1. NDK/ABI 一致性门禁：</strong>自动核验 API 37 NDK 导出表与结构体偏移（落地 <code>libOpenMAXAL.so</code> 与 <code>libcamera2ndk.so</code> 后覆盖率 <code>96.6% → 98.1%</code>）。<br><strong>2. 全量静态依赖账本（<code>scanner.py</code>）：</strong><code>149 秒</code>扫穿全部 <code>983</code> 个 APK，枚举所有 <code>DT_NEEDED</code>、缺失符号、ABI（<code>99.8%</code> 64 位）、分包深度（<code>113</code> 个 ≥8 Split XAPK）、原生引擎、加固壳与 PairIP（<code>23.7%</code>）。<br><strong>3. OH 宿主线契约（<code>oh_wire_contract.py</code>）：</strong><code>8/8</code> 宿主存活与 ABI 核验 + <code>7/7</code> 行为探针（AMS 5 秒前台超时、WMS 层叠、会话建连/销毁、OHAudio SA 3009、AVCodec）。`,
    "ch8.confL1Why": `<strong>100% 全人口普查（零抽样误差）：</strong>在启动任何一款应用前就彻底消除“靠运气撞链接缺失”的不确定性，从数学上保证目标语料中 <strong>0% 应用</strong>会因缺少 NDK 库或 OH 宿主 C++ ABI 变动而直接加载失败。`,
    "ch8.confL1Limit": `静态符号存在不代表运行时逻辑正确（如并发竞态、缓冲死锁、着色器缺陷或 IPC 语义差异）。该盲区交由 <strong>L2</strong> 覆盖。`,
    "ch8.confL2What": `<strong>1. 16/16 白盒契约探针套件（<code>131/131 PASS</code>）：</strong>真实 Android 探针 APK 在 OH <code>APP_ANDROID</code> 进程内运行——含 <code>framework-contracts 42/42</code>（含 <code>RC-57</code>、<code>RC-59/60</code>、<code>RC-62 v2</code>、<code>RC-63</code> NSD、<code>RC-65</code> <code>nativeService</code>）、<code>media-contracts 14/14</code>（硬解 H.264/AAC、<code>ImageReader</code>、<code>RC-58</code>、<code>RC-61</code> 零欠载 AAudio、<code>RC-64</code> OGG seek）、<code>wms-contracts 14/14</code>、<code>gl-contracts</code>、<code>provider-manifest</code>、<code>running-app-processes</code>、<code>bionic/libcore/icu/compat/api37</code>。<br><strong>2. Khronos <code>dEQP-EGL</code>（<code>25/25 PASS</code>）：</strong>上游 GPU 图形规范套件。<br><strong>3. ADR-0012 安全红队：</strong>宿主 <code>security_audit.py</code>（<code>7/7</code>，<code>p0_failed=0</code>）+ 应用内 <code>security-isolation</code>（<code>14/14</code>）。`,
    "ch8.confL2Why": `<strong>乘数级根因隔离与极速回归防线：</strong>直接对底层 Android 平台契约做白盒断言，而不是在 100 款应用里反复排查表象。任何隐蔽的编译、链接、媒体或权限回归都会在 <strong>3 分钟内</strong>被 L2 确定性截停并直接报出精准根因行。`,
    "ch8.confL2Limit": `白盒探针只能验证“我们已经想到的契约”；真实商业应用会叠加复杂游戏引擎、商业混淆、多进程时序与未文档化用法。该盲区交由 <strong>L3</strong> 覆盖。`,
    "ch8.confL3What": `<strong>1. 失败聚类参考应用集：</strong>按故障聚类精选头部应用，全覆盖 Unity/Unreal 3D、Flutter、React Native、Chromium/WebView、MediaCodec 视频、支付宝/支付、超级应用、蓝牙/IoT 与 GMS/microG。<br><strong>2. 零重叠随机盲测（Blind Holdout）：</strong>严格剔除历史上所有开发/调试见过的包（连续 2 轮共 <strong>40 款全新应用</strong>，<code>0</code> 个新 P0 平台根因、<code>0/40</code> 冻杀、<code>0/40</code> GMS 崩溃）。`,
    "ch8.confL3Why": `<strong>防过拟合铁证：</strong>固定演示列表很容易被“定向修那 10 个 App”刷分。连续多轮零重叠随机盲测保持 <strong>0 新 P0 根因</strong>，客观证明平台修复具备对全新未知 APK 的泛化能力。`,
    "ch8.confL3Limit": `统计学上，哪怕 <code>N=40</code> 盲测 0 失败，95% 置信度下的未见失败率上限仍为 <code>≤ 7.2%</code>，且小样本难以撞到占比 <code>0.2%–1%</code> 的长尾库或加固壳。该盲区交由 <strong>L4</strong> 覆盖。`,
    "ch8.confL4What": `<strong>1. 双轨全量真实旅程（每轨已完成 <code>650</code> 款 → <code>982</code> 款 Wave-C 运行中）：</strong>自动执行 <code>安装 → 启动 → 像素视觉验屏 → 交互探索 → 切后台 CPU (H6) → 强杀恢复 (H3) → 故障日志清零</code>，覆盖 <strong>Arm B1</strong>（OnePlus 8T 官方 GMS + 真实主板 ID）与 <strong>Arm B2</strong>（OnePlus 6T/6 <code>microG 0.3.17</code> + 真实主板 ID）及 <strong>Arm A</strong>（国内 CN-30 对照），清晰区分经取证证实的外部硬边界（Play Integrity/PairIP、商业 RASP/加固壳、Widevine DRM、纯 32 位、宿主 OH/Mesa 限制）。<br><strong>2. 原生 Android 17 真机 1:1 配对：</strong>将 Westlake 平台差距与上游应用/网络自身问题严格区分。<br><strong>3. 强制缺陷棘轮：</strong>每个 L4 修复必须同步沉淀为永久 L1/L2 回归用例（Wave 9–16 探针从 <code>109 → 131</code>）。`,
    "ch8.confL4Why": `<strong>统计学 ≥ 99% SLA 确定性 + 单调收敛：</strong>大样本将 95% 置信上限压到 <code>≤ 1.0%</code>（<code>N=300</code>）和 <code>≤ 0.3%</code>（<code>N=1,000</code>），扫出极低频长尾库与加固壳；缺陷棘轮确保修过的一整类问题<strong>永不复发</strong>。`,
    "ch8.confL4Limit": `全量跑一次需过夜，无法放进每次 PR；同时需配合人工视觉复核与 Top-50 登录后 E2E 抽检覆盖深层账号流（由三级发版治理体系承接）。`,
    "ch8.confP1P": `<strong>L1</strong> 零启动耗时堵死 100% 静态链接与宿主 ABI 缺口；<strong>L2</strong> 3 分钟内截停确定性运行时与安全回归；<strong>L3</strong> 证明修复对全新应用泛化不过拟合；<strong>L4</strong> 捕获 <code>0.1%–1%</code> 长尾实网缺陷。一个 Bug 必须同时逃过四道完全独立的拦截网，才有可能到达客户手中。`,
    "ch8.confP2P": `由于 Westlake 严禁单应用特判补丁，每个 L4 失败都必须回溯到真实 Android/OH 平台契约（如 <code>RC-38</code> Broker 进程表、<code>RC-58</code> <code>ANativeWindow_fromSurface</code>、<code>RC-61</code> 零欠载 AAudio、<code>RC-63</code> NSD、<code>RC-64</code> FFmpeg OGG seek、<code>RC-65</code> AOSP 17 <code>nativeService</code>），并永久锁入 L1/L2 CI 探针——质量跨波次<strong>单调上升</strong>而非打地鼠。`,
    "ch8.confP3P": `仅看“进程还活着”极具欺骗性（应用可能黑屏卡死或在后台线程静默崩溃）。L3/L4 每次判定都必须核验<strong>真实渲染像素</strong>、<strong><code>H3</code> 强杀恢复</strong>、<strong><code>H6</code> 后台 CPU</strong> 与 <strong><code>/data/log/faultlog</code> 零崩溃</strong>，并与原生 Android 17 配对、把纯运行时（国内 Arm A）与 GMS 生态（Arm B）清晰解耦。`,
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
      whyConf: "为何提供高置信度",
      blindSpot: "诚实的盲区边界（由上一层覆盖）",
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
        badge: `<span class="badge android">Westlake 收敛路线 · 原生 Bionic、统一 OS 模型</span>`,
        title: "C. Westlake：原生 Bionic 运行时集成 (ADR-0014)",
        desc: "无 Hypervisor、无第二内核、无第二套 SystemServer 或 SurfaceFlinger。未修改的 Android APK 经补丁版 OH BMS 原生安装为 APP_ANDROID，由 OH AppMgr 经常驻 Bionic zygote-x 孵化，内部直接跑真实 AOSP 17 ART + Bionic，再由 Bionic 重编的 oh-kit 客户端直连 OH RenderService、OHAudio 与 SceneBoard。",
        metrics: [
          { k: "内核 / 合成器", v: "1 个内核 · 1 个合成器" },
          { k: "内存开销", v: "zygote-x 写时复制（近零重复 OS）" },
          { k: "窗口 / 进程管理", v: "原生 APP_ANDROID + ISession" },
          { k: "指令与 C ABI", v: "100% 原生 ARM64 Bionic" }
        ],
        insight: "既然 ARM64 CPU 与 Linux 内核本就共享，ADR-0014 收敛方案让整个应用进程原生跑在 AOSP Bionic（linker64 + ART 17）上，只需把有限的 OH 客户端重编为 Bionic（oh-kit）并将 musl GPU 驱动关进有界 libmc 隔离岛。"
      }
    },
    stack: {
      apk: {
        badge: `<span class="badge android">Android 域</span>`,
        title: "1. 未修改的 Android APK",
        what: "直接来自应用商店或侧载的原始 APK——零重新编译、零源码修改、零 .so 改写。内含 Dalvik 字节码 (DEX)、Android 二进制 XML 资源以及预编译的 ARM64 C/C++ 原生库（Unity、Flutter、Chromium、Cronet、ExoPlayer、加密库等）。",
        inContract: "用户触控事件、Intents、生命周期回调、Android SDK 与 NDK 调用。",
        outContract: "DEX 交由 Bionic ART 17 执行；原生 .so 直接由 AOSP /system/android/bin/linker64 原样加载。"
      },
      art: {
        badge: `<span class="badge android">原生 Bionic 运行时</span>`,
        title: "2. AOSP 17 ART + 真实 Bionic libc + 框架",
        what: "在 ADR-0014 收敛底座下，AOSP 17 r1 ART（仅 3 个轻量补丁、14 段 boot image）、真实 Bionic libc/libm/libdl、Chromium WebView 与核心 Android 框架全部原生运行在 Bionic 上，应用侧无需任何 Bionic-on-musl 结构体翻译。",
        inContract: "加载 APK 的 DEX 字节码，并经由 Android 自己的 Bionic 动态链接器直接映射 ARM64 原生库。",
        outContract: "系统服务通过构建期补丁 OHServiceManager（app-bridge）路由到 Bionic 重编的 oh-kit 客户端。"
      },
      bionic: {
        badge: `<span class="badge bridge">ADR-0014 反转垫片边界</span>`,
        title: "3. Bionic oh-kit 客户端与 musl GPU 隔离岛 (libmc)",
        what: "把兼容垫片彻底反转到有界侧：35 个 OH 系统服务客户端子系统用 Bionic 工具链重编为 oh-kit；而厂商闭源 musl GPU 驱动（如 D600 的 27 个 Mali 库或 OnePlus Mesa）局限在独立链接命名空间内，仅由 349 符号的 libmc 与 egl-glue 桥接。",
        inContract: "来自 ART、WebView 与第三方 APK 的原生 AOSP Bionic / NDK 调用，以及严格双面 NDK 音频/表面适配。",
        outContract: "直达 OpenHarmony 系统服务的 OH 内核 IPC/binder 驱动、Unix 套接字与共享 DMA-BUF 文件描述符。"
      },
      bridges: {
        badge: `<span class="badge bridge">收敛宿主桥接层</span>`,
        title: "4. zygote-x、app-bridge 与 Binder-over-OH-IPC",
        what: "将 Android 生命周期与 IPC 原生融入 OH：补丁版 BMS 将未修改 APK 安装为 APP_ANDROID，AppMgr 交由常驻 zygote-x 特化为 normal_hap + TokenID，app-bridge（53 个域）直连 SceneBoard ISession 与 MMI/IMF，跨应用 Binder 从 SocketBinder 收敛到基于 OH IPC 的 liboh_binder_transport。",
        inContract: "Android ActivityManager、WindowManager、IBinder/Parcel、AudioTrack、MediaCodec、PackageInstaller。",
        outContract: "OH 7.0.0.39 AppMgr、BMS、SceneBoard、RenderService、OHAudio 与内核鉴权的 OH IPC。"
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
        what: "整台设备唯一运行的物理 ARM64 Linux 内核。Android 原生机器码零陷阱全速执行；GPU DMA-BUF、内核文件描述符、errno 与 futex 锁在 Bionic 进程与 OH 服务之间无缝共享。",
        inContract: "来自原生 Bionic 进程与 OH 宿主服务的原生 ARM64 Linux 系统调用。",
        outContract: "物理硬件执行、SELinux/TokenID 沙箱隔离以及零拷贝 GPU 显存共享。"
      }
    },
    tapSteps: [
      { label: "1. 点击图标", title: "用户在 OpenHarmony 桌面点击 Android 应用图标", desc: "补丁版 OH BMS（bm install -p → libapk_installer.so）已将未修改 APK 原生登记为 BundleType::APP_ANDROID——零宿主 HAP 克隆、零 .so 重写。点击图标直接调用 OH StartAbility()。", hud: { pid: "未孵化", uid: "—", confinement: "待建立", owner: "OH 桌面 → AppMgr", window: "尚未创建" } },
      { label: "2. 路由孵化", title: "OH AppMgr 按 BundleType::APP_ANDROID 直连常驻 zygote-x", desc: "OH AppMgr 命中原生 APP_ANDROID 分支（app_mgr_service_inner.cpp），跳过 ArkTS/仓颉孵化器，通过 GetAndroidSpawnClient() 向 OH init 按需托管的常驻 Bionic zygote-x 套接字（AT_SECURE=1）发送 appspawn TLV 请求。", hud: { pid: "zygote-x (常驻)", uid: "0 (appspawn)", confinement: "u:r:appspawn:s0", owner: "AppMgr → zygote-x", window: "尚未创建" } },
      { label: "3. BMS 元数据", title: "读取只读 /system/android 运行时与 BMS APP_ANDROID 记录", desc: "零每应用 Root 守护进程、零生成 Shell 脚本。zygote-x 已在页缓存预载 AOSP 17 14 段 boot image 与 BCP，BMS 直接提供未修改 base.apk 路径、内核 UID 与 OH AccessTokenEx。", hud: { pid: "zygote-x (COW)", uid: "BMS uid=20010042", confinement: "APK 证书与令牌已验", owner: "/system/android 只读", window: "尚未创建" } },
      { label: "4. 孵化与特化", title: "写时复制 Fork → SetSelfTokenID → setresuid → normal_hap:s0", desc: "zygote-x 以写时复制方式 fork 出子进程，在任何应用代码执行前通过 oh_os_Zygote.cpp 完成特化：调用 Bionic oh-kit/appsec 设置 AccessToken、DAC 降权至应用 UID、SELinux 切换至 normal_hap:s0 并加载沙箱隔离。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "normal_hap:s0 · TokenID", owner: "0700 应用沙箱", window: "尚未创建" } },
      { label: "5. 原生 Bionic 加载", title: "AOSP 17 ART 接入 AppMgr，Bionic linker64 原样加载 .so", desc: "降权进入 normal_hap 后，子进程直接运行真实 AOSP 17 ART，经 Bionic oh-kit 向 OH AppMgr 发起 AttachApplication，并由 /system/android/bin/linker64 原样映射未修改的 ARM64 .so——零 .so 改写、零 Bionic-on-musl 垫片。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "原生 Bionic linker64", owner: "原样 base.apk", window: "Activity 创建中" } },
      { label: "6. 窗口会话", title: "Ability 获取 OH 会话令牌 → Android DecorView 直连 SceneBoard", desc: "OH AbilityManager 下发 ScheduleLaunchAbility 与 OH ISession 令牌。app-bridge 将 Android ViewRootImpl 主窗口直接接入该 SceneBoard 主会话，使 OH 原生掌控焦点、触控、输入法与任务切换。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "拥有 OH 主会话", owner: "SceneBoard WMS", window: "主窗口会话已连接" } },
      { label: "7. 首帧上屏！", title: "HWUI / Vulkan 零拷贝直绘至 OH RenderService", desc: "Android Activity 通过 HWUI/Skia（或经 libmc GPU 岛运行 Vulkan/GLES3）直接绘制到基于 DMA-BUF 的 OHNativeWindow 缓冲区，将 GPU SyncFence FD 交给 OH RenderService，呈现 60/120 Hz 原生级流畅画面。", hud: { pid: "pid=4821", uid: "20010042 (应用)", confinement: "前台活跃态", owner: "RenderService VSync", window: "60/120 FPS 运行中" } }
    ],
    abiStructs: {
      sigaction: {
        summary: "Android .so 在栈上分配 32 字节的 Bionic struct sigaction（含 8 字节 sigset_t）并调用 sigaction()。但 OH musl 期望 152 字节结构体（含 128 字节 sigset_t）！",
        naiveResult: "💥 栈溢出踩踏！不仅 sa_flags 与 sa_handler 偏移互换，musl 还会向 Android 结构体之后越界写入 120 字节，直接破坏相邻局部变量和 ARM64 返回地址寄存器 (x30 / LR)。",
        bridgeResult: "✓ 结构性根除 (ADR-0014)：在原生 Bionic 进程（/system/android/bin/linker64）中，Android DSO 直接调用真实 AOSP Bionic sigaction() 直达 ARM64 Linux 内核——零栈溢出、零调用方猜测、零 Bionic-on-musl 翻译层。"
      },
      addrinfo: {
        summary: "Bionic 与 OH musl 的 sizeof(struct addrinfo) 恰好都是 48 字节——极其隐蔽的陷阱！两者在 +32 和 +40 偏移处把 ai_canonname 与 ai_addr 指针彻底互换，且 EAI_* 错误码正负号相反。",
        naiveResult: "💥 指针互换与跨库堆损坏：Android 代码把主机名字符串当成二进制 sockaddr 解析导致失败；更糟的是若 DSO A 分配、DSO B 释放，基于调用方猜测的 freeaddrinfo() 会对 musl 连续块中间地址调用 free()，直接损坏堆！",
        bridgeResult: "✓ 全进程原生 Bionic：所有 Android DSO 直接调用真实 AOSP Bionic getaddrinfo() 与 freeaddrinfo()，零指针互换与跨库堆损坏；同时通过 Bionic oh-kit/netconn 遵循 OH NetManager DNS 策略。"
      },
      opensles: {
        summary: "OH 的 OpenSL ES 头文件在 64 位 ARM 上把 SLuint32 定义为 8 字节 unsigned long，而 Android 定义为 4 字节 unsigned int。所有 PCM 结构体与出参在 OH 侧都宽了一倍！",
        naiveResult: "💥 音频初始化失败与栈破坏：OH 把 Android 紧挨着的 4 字节声道数与采样率拼接成一个巨大的 64 位乱码整数，且 GetState(&val) 等出参会向 4 字节变量写入 8 字节，破坏相邻栈内存。",
        bridgeResult: "✓ 干净的音频双面桥接：游戏引擎（Godot、Unity/Oboe、SoLoud 等）绝不接触裸 OH OpenSL 对象。适配器将 4 字节字段无损展宽为 8 字节，并将 Android 推模式缓冲队列平滑转为 OH 拉模式。"
      },
      stdio: {
        summary: "早期 Android NDK 库直接引用 3 个内联 152 字节 Bionic FILE 结构体数组 __sF[0..2] 作为 stdin/stdout/stderr；且 Android C++ 库链接 std::__ndk1，而 OH 系统 libc++.so 导出 std::__h。",
        naiveResult: "💥 立即崩溃或加载失败：多个垫片重复定义 __sF 会把未翻译的占位结构体直接传给 musl stdio 引发 SIGSEGV；而共享全局链接命名空间会把 APK 的 C++ 导入误绑到不兼容的 OH std::__h。",
        bridgeResult: "✓ 原生 stdio 与干净 C++ 隔离：Android 应用开箱直接使用真实 AOSP Bionic OpenBSD stdio（__sF/funopen/flockfile）与原生 std::__ndk1；OH 的 musl libc++（std::__h）被严格隔离在 libmc 后的 GPU 驱动岛内。"
      }
    },
    loaderPoints: {
      preload: [
        { b: "danger", t: "信号处理死锁", p: "在 sigaction()/pthread_sigmask() 中调用 dladdr() 会争抢 musl 加载器锁。当信号在 dlopen() 或 ART STW-GC 期间到达时，整个进程永久死锁。" },
        { b: "danger", t: "无边界第三方 APK 追赶成本", p: "即使在 musl 宿主内自建双域 Bionic 加载器，仍需长期维护面向 musl 移植的 ART 分支和进程内 ELF/Bionic 重实现，疲于应对数百万 APK 的各种边缘用法。" },
        { b: "warn", t: "运行时改写 ELF 与 fork()", p: "为绕过 musl 缺失的 DT_ANDROID_RELR / APS2 / IFUNC / 空 INIT_ARRAY，不得不进行文件复制或离线二进制重写。" }
      ],
      dual: [
        { b: "android", t: "反转垫片边界", p: "让无边界的 Android 生态——AOSP 17 ART（仅 3 个补丁）、WebView 与数百万未修改 APK .so——全部运行在真实 AOSP Bionic（/system/android/bin/linker64）上，零 .so 重写、零 dladdr()。" },
        { b: "bridge", t: "有界的 Bionic oh-kit 客户端", p: "将 35 个 OH 系统服务客户端子系统用 Bionic 工具链重编（oh-kit），使 Bionic 进程通过内核 IPC、套接字与 DMA-BUF FD 直接对接 OH 宿主服务。" },
        { b: "oh", t: "极窄 musl GPU 隔离岛 (libmc)", p: "仅将闭源 musl GPU 驱动（如 D600 Mali 的 27 个库或 OnePlus Mesa）关进独立链接命名空间，由 349 符号的 libmc 桥接。按 OH 大版本刷新一套有界库，远胜追赶百万 APK。" }
      ]
    },
    gpu: {
      hwui: { note: "UI 应用在 Android RenderThread 上将 DisplayList 直接绘制到由 DMA-BUF 支持的 AHardwareBuffer。Westlake 仅翻译元数据并安全移交 SyncFence FD——零 CPU 像素拷贝。" },
      vulkan: { note: "3D 游戏直接向 Mali/Mesa GPU 隔离岛驱动提交 Vulkan / GLES3 命令缓冲，仅交换链 acquire/present 与同步栅栏经过薄 NDK 适配层，实现接近原生的帧率表现。" },
      webview: { note: "Chromium 在独立 GPU 进程渲染网页图块并通过 ASurfaceTransaction 提交硬件缓冲区，直接映射为挂在应用自身 OH 主窗口会话下的子表面。" },
      states: [
        (f) => ({ cls: "state-render", label: "正在渲染 (Android GPU)", desc: `应用正在绘制第 #${f + 3} 帧` }),
        () => ({ cls: "state-queue", label: "已入队 (SyncFence FD)", desc: "仅传递 DMA-BUF 句柄（0 字节拷贝）" }),
        (f) => ({ cls: "state-display", label: "扫描输出 (OH 显示屏)", desc: `RenderService 正在合成第 #${f + 1} 帧` })
      ]
    },
    ipc: {
      rpc: "Westlake 先在 AF_UNIX 上通过 SocketBinder 验证了跨应用 Binder 完整语义（oneway 保序、回调线程、F_SEAL_SHRINK memfd + SCM_RIGHTS、2,000 次压测）。在 ADR-0014 收敛方案中，libbinder 传输层（IPCThreadState/ProcessState）直接替换为基于 Bionic oh-kit 的 OH IPC（liboh_binder_transport.so），无需 /dev/binder 即获得内核签发的 IPCSkeleton::GetCallingUid()。",
      secondary: "Play 服务或 Chromium 等应用声明了多个进程（如 :persistent、:phoenix 或 isolatedProcess=\"true\"）。遵循 ADR-0008 与 ADR-0014，辅助与隔离进程直接由 OH AppMgr 登记并经常驻 zygote-x 孵化托管（主 UI 退出后 :phoenix 等辅助进程可按 Android 语义存活，仅在强行停止或卸载时统一清理）。",
      install: "Play 商店 / Aurora 全程保持非特权态！将 APK 分包写入 PackageInstaller 会话并在确认前关闭写 FD 后，交由补丁版 OH BMS（bm install -p → libapk_installer.so）校验真实 APK v2/v3 签名链，逐字节原样复制 base.apk（零 .so 重写、零宿主 HAP 克隆），原生登记为 BundleType::APP_ANDROID 并立刻出现在 OH 桌面。",
      gms: "在统一安全底座（独立 OH UID + 鉴权 OH IPC/SocketBinder + 真实权限分级）之上，Westlake 按硬件与客户场景划分两条 Play 服务路线：轨道 1（原生 OH 板卡与客户 GMS 主推路线：共享进程 Apache 2.0 microG + 真实主板身份 True Board ID，免疫 uncertified_status=3、零 GSF 手工注册，覆盖登录/OAuth、FCM 推送、地图、定位、广告与 Firebase 等常规 GMS 能力）；轨道 2（GrapheneOS 式沙箱化官方 Play）可在刷入 OH 的原认证安卓手机上（OnePlus 6/N30/8T）通过真实 OEM ro.product.* 身份运行未修改官方 GMS。两条路线均明确不伪造强 Google Play Certification / Play Integrity 硬件证明，也不含 Widevine DRM 播放（已通过 RC-23 保证 MediaDrm 查询不崩溃）。"
    },
    upgrade: {
      a17Badge: "Android 侧：收敛至 AOSP 17 r1 (Soong)",
      a15Badge: "Android 侧：基线 API 35 (Android 15)",
      a17Title: "ADR-0014 提前落地 AOSP 17 原生 Bionic 底座",
      a15Title: "强大的 Android 向后兼容性",
      a17Body: "ADR-0014 收敛直接引入 <strong>AOSP 17 r1（Soong 原生构建、Bionic ART 仅 3 个补丁）</strong>，原生自带 <code>LIBC_36</code>/<code>LIBC_37</code> 与 Safer Native DCL 只读 <code>.so</code> 支持；对外上报 <code>SDK_INT == 37</code> 则在完成 API 37 Google 流程与 D600 大屏自适应验证后分阶段开启，存量 API ≤35 应用继续无缝运行。",
      a15Body: "Android 拥有严格的向后兼容保证：新应用提高 <code>targetSdkVersion</code> 仍可在 <code>minSdkVersion ≤ 35</code> 时稳定运行，且 AOSP 补丁树极小（68 个镜像补丁、ART 仅 3 个）让跨代升级平稳可控。",
      oh7Badge: "OH 侧：已吸收 OH 7.0.0.39 宿主变动！",
      oh6Badge: "OH 侧：OH 6.1 基线",
      oh7Title: "为什么 OH 固件升级才是更大的 ABI 冲击",
      oh6Title: "隔离 OH 私有 C++ Innerkits",
      oh7Body: "实测 OH 6.1 → 7.0 固件对比：链接的 48 个 OH 宿主库中有 <strong>28 个（58%）移除了导出 C++ 符号</strong>（42/48 发生任意符号变化，其中 13 个为纯新增），并伴随前台半超时转储变化。在 ADR-0014 下，按版本刷新有限的 <code>oh-kit</code>（35 个子系统）+ GPU 岛 <code>libmc</code> + 38 个镜像 <code>ohos_patches</code>，即可将宿主冲击完全隔绝在 Android 应用之外。",
      oh6Body: "OH 公共 C NDK 接口相对稳定，但私有 C++ innerkit（AppMgr、AbilityMgr、SceneBoard）每个大版本都会变动。通过 Bionic <code>oh-kit</code> 与镜像补丁树将其封装在底边界，是跨版本维护的生命线。"
    },
    pyramid: {
      "1": {
        badge: `<span class="badge kernel">第 1 层 · 构建期 CI 与宿主线契约（0 秒应用冷启）</span>`,
        title: "100% 语料静态依赖账本（983 包 149 秒）+ OH 行为线契约探针",
        desc: "在启动单个应用前完成全量体检：核验 API 37 NDK 导出与结构体布局（落地 libOpenMAXAL.so 达 96.6%，叠加 libcamera2ndk.so 升至 98.1%）、运行 oh_wire_contract.py（OP8T & OP6T 双板 8/8 存活 + 7/7 行为全绿），并静态扫穿全部 983 个语料包——精准锁定缺失 NDK 库（libcamera2ndk.so 22 应用）、32 位独占（仅 2/983）、高 Split XAPK（113 个）、加固壳与 PairIP（23.7%）。",
        why: "100% 全人口静态普查（零抽样误差）——启动应用前即可数学证明目标语料 0% 会因缺少 NDK 库或 OH 宿主 C++ ABI 漂移而加载失败。",
        blindspot: "静态链接通过不等于运行时无竞态、无着色器错误或无 IPC 语义偏差 → 交由第 2 层覆盖。",
        catches: "缺失 NDK 库/符号、结构体偏移漂移、OH 7.0 C++ 符号移除与 AMS 5 秒前台超时回归、32 位独占排除。"
      },
      "2": {
        badge: `<span class="badge bridge">第 2 层 · 白盒契约、dEQP 与安全套件（131/131 全绿 · <3 分钟/板）</span>`,
        title: "16/16 OH 7.0 探针套件 · Khronos dEQP · ADR-0012 安全红队",
        desc: "已在双轨硬件 100% 通过：probes/suite.json 全部 16 套 OH 7.0 白盒探针由 109 扩至 131/131 PASS（0 FAIL，含 framework-contracts 42/42 [RC-57、RC-59/60、RC-62 v2、RC-63 NSD、RC-65 nativeService]、media-contracts 14/14 [RC-58、RC-61 零欠载 AAudio、RC-64 OGG seek]、wms-contracts 14/14、security-isolation 14/14、bionic/libcore/icu/compat/api37），宿主 security_audit.py 7/7（p0_failed=0），以及 Khronos dEQP-EGL 25/25 通过且 0 退出崩溃。",
        why: "乘数级根因隔离与极速回归防线——直接在真实 APP_ANDROID 进程内断言底层契约，任何隐蔽编译/链接/媒体/安全退化都在 3 分钟内确定性暴露并直指根因。",
        blindspot: "只能覆盖已编写的契约，真实商业应用会叠加复杂引擎、混淆与非标准时序 → 交由第 3 层覆盖。",
        catches: "BufferQueue 死锁、AVCodec/MediaCodec/EGL/FFmpeg/AAudio 退化、NSD/Search/StatusBar/nativeService 缺陷、:remote Provider 越界与沙箱隔离漏洞。"
      },
      "3": {
        badge: `<span class="badge android">第 3 层 · 聚类快速门禁与零重叠盲测（约 15–30 分钟）</span>`,
        title: "核心聚类回归 + 连续 2 轮零重叠盲测（40 款全新应用）",
        desc: "将高价值聚类回归集（淘宝、AlipayHK、Roblox、Discord、Word、Gmail、Twitch、爱奇艺、多邻国、飞常准）与严格零重叠的随机盲测结合。连续两轮共 40 款全新应用实现 87.1%（27/31）策略干净可用率，保持 0 新 P0 平台根因、0/40 LIFECYCLE_TIMEOUT 冻杀、0/40 GMS libsensor 崩溃。",
        why: "防过拟合铁证——证明平台修复对从未见过的全新 APK 真实泛化，绝非针对固定演示集的定向修补。",
        blindspot: "统计学上即使 N=40 零失败，95% 置信上限仍为 ≤ 7.2%，可能漏掉 0.2%–1% 长尾库或加固壳 → 交由第 4 层覆盖。",
        catches: "跨层集成回归、对固定回归集过拟合、后台 CPU 失控（H6）与强杀恢复（H3）退化。"
      },
      "4": {
        badge: `<span class="badge oh">第 4 层 · 双轨 L4 规模化扩测（每轨已完成 650 款 · 982 Wave-C 运行中）</span>`,
        title: "双轨全量 L4 功能旅程（官方 GMS + microG 0.3.17）+ 缺陷棘轮",
        desc: "在每轨已完成 650 款商用应用（Wave-A 300 + Wave-B 350，332 款 Wave-C 正积极推进至 982 款）上自动执行“安装 → 启动 → 像素验屏 → 探索 → 后台 CPU (H6) → 强杀恢复 (H3) → 故障日志清零”，覆盖 Arm B1（OnePlus 8T 官方 GMS）与 Arm B2（OnePlus 6T/6 microG 0.3.17）+ 真实主板 ID 及国内 CN-30（30/30）。每个平台级修复永久沉淀回第 1/2 层（109 → 131 探针）。",
        why: "统计学 SLA 证明与棘轮收敛——Wave-A (300) 清零共性系统短板，Wave-B (350 盲测) 仅新暴露 4 个通用根因 (RC-62..RC-65)，Wave-C 开局即达 95.6%–100% 合格率，同时诚实界定 Play Integrity/RASP/Widevine/宿主 Mesa 外部边界。",
        blindspot: "单次耗时需过夜且需配合 Top-50 登录后 E2E 抽检覆盖账号态深层流程 → 由三级发版治理体系承接。",
        catches: "占比 0.1%–1% 的长尾库、Mesa 驱动偶发崩溃、商业加固壳边界以及小样本撞不到的官方 GMS vs microG 0.3.17 差量。"
      }
    },
    ratchetSeq: [
      { t: "4", msg: "第 1 步（第 4 层 HK1000 旅程发现）：矩阵分级真实应用旅程捕获一个因未处理 ELF 重定位标志或跨进程广播导致的崩溃。" },
      { t: "3", msg: "第 2 步（根因定位与聚类验证）：工程师隔离出缺失的 Android 平台契约并修复根因——绝不写单应用补丁，随后在同特征语料队列做 A/B 验证。" },
      { t: "2", msg: "第 3 步（第 2 层规范锁定）：将该契约写成最小确定性探针加入 probes/suite.json 或精选 bionic-unit-tests 套件。" },
      { t: "1", msg: "第 4 步（第 1 层静态门禁）：扩展 scanner.py 与 CI 门禁在全量语料上持续扫描——这一整类故障从此永久封死！" }
    ],
    profiles: {
      compose: { name: "Jetpack Compose / Material 应用", meta: "Kotlin · DEX · HWUI · OkHttp", verdict: `<span class="badge android">一级 · 原生流畅运行</span>`, notes: "纯 Kotlin/Java + Compose 直接运行在原生 Bionic AOSP 17 ART 与 HWUI/Skia RenderThread 上，经 oh-kit + libmc GPU 岛零拷贝渲染并原生接入 SceneBoard 焦点与输入法。" },
      flutter: { name: "Flutter 跨平台应用", meta: "libflutter.so · Impeller/Skia · NDK", verdict: `<span class="badge android">一级 · 原生流畅运行</span>`, notes: "Flutter ARM64 引擎 (libflutter.so) 由 AOSP /system/android/bin/linker64 原样加载，直接调用真实 Bionic 线程/信号/网络库（零 C ABI 垫片），再经 DMA-BUF 绘制至 OH 屏幕。" },
      unity: { name: "Unity / Unreal 3D 游戏", meta: "IL2CPP · Vulkan/GLES3 · Oboe/OpenSL", verdict: `<span class="badge android">一级 · 接近原生帧率</span>`, notes: "大型 ARM64 游戏库直接由 Bionic linker64 原样加载，图形指令直达 Mali/Mesa GPU 隔离岛驱动，Oboe/FMOD 音频通过 AAudio (oh-kit) 与 4B↔8B OpenSL ES 适配器平滑输出。" },
      webview: { name: "Chromium / WebView 重度应用", meta: "多进程 · 原生 Bionic · Viz", verdict: `<span class="badge android">一级 · 完整支持</span>`, notes: "全进程原生运行在 AOSP Bionic 上彻底消灭 Chromium 的 TLS 与 musl 垫片难题：DF_STATIC_TLS、RELRO 与 std::__ndk1 开箱即用，由 AppMgr + zygote-x 托管隔离渲染进程。" },
      meta: { name: "重度原生应用 (Superpack / Folly)", meta: "运行时解包 .so · std::__ndk1 · epoll", verdict: `<span class="badge android">一级 · 原生 Bionic (ADR-0014)</span>`, notes: "运行时动态解包的原生库直接由真实 AOSP Bionic linker64 加载，零 ELF 改写、零 dlopen 内 fork()，原生 struct addrinfo 与 std::__ndk1 彻底消除网络与 C++ 崩溃（OH 的 std::__h 隔离在 GPU 岛内）。" },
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
