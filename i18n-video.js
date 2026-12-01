/* ==========================================================================
   Westlake Interactive Video — Complete Chinese i18n (Chapters, Quizzes, 56 Cues)
   ========================================================================== */
window.WL_VIDEO_ZH = {
  chapters: {
    ch01: { short: "为何可行", title: "不靠虚拟机在 OpenHarmony 上运行 Android 应用为何可行" },
    ch02: { short: "共享与桥接", title: "底层已原生共享的部分 vs 必须桥接的用户态差异" },
    ch03: { short: "六层架构栈", title: "深入单个进程：六层完整架构栈" },
    ch04: { short: "点击到首帧", title: "一次点击的生命历程：启动、隔离与所有权模型 (ADR-0008 + ADR-0012)" },
    ch05: { short: "Bionic vs musl", title: "字节级内存冲突：为什么 Bionic 与 musl 会破坏内存" },
    ch06: { short: "双域 ABI 边界", title: "确定性隔离：双域 Bionic 加载器 (ADR-0011)" },
    ch07: { short: "零拷贝 GPU", title: "零拷贝图形管线：Android 画面如何 120 FPS 直达 OH 屏幕" },
    ch08: { short: "SocketBinder", title: "没有 /dev/binder 的 Binder：SocketBinder、Play 服务与安装会话" },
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
    "abi-fix": "✓ 双域桥接修复",
    "d-preload": "LD_PRELOAD 猜测",
    "d-dual": "ADR-0011 双域模式",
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
    "第 4 层是 Westlake 的 OS 级桥接：负责孵化受管 ART 进程的 appspawn-x、承载跨进程 Binder IPC 的 SocketBinder，以及把 Android 生命周期和窗口直连到 OH 的版本化薄宿主适配器。",
    "第 3 层是原生兼容的核心：ADR-0011 提出的双域 Bionic ABI 边界，将进程内 ARM64 Bionic ELF 加载器、经构建门禁校验的 Bionic C 桥接层和严格双面 NDK 适配器合为一体。",
    "第 2 层是面向 OpenHarmony 编译的真实 Android 15 ART（解释器、JIT、GC、libcore 与含 HWUI/Skia 的框架）。最顶层第 1 层则是完全未修改的 Android APK：DEX 字节码、二进制资源和预编译 ARM64 原生共享库。",
    "请注意最关键的设计属性：在 OpenHarmony 眼中，它就是一个拥有独立 UID、AccessToken 和主窗口会话的标准受管进程；在 APK 眼中，它就是原生 Android 15 环境。",
    // Ch 04 (6)
    "让我们逐毫秒追踪用户点击 OpenHarmony 桌面 Android 图标的全过程。依据 ADR-0008 与 ADR-0012，APK 通过轻量托管 HAP 存根注册到 OH BundleManager，从而获得真实内核 UID 与 OH AccessToken。",
    "点击图标后，OH AppMgr 通过专用 ART 运行时分支向单权威根守护进程 appspawn-x 发起孵化请求（淘汰测试板上会与仓颉应用冲突的 CJAppSpawn 快捷路径）。信任第一铁律：appspawn-x 通过内核 SO_PEERCRED 严验对端为 OH foundation。",
    "接着，appspawn-x 从 Root 只读注册表读取声明式 JSON 记录——没有每应用一个守护进程、没有路由跳板、没有动态生成的 Shell 脚本。单一注册表掌控校验后的 APK 路径、签名证书、辅助进程声明与权限清单。",
    "appspawn-x fork 出子进程，并在任何应用代码运行之前施加全部隔离防线：隐藏其它应用存储的私有挂载命名空间、OH AccessToken、PR_SET_NO_NEW_PRIVS、降权至应用 UID 及按清单裁剪的属组、以及基于 OH 基线的原生 seccomp 过滤。",
    "请看 ADR-0012 的文件系统所有权防线：APEX 式签名运行时模块、声明式注册表和已安装 APK 全部归 Root 所有、对应用只读；应用私有数据（数据库、配置、日志）归应用 UID 0700 独占，Root 绝不在其中执行任何代码。",
    "完全降权后，ART 启动并回调 OH AppMgr 完成 AttachApplication，获颁真实 OH 窗口会话令牌。Android DecorView 通过 ISession::Connect 直连 SceneSessionManager，焦点、触控、输入法、任务切换与首帧 VSync 全由 OpenHarmony 原生承载。",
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
    "ADR-0011 提出了以 Spike 数据驱动的双域加载架构（并与构建期导入重命名做实测对照）：OpenHarmony 的 ld-musl 永不加载或重定位 Android 共享库；OH 框架与 ART 留在零 LD_PRELOAD 开销的 musl 域，所有 Android .so 专属由进程内 Bionic 加载器 libwl_bionic_loader 接管。",
    "掌控 Bionic 加载器后，Android ELF 特性得以原生支持：从只读 APK 直接页对齐 mmap、DT_ANDROID_RELR、压缩 APS2 重定位、无 fork() 进程内 IFUNC 解析、跳过 0/-1 空 INIT_ARRAY 以及免疫混淆段头。",
    "跨两个域的所有共享进程资源保持严格一致：pthread_create 委托 OH musl 共享唯一内核 TID；动态 TLS 使用 TLSDESC DTV，静态 DF_STATIC_TLS 从语料实测大小的区域切分；互斥锁与条件变量移植 AOSP 15 纯 futex 代码；stdio 运行 OpenBSD stdio；environ 等全局变量单实例共享；errno 别名 musl；信号通过 ART 线程局部 sigchain 在栈上安全转换。",
    "更重要的是，一致性由构建期门禁和上游单测共同守卫：CI 解析全部 Android NDK map 文件，编译针对 OH musl 的结构体与 sysconf 常量对齐矩阵，并在 Android 域内运行精选 AOSP bionic-unit-tests 套件。",
    // Ch 07 (5)
    "另一个高频问题是图形性能：Android 期望 SurfaceFlinger，OpenHarmony 使用 RenderService，难道每帧都要拷贝几兆像素吗？答案是：零字节像素拷贝。",
    "在 ARM64 Linux 底层，Android 的 AHardwareBuffer 与 OpenHarmony 的 OH_NativeBuffer 本质上都是指向同一块内核 DMA-BUF 物理 GPU 显存的轻量描述符。",
    "观察屏幕中央旋转的三槽位交换链环：当 OH RenderService 正在把 1 号槽位扫描输出到物理屏幕时，Android HWUI RenderThread、Unity Vulkan 游戏或 Chromium Viz 合成器正在 GPU 显存里直接绘制 3 号槽位的下一帧。",
    "GPU 命令提交后，Android 交出一个 Linux SyncFence 文件描述符。Westlake 双面 ANativeWindow 适配器转换格式枚举，将该缓冲句柄与栅栏原封不动交给 OHNativeWindow，由 RenderService 在硬件侧等待栅栏后精准按 VSync 上屏。",
    "这里同样贯彻双面工程纪律：libnativewindow、libEGL、libGLESv3 与 libvulkan 上表面严格遵守 Android 15 NDK 语义（含栅栏 FD 所有权与槽位边界），下表面对接 OH 图形栈。你可以随时在画面上切换 HWUI、Vulkan 和 WebView！",
    // Ch 08 (5)
    "Android 应用深度依赖 Binder IPC——不仅用于系统服务，还用于多进程组件、ContentProvider、PendingIntent 以及 Google Play 服务。但 OpenHarmony 内核并不向应用开放 /dev/binder。",
    "Westlake 用 SocketBinder 破局：在标准 Linux AF_UNIX 套接字上实现 Android IBinder 与 Parcel 线协议。传输大型 SQLite CursorWindow 或共享缓冲时，通过带 F_SEAL_SHRINK 封印的 memfd 经内核 sendmsg 与 SCM_RIGHTS 直接传递文件描述符。",
    "为什么封印与内核凭据校验如此关键？F_SEAL_SHRINK 防止对端截断共享内存引发 SIGBUS 崩溃；而内核 SO_PEERCRED 配合 appspawn-x 的 Root 注册表，保证 Binder.getCallingUid() 永远代表真实的内核鉴权身份，绝不轻信客户端自报。",
    "同一套 SocketBinder 承载了三大能力：ADR-0001 的共享 Google Play 服务进程、ADR-0002 与 ADR-0008 下由 AppMgr 托管的兄弟辅助与隔离进程（使 :phoenix 等重启进程在主 UI 退出后存活，强行停止时统一退出），以及 ADR-0006 的非特权商店安装会话。",
    "安装应用时，非特权 Play 商店把 APK 分包写入会话，验证前关闭全部写 FD，再将只读 FD 交给 Root 的 westlake_installd。installd 校验 v2/v3 签名链，原子写入只读版本目录、注册 OH 存根并提交注册表，使新装应用首次点击即可启动。",
    // Ch 09 (5)
    "资深工程师一定会追问长期维护问题：当 OpenHarmony 从 6.1 升级到 7.0，或 Android 从 15 迈向 17 时，是不是每次升级都会把一切打碎？",
    "来看一组实测数据：对比 OpenHarmony 6.1 与 7.0，Westlake 链接的 48 个 OH 宿主固件库中，有 28 个移除了导出 C++ 符号，42 个发生了符号集变动，还伴随 SceneBoard 窗口与前台超时策略变化。也就是说，OpenHarmony 固件自身的变动其实比 Android 升级更剧烈！",
    "Westlake 的架构解法是双边界隔离：在底边界，把 OH 私有 C++ innerkit 严格关进按版本打标（oh61 / oh70）的薄 C 宿主适配器里，并在 CI 中校验固件 ABI 清单与行为探针——宿主变动止步于此，永不波及 Android 应用。",
    "在顶边界，Android 提供了极强的向后兼容保障。Android 16 与 17 的多数破坏性变更——例如取消大屏自适应缩放豁免、Safer Native DCL 只读 .so 要求与本地网络权限——都通过 CompatChanges 绑定在 targetSdkVersion 上，存量 API 35 应用不受影响。",
    "那么升级到 Android 17 真正需要改动什么？Bionic 仅在 LIBC_36 与 LIBC_37 增量新增极少数符号与 16 KB 页大小支持，ADR-0011 门禁自动覆盖；而且因为硬性兼容门槛是 minSdkVersion 而非 targetSdkVersion，ADR-0013 按语料 minSdk 遥测按需启动 AOSP 升级，把工作量干净收敛在 Westlake 内部。",
    // Ch 10 (6)
    "最后一章回答决定平台能否真正量产的问题：市面上有数百万个 Android APK，我们如何不靠人工扫测百万应用，就能有底气在 OpenHarmony 7.0 上交付 Westlake？",
    "秘诀与 Google 发布新版 Android、Valve 维护 Proton 一脉相承：验证有限的平台契约，并结合真实应用旅程度量。百万 APK 共同依赖的只是约 1,300 个 Bionic 符号、15 个 NDK 库、ART、CTS 语义与十余个主流引擎。",
    "ADR-0010 基于 westlake-harness 将契约门禁与真实应用旅程统一为四层金字塔：第 1 层在 CI 中运行 NDK 导出与 sysconf 门禁、OH 符号+行为宿主探针以及扩展静态扫描器；第 2 层按性价比在真机依次跑通 Khronos dEQP、libcore、精选共享库 bionic-unit-tests、ADR-0012 安全红队和定向 CTS。",
    "第 3 层依据 HK1000 活跃失败聚类抽样，每次构建快速覆盖 UI 引擎、Google 登录、外部支付、PairIP、加固壳与自定义加载器；第 4 层则保持按难度矩阵排序的 HK1000 真实功能旅程，并与原生 Android 15 参考机对标，作为核心产品兼容指标。",
    "粘合整座金字塔的是强制执行的“缺陷到契约棘轮”：只要第 3 或第 4 层有真实应用暴露缺陷，绝不打一次性应用补丁，而是把根因转化为第 1 或第 2 层的永久自动化契约探针，一次性封死所有未来 APK 的同类问题。",
    "将 ADR-0011 分阶段双域 Bionic 加载与 ADR-0012 单权威权限隔离结合，再配上版本化 OH 7.0 宿主适配器、ADR-0013 数据驱动的 Android 17 策略以及 ADR-0010 契约+旅程双轮验证——在 OpenHarmony 上原生运行未修改的 64 位 Android 应用，由此成为一套严谨、可长期演进的系统工程。感谢观看，欢迎随时跳转任意章节或动手体验交互实验！"
  ]
};
