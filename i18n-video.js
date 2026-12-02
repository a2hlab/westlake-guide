/* ==========================================================================
   Westlake Interactive Video — Complete Chinese i18n (Chapters, Quizzes, 56 Cues)
   ========================================================================== */
window.WL_VIDEO_ZH = {
  chapters: {
    ch01: { short: "为何可行", title: "不靠虚拟机在 OpenHarmony 上运行 Android 应用为何可行" },
    ch02: { short: "共享与桥接", title: "底层已原生共享的部分 vs 必须桥接的用户态差异" },
    ch03: { short: "六层架构栈", title: "深入单个进程：六层完整架构栈" },
    ch04: { short: "点击到首帧", title: "一次点击的生命历程：BMS APP_ANDROID、zygote-x 与沙箱隔离 (ADR-0008 / 0012 / 0014)" },
    ch05: { short: "Bionic vs musl", title: "字节级内存冲突：为什么 Bionic 与 musl 会破坏内存" },
    ch06: { short: "OH 原生 Bionic", title: "反转垫片边界：原生 Bionic 进程、oh-kit 与 libmc GPU 隔离岛 (ADR-0014)" },
    ch07: { short: "零拷贝 GPU", title: "零拷贝图形管线：Android 画面如何 120 FPS 直达 OH 屏幕" },
    ch08: { short: "OH IPC 与 Play", title: "没有 /dev/binder 的 Binder：OH IPC 传输、SocketBinder 与 Play 服务" },
    ch09: { short: "OH7 与 A17 升级", title: "平稳跨代升级：OH 6.1 → 7.0 与 Android 15 → 17 (ADR-0013)" },
    ch10: { short: "验证金字塔", title: "契约门禁 + 真实应用旅程：规模化验证兼容性 (ADR-0010)" }
  },
  checkpoints: {
    cp1: {
      question: "随堂测验 1：为什么 Android 应用在 Westlake 上运行时不产生 Hypervisor 或第二内核开销？",
      options: [
        "Westlake 在安装时把 APK 的 Java 和 C++ 源码重新编译成了 ArkTS。",
        "Android 与 OpenHarmony 在同一个 Linux 内核上直接执行原生 ARM64 指令，Westlake 仅翻译用户态契约。",
        "Westlake 在 GPU 驱动里藏了一个微型 Hypervisor。"
      ],
      explanation: "完全正确！未修改的 ARM64 机器码和 Linux 系统调用（mmap、futex、epoll、DMA-BUF）直达唯一的 OH Linux 内核——Westlake 只桥接用户态运行时、ABI 与系统服务。"
    },
    cp2: {
      question: "随堂测验 2：Bionic 与 OH musl 的 sizeof(struct addrinfo) 同为 48 字节，为什么把 musl 的结果直接交给 Android .so 仍会崩溃？",
      options: [
        "ARM64 在 Bionic 和 musl 之间切换了字节序。",
        "偏移 +32 与 +40 处的 ai_canonname 和 ai_addr 互换，EAI_* 错误码符号相反，且 musl 使用单块连续 aibuf 分配。",
        "musl 不支持 IPv4 DNS 解析。"
      ],
      explanation: "答对了！相同结构体大小掩盖了致命的字段互换陷阱：Android 网络代码会把域名字符串当成二进制 sockaddr，跨库调用 freeaddrinfo() 还会直接破坏堆。"
    },
    cp3: {
      question: "随堂测验 3：Westlake 如何以 60–120 FPS 把 Android UI 和 3D 游戏渲染到 OpenHarmony RenderService 而不拖垮性能？",
      options: [
        "把 GPU 像素回读到 CPU 内存，再压缩成 JPEG 通过 Unix Socket 流式传输。",
        "AHardwareBuffer 与 OH_NativeBuffer 底层指向同一块内核 DMA-BUF GPU 显存，Westlake 仅转换元数据并传递 SyncFence FD，零像素拷贝。",
        "在 Java 层跑一个纯 CPU 软件光栅化器。"
      ],
      explanation: "正确！整个过程拷贝 0 字节像素。GPU 直接渲染到共享 DMA-BUF 槽位，Westlake 将缓冲句柄和显式 Linux SyncFence FD 直接交给 OH RenderService 合成。"
    },
    cp4: {
      question: "随堂测验 4：对比 Android 升级 (15 → 17) 与 OpenHarmony 升级 (6.1 → 7.0)，哪一侧边界的破坏性 C++ ABI 变动更剧烈？",
      options: [
        "Android Bionic 每年都会打破所有结构体布局。",
        "OpenHarmony 私有 C++ innerkit：48 个链接库中有 28 个在 OH 6.1 → 7.0 移除了导出 C++ 符号，而 Android 保持强向后兼容。",
        "两边都从不改变 ABI。"
      ],
      explanation: "精准！Android 通过增量 Bionic 版本块与 targetSdkVersion CompatChanges 保持强向后兼容；而实测 OH 6.1 到 7.0 有 28/48 个链接库移除了 C++ 符号（42/48 发生任意变化），因此底边界薄 C 宿主适配器至关重要。"
    }
  },
  stageBtns: {
    "abi-naive": "💥 直接调用崩溃",
    "abi-fix": "✓ 原生 Bionic (ADR-0014)",
    "d-preload": "musl + LD_PRELOAD",
    "d-dual": "ADR-0014 原生 Bionic",
    "d-signal": "⚡ dlopen 期间注入信号",
    "g-step": "步进一帧 VSync →",
    "i-rpc": "发送 Binder RPC",
    "i-secondary": "孵化辅助进程",
    "i-install": "提交商店安装",
    "u-oh": "切换 OH 6.1 ↔ 7.0",
    "u-and": "切换 Android 15 ↔ 17",
    "v-ratchet": "⟳ 触发缺陷到契约棘轮",
    "clickHint": "点击画面中的架构节点即可交互探索"
  },
  cues: [
    // Ch 01 (5)
    "欢迎来到 Westlake 系统架构深度精讲。如果你是一名熟悉 Linux、进程与共享库的软件工程师，第一次听到“在 OpenHarmony 上直接运行未修改的 Android 应用”时，第一反应大概率是怀疑。",
    "毕竟 Android 和 OpenHarmony 是两套不同的操作系统：不同的应用运行时、不同的 C 标准库、不同的窗口服务、不同的 IPC 机制。传统跨系统运行往往意味着启动一台完整的虚拟机——第二个 Linux 内核、Hypervisor、虚拟 GPU 驱动以及动辄 2 GB 的重复内存开销。",
    "更轻量的替代方案是 Waydroid 这类 Linux 容器。容器共享单个内核、去掉了 Hypervisor，但仍会启动一整套第二 Android 用户态——第二套 init、第二套 SystemServer 和第二套合成器。OpenHarmony 的桌面、窗口管理器和音频焦点无法真正接管这些应用。",
    "Westlake 选择了第三条道路：原生运行时集成。这在物理上为何可行？因为 Android 与 OpenHarmony 运行在完全相同的 ARM64 CPU 指令集和完全相同的 Linux 内核之上。Android 应用的 ARM64 机器码直接在芯片上全速执行，Linux 系统调用直达唯一的宿主内核。",
    "这里没有客体内核、没有 Hypervisor、也没有第二合成器。Westlake 的全部职责集中在用户态翻译：托管 Android ART 运行时，并将真正存在差异的 ABI 与系统服务契约干净地桥接到 OpenHarmony 平台表面。",
    // Ch 02 (5)
    "为了看清 Westlake 如何避免沉重开销，请沿着 Linux 内核边界画一条水平线：线以下的一切都已原生共享，翻译开销为零。",
    "ARM64 机器指令、mmap 虚拟内存、文件描述符、futex 锁、epoll 事件循环、Unix 域套接字、内核线程、1 到 133 号 errno 错误码以及 DMA-BUF GPU 显存缓冲区，在 Android 与 OpenHarmony 之间完全一致。",
    "所有冲突都严格存在于内核之上的用户态。第一，Android 应用携带面向 ART 的 Dalvik DEX 字节码，而 OH 应用使用 ArkTS；第二，Android 预编译 C/C++ 库针对 Bionic libc 和 NDK libc++，而 OH 用户态基于 musl libc 与 OH libc++。",
    "第三，Android 应用期望 Binder IPC、SurfaceFlinger 表面、AudioTrack/AAudio 音频流和 Android 系统服务，而 OpenHarmony 提供的是 OH IPC、SceneSessionManager、RenderService、OHAudio 与 OH 系统 Kit。",
    "按这条分界线拆解后，问题就不再像魔法，而变成一张边界清晰的系统工程地图：保持内核已共享的一切原封不动，为用户态差异构建确定性的精准翻译层。",
    // Ch 03 (6)
    "现在让我们自底向上剖开单个运行中的 Westlake 应用进程：在一个标准 OpenHarmony 进程内部，清晰堆叠着六层架构。",
    "最底层第 6 层是共享 Linux ARM64 内核；紧邻其上的第 5 层是 OpenHarmony 真实的宿主服务：AppMgr、BundleManager、负责窗口的 SceneSessionManager、负责 GPU 合成的 RenderService、OHAudio 与 NetManager。",
    "第 4 层是 ADR-0014 收敛后的 OS 级桥接：BMS APP_ANDROID 原生包登记、由 OH AppMgr 调起的常驻 Bionic zygote-x、连接 SceneBoard 窗口的 app-bridge，以及从 SocketBinder 收敛到 OH IPC 的跨应用 Binder。",
    "第 3 层是让原生兼容可持续演进的关键突破：ADR-0014 反转了垫片边界——35 个 OpenHarmony 客户端子系统以 Bionic 工具链重编为 oh-kit，而厂商闭源 musl GPU 驱动隔离在仅需 349 符号 libmc 垫片的窄 GPU 隔离岛内。",
    "第 2 层是仅需 3 个微小补丁的真实 AOSP 17 ART，直接运行在原生 AOSP Bionic libc 与 linker64 之上，连同 Android 框架、HWUI、Skia 与 WebView 一起原生执行。最顶层第 1 层是完全未修改的 Android APK，原生 ARM64 库零改写原样加载。",
    "请注意最关键的设计属性：在 OpenHarmony 眼中，它就是拥有独立内核 UID、OH AccessToken、normal_hap SELinux 域与 SceneBoard 窗口的一等 APP_ANDROID 进程；在 APK 眼中，它就是原汁原味的原生 Bionic Android 环境。",
    // Ch 04 (6)
    "让我们逐毫秒追踪用户点击 OpenHarmony 桌面 Android 图标的全过程。在 ADR-0014 收敛架构下，补丁版 OH BundleManager 将未修改 APK 原生安装为 BundleType::APP_ANDROID——零宿主 HAP 克隆、零 .so 改写——赋予它真实内核 UID 与 OH AccessToken。",
    "点击图标后，OH AppMgr 命中原生 APP_ANDROID 分支，经 AndroidSpawnClient 向 OH init 在 AT_SECURE 下按需托管的常驻 Bionic zygote-x 发送孵化请求，同时淘汰每应用独立 spawner 与仓颉测试快捷路径。",
    "这里没有每应用一个 Root 守护进程，也没有动态生成的 Shell 脚本。常驻 zygote-x 已通过写时复制页缓存预载 AOSP 17 的 14 段 boot image 与 BCP，而 OH BMS 直接提供校验后的未修改 base.apk 路径、内核 UID 与 AccessToken。",
    "zygote-x 以写时复制方式 fork 出子进程，并在执行任何应用代码前施加全部 OH 隔离防线：通过 Bionic oh-kit/appsec 调用 SetSelfTokenID、经 setresgid/setresuid 降至包 UID、调用 HapDomainSetcontext 切入 normal_hap 域并加载 seccomp 过滤。",
    "请看 ADR-0012 与 ADR-0014 共同构筑的文件系统所有权防线：/system/android 下的只读 Bionic 运行时、OH BMS 包元数据与未修改已安装 APK 全部归系统只读所有；应用私有数据（数据库、配置、缓存）归应用 UID 0700 独占，Root 绝不在其中执行任何文件。",
    "完全降权进入 normal_hap 后，AOSP 17 ART 经 Bionic oh-kit 向 OH AppMgr 发起 AttachApplication，拿到真实 SceneBoard 会话令牌，并由 /system/android/bin/linker64 原样加载未修改的 APK 共享库——焦点、触控、MMI 输入、IMF 输入法与首帧 VSync 全部原生流转。",
    // Ch 05 (6)
    "现在我们直面最硬核的系统难题：Android Bionic 与 OpenHarmony musl 之间的 ABI 差异。Java 字节码可移植，但 APK 内预编译的 ARM64 原生库已在编译期把所有结构体偏移和常量写死进机器指令。",
    "看屏幕上的第一个案例 struct sigaction：Android 共享库在栈上分配 32 字节的 Bionic sigaction（含 8 字节 sigset_t）并调用 sigaction，而 OH musl 期望 152 字节（含 128 字节 sigset_t）。不仅字段偏移互换，musl 还会越界写入 120 字节，直接砸碎局部变量和 ARM64 返回地址寄存器！",
    "第二个案例更加隐蔽：struct addrinfo。Bionic 与 musl 恰好都是 48 字节，朴素大小检查会直接放行！但两者在偏移 +32 与 +40 处把 ai_canonname 和 ai_addr 彻底互换，且 EAI 错误码正负相反、内存释放方式不同。点击右上角按钮即可现场模拟指针互换。",
    "第三个真实冲突藏在 OpenSL ES 音频库里：64 位 ARM 上 OH 将 SLuint32 定义为 8 字节 unsigned long，而 Android 是 4 字节 unsigned int。游戏传入 PCM 结构体时，OH 会把声道数和采样率拼成一个 64 位乱码整数，还向 4 字节出参写入 8 字节！",
    "最后，老旧 Android 库会引用 3 个 152 字节内联 Bionic FILE 结构体 __sF 代表标准输入输出，而 musl 使用不透明指针；Android C++ 库符号名带 std::__ndk1，OH 系统 libc++ 则是 std::__h。",
    "每一个冲突都在反复证明同一条原则：绝不能把 Android 原生库草率塞进 musl 进程碰运气，ABI 边界必须在加载期就确定性地彻底分开。",
    // Ch 06 (7)
    "你可能会问：为什么不用 LD_PRELOAD 拦截 sigaction 和 getaddrinfo，再用 dladdr 检查返回地址判断调用方是不是 Android 库？早期原型正是这么做的——但真实应用崩溃证明了调用方猜测必然失效。",
    "第一，dladdr 会获取 musl 内部动态链接器锁。在 sigaction 或 pthread_sigmask 里调用它违反异步信号安全：若信号在同线程重入或 ART STW-GC 暂停持锁线程时到达，整个进程就会永久死锁。点击画面上的“注入信号”即可观察碰撞。",
    "第二，返回地址路径匹配在理论上就不可判定：尾调用会抹去调用帧，跨库传递的函数指针会丢失归属，通过 /proc/self/fd/N 或支付宝 UC Linker 等自研加载器映射的库根本逃脱 dladdr 视线；且 musl 中 libc.so 本身就是动态链接器。",
    "即便在 musl 宿主内自建双域 Bionic 加载器，仍不得不长期维护 musl 移植版 ART 分支并追赶无穷无尽的第三方 Android APK 生态。因此 ADR-0014 选定了更彻底的反转路径：让整个 Android 应用进程直接原生运行在真实 AOSP Bionic（/system/android/bin/linker64）之上！",
    "因为进程内运行的就是 Android 自己的 Bionic 链接器与真实 AOSP 17 ART，所有棘手的 ELF 与 ABI 特性全部开箱原生生效、零 APK 改写：DT_ANDROID_RELR、压缩 APS2 重定位、进程内 IFUNC、原生 DF_STATIC_TLS、含 __sF 的 OpenBSD stdio、std::__ndk1、WebView 与精确的 tpidr_el0 线程指针。",
    "那么原生 Bionic 进程如何与 OpenHarmony 对话？经由两条清晰的有界边界：其一，oh-kit 用 Bionic 工具链重编了 35 个 OH 客户端子系统（samgr、ipc、wms、rs、mmi、imf、audio、bms、ability），直连 OH 内核 IPC、套接字与 DMA-BUF FD；其二，闭源 musl GPU 驱动（如 D600 的 27 个 Mali 库或 OnePlus Mesa）局限在独立链接命名空间，仅由 349 符号的 musl→Bionic 垫片 libmc 桥接。",
    "我们也坦诚面对工程权衡：oh-kit 目前从 OH 7.0 引入约 1.23 万个 C/C++ 文件和 98 个补丁，每个 OH 大版本刷新 oh-kit 与单颗 SoC 的 GPU 隔离岛都需要真实投入；但维护一年一次的有界 OS 升级，远胜于无止境地为数百万第三方 Android APK 写垫片——ADR-0014 的 S1 阶段将在真机上与 NDK 及 bionic-unit-tests 门禁一并量化实测。",
    // Ch 07 (5)
    "另一个高频问题是图形性能：Android 期望 SurfaceFlinger，OpenHarmony 使用 RenderService，难道每帧都要拷贝几兆像素吗？答案是：零字节像素拷贝。",
    "在 ARM64 Linux 底层，Android 的 AHardwareBuffer 与 OpenHarmony 的 OH_NativeBuffer 本质上都是指向同一块内核 DMA-BUF 物理 GPU 显存的轻量描述符。",
    "观察屏幕中央旋转的三槽位交换链环：当 OH RenderService 正在把 1 号槽位扫描输出到物理屏幕时，Android HWUI RenderThread、Unity Vulkan 游戏或 Chromium Viz 合成器正在 GPU 显存里直接绘制 3 号槽位的下一帧。",
    "GPU 命令提交后，Android 交出一个 Linux SyncFence 文件描述符。Westlake 双面 ANativeWindow 适配器转换格式枚举，将该缓冲句柄与栅栏原封不动交给 OHNativeWindow，由 RenderService 在硬件侧等待栅栏后精准按 VSync 上屏。",
    "这里同样贯彻双面工程纪律：libnativewindow、libEGL、libGLESv3 与 libvulkan 上表面严格遵守 Android 15 NDK 语义（含栅栏 FD 所有权与槽位边界），下表面对接 OH 图形栈。你可以随时在画面上切换 HWUI、Vulkan 和 WebView！",
    // Ch 08 (5)
    "Android 应用深度依赖 Binder IPC——不仅用于系统服务，还用于多进程组件、ContentProvider、PendingIntent 以及 Google Play 服务。但 OpenHarmony 内核并不向应用开放 /dev/binder。",
    "Westlake 先通过基于 Linux AF_UNIX 的 SocketBinder 验证了完整跨应用 Binder 语义——包括 oneway 保序、回调线程、经 SCM_RIGHTS 传递的 F_SEAL_SHRINK 封印 memfd 与 2,000 次压测。在 ADR-0014 下，libbinder 底层传输直接经 Bionic oh-kit 内的 liboh_binder_transport 切到 OH IPC，Parcel、BpBinder 与 Java 层原封不动。",
    "为什么内核级传输鉴权如此关键？F_SEAL_SHRINK 封印防止对端在读取中途截断共享内存触发 SIGBUS；而直接从 OH IPC 的 IPCSkeleton::GetCallingUid 读取调用方身份，确保 Binder.getCallingUid() 永远代表内核强制的真实包 UID，绝不轻信自报。",
    "在同一安全底座上，ADR-0001、ADR-0002 与 ADR-0014 同时承载 OH AppMgr 托管的多进程兄弟模型以及按硬件匹配的两条 Play 服务路线：轨道 A 在刷入 OH 的原认证安卓手机（OnePlus 6 / Nord N30 / 8T）上运行 GrapheneOS 式沙箱化官方 Play（实测无需手工 GSF 注册即获 uncertified_status=1）；轨道 B 则为 D600 等未认证原生 OH 板卡提供共享进程 Apache 2.0 microG。",
    "通过 Play 商店或 Aurora 安装应用时，非特权商店把 APK 分包写入 PackageInstaller 会话并在确认前关闭写 FD，交由补丁版 OH BMS 与 libapk_installer 校验真实 v2/v3 签名证书，逐字节原样保存 base.apk（零宿主 HAP 克隆），原生登记为 BundleType::APP_ANDROID 并即刻在桌面就绪。",
    // Ch 09 (5)
    "资深工程师一定会追问长期维护问题：当 OpenHarmony 从 6.1 升级到 7.0，或 Android 从 15 迈向 17 时，是不是每次升级都会把一切打碎？",
    "来看一组实测数据：对比 OpenHarmony 6.1 与 7.0，Westlake 链接的 48 个 OH 宿主固件库中，有 28 个移除了导出 C++ 符号，42 个发生了符号集变动，还伴随 SceneBoard 窗口与前台超时策略变化。也就是说，OpenHarmony 固件自身的变动其实比 Android 升级更剧烈！",
    "ADR-0014 收敛后的解法是清晰的双边界隔离：在底边界，OH 私有 C++ innerkit 变动被完全吸收在 Bionic oh-kit、有界 libmc GPU 隔离岛与 38 个镜像 OH 补丁之内，并由 CI 固件 ABI 清单与行为线探针守卫，宿主变动永不波及 Android 应用。",
    "在顶边界，Android 提供了极强的向后兼容保障。Android 16 与 17 的多数破坏性变更——例如取消大屏自适应缩放豁免、Safer Native DCL 只读 .so 要求与本地网络权限——都通过 CompatChanges 绑定在 targetSdkVersion 上，存量 API 35 应用不受影响。",
    "那么在 ADR-0014 下升级到 Android 17 实际发生了什么？收敛直接引入 Soong 原生构建的 AOSP 17 r1 与原生 Bionic ART（仅 3 个微小补丁），天然具备 LIBC_36、LIBC_37 与 Safer Native DCL 只读库支持；同时对外上报 SDK_INT 37 仍以 API 37 Google 流程和 D600 大屏缩放实测为门禁，确保存量应用零回退。",
    // Ch 10 (6)
    "最后一章回答决定平台能否真正量产的问题：市面上有数百万个 Android APK，我们如何不靠人工扫测百万应用，就能有底气在 OpenHarmony 7.0 上交付 Westlake？",
    "秘诀与 Google 发布新版 Android、Valve 维护 Proton 一脉相承：验证有限的平台契约，并结合真实应用旅程度量。百万 APK 共同依赖的只是约 1,300 个 Bionic 符号、15 个 NDK 库、ART、CTS 语义与十余个主流引擎。",
    "ADR-0010 基于 westlake-harness 将契约门禁与真实应用旅程统一为四层金字塔：第 1 层在 CI 中运行 NDK 导出与 sysconf 门禁、OH 符号+行为宿主探针以及扩展静态扫描器；第 2 层按性价比在真机依次跑通 Khronos dEQP、libcore、精选共享库 bionic-unit-tests、ADR-0012 安全红队和定向 CTS。",
    "第 3 层依据 HK1000 活跃失败聚类抽样，每次构建快速覆盖 UI 引擎、Google 登录、外部支付、PairIP、加固壳与自定义加载器；第 4 层则保持按难度矩阵排序的 HK1000 真实功能旅程，并与原生 Android 15 参考机对标，作为核心产品兼容指标。",
    "粘合整座金字塔的是强制执行的“缺陷到契约棘轮”：只要第 3 或第 4 层有真实应用暴露缺陷，绝不打一次性应用补丁，而是把根因转化为第 1 或第 2 层的永久自动化契约探针，一次性封死所有未来 APK 的同类问题。",
    "将 ADR-0014 的原生 Bionic AOSP 17 进程、oh-kit 与窄 libmc GPU 隔离岛，同原生 BMS APP_ANDROID 安装与常驻 zygote-x 隔离结合，再配以 OH IPC Binder、按硬件匹配的双轨 Play 方案以及 ADR-0010 契约+旅程双轮验证——在 OpenHarmony 上原生运行未修改的 64 位 Android 应用，由此成为一套严谨、可长期演进的系统工程。感谢观看，欢迎随时跳转任意章节或动手体验交互实验！"
  ]
};
