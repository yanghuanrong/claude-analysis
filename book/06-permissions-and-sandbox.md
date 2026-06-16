# 第 6 章：Permission 不是弹窗，Sandbox 不是补丁，而是 agent 的边界架构

做到第五章的时候，很多人都会有一种非常自然的乐观。

主循环已经立起来了。  
Tool 协议也已经立起来了。  
能力接入、结果回流、任务推进，看起来都开始像一个 serious agent runtime 了。

但这恰恰也是最容易产生错觉的时刻。

因为前面几章解决的，本质上还是“系统怎样工作”的问题。第六章要面对的，则是另一件更残酷也更现实的事：

这个系统一旦真的拥有了现实执行力，它凭什么还能被交付、被信任、被组织接受。

到了这里，Claude Code 已经不再只是要证明自己会推进任务、会调能力，而是必须回答：

这些能力一旦碰到真实世界，边界在哪里。  
谁在表达授权。  
谁在落实限制。  
如果授权和限制脱节了，系统还能不能算受控。

这一章就是围绕这个问题展开的。因此，从一开始就必须先打掉一个误解：

Permission 不是“做危险动作前问一下”。  
Sandbox 不是“快上线时再补一个隔离层”。  
它们在 Claude Code 里都不是边角功能，而是 runtime 的边界架构。

如果这一层不成立，前面那些漂亮的主循环、工具系统、UI 控制台，最后都会变成一种很危险的幻觉：系统看起来很聪明，也看起来很受控，但它不一定真的配得上被托付。

## 商用场景里，这一层真正解决的不是安全感，而是可交付性

很多产品第一次谈权限时，往往是在谈风险感知。它们真正想解决的，其实是：用户别害怕，系统要做事之前会先问你。

这种想法当然有它的价值，但它还是太表层了。

商用 agent 面对的核心问题，并不只是“让用户感觉安全”，而是“让系统真的可交付”。这两者差别非常大。

感觉安全，重点在交互表达。  
可交付，重点在运行时兑现。

对于一个真正在本地环境、文件系统、命令执行、网络访问上拥有现实能力的 agent 来说，组织和用户最终看重的，不是它有没有礼貌地问过，而是：

它被允许了什么。  
它实际上又只能做到哪里。  
这两件事之间有没有一条可信的 runtime 链路。

如果没有这条链路，系统就很容易掉进一种很糟糕的状态：界面上看起来已经有权限机制了，实际上执行层并没有被同等强度地约束。这样得到的不是安全，而是一种会消耗信任的伪安全。

Claude Code 这一层最重要的价值，就在于它没有把权限当成“信号灯”，而是把它做成了边界制度。用户表达的授权、系统内部的 permission mode、规则系统、自动模式下的分类判断、最终的沙箱配置与网络/文件限制，全都必须沿着同一条运行时链路彼此对齐。

这才叫可交付。

## 最危险的断裂，往往出现在“授权”和“约束”脱节的地方

很多团队在这里最容易犯的错误，不是完全没有权限系统，而是只做了一半。

他们会做一个确认框，会记录用户这次点了允许，也会在设置里加一些默认许可选项。看起来这些都很合理，但只要你继续往里问一句：“那系统实际最多能做到哪里？”问题就开始暴露。

这正是第六章最关键的切口。

因为授权和约束其实是两件完全不同的事。

授权解决的是：用户同意了什么。  
约束解决的是：系统实际上还能碰到什么。

如果这两件事没有被同一套 runtime 架构压到一起，系统很快就会发生一种特别危险的错位：

用户以为自己授权的是某个具体范围。  
系统实际执行时，却可能拥有更松的边界。

或者反过来：

系统明明已经得到了授权，真正执行时却没有可靠的运行时机制去落实那个范围，于是权限决定最终只是停留在产品语义上，并没有变成操作边界。

这种错位为什么这么致命？

因为它会直接摧毁产品可信性。用户不怕系统偶尔慢一点，也不怕系统偶尔做错一步，用户最怕的是他以为自己在控制边界，但实际上系统内部并没有真正确保边界存在。

所以这一层不用这套设计，最容易先死的地方不是“安全做得不够全面”，而是“授权语义和执行约束已经分家了”。一旦分家，整个系统哪怕功能再强，也很难真正进入商用信任区。

## Claude Code 先做的第一件事，是把 Permission 和 Sandbox 当成两种不同问题来处理

这里是整章最重要的第一个判断。

很多系统之所以越做越乱，是因为它们始终把 Permission 和 Sandbox 当成同一件事的不同 UI 形态。仿佛一个是弹窗，一个是设置页，本质上都叫“权限”。

Claude Code 不是这么看的。

从源码结构上就能看出来，它把两者明确拆开了：

`source/utils/permissions/permissions.ts` 在处理 permission 语义、规则、模式、决策与更新。  
`source/utils/sandbox/sandbox-adapter.ts` 在处理文件系统、网络、可写路径、denyWrite、allowRead、proxy、平台支持和真正的隔离运行时。  

这两个层面分别在回答两件完全不同的事。

Permission 在回答：这次操作从系统协作语义上被允许到什么程度。  
Sandbox 在回答：这次操作从执行现实上最多能碰到什么范围。

这看起来像一句概念话，但源码里其实落得很具体。

`types/permissions.ts` 里把 `PermissionMode`、`PermissionBehavior`、`PermissionRule`、`PermissionDecision` 这些东西全部做成了独立类型体系。`allow`、`deny`、`ask` 不是 UI 状态，而是 agent runtime 对一次操作的协作裁决结果。再加上 `default`、`acceptEdits`、`bypassPermissions`、`dontAsk`、`plan`、`auto` 这些 mode，Claude Code 等于是在系统内部先建立了一套“授权语义语言”。

而 `sandbox-adapter.ts` 完全是另一种画风。它不关心用户是怎么点按钮的，它关心的是：允许写哪些路径，拒绝写哪些路径，哪些网络域名能出去，是否允许 Unix socket、本地绑定、代理端口，当前平台是否支持，设置变更后如何刷新运行时 config。

这说明 Claude Code 的第一步不是“把安全做多一点”，而是先在架构上承认：授权语义和执行边界不是一回事，必须分开建模。

这是成熟系统的起点。因为只要你不先把这两件事拆开，后面所有所谓的安全治理都会不可避免地混淆。

## Permission 在 Claude Code 里治理的，不是按钮，而是协作语义

我们先只看 Permission 这一半。

`permissions.ts` 真正做的事情，并不是“有没有弹窗”。它在做的是：把一次工具使用，翻译成一段可被系统裁决的协作语义。

你看 `hasPermissionsToUseTool(...)` 这一条链，会发现 Claude Code 先后会过很多层：

先看 deny rule。  
再看 ask rule。  
再进入 tool 自己的 `checkPermissions()`。  
再判断 safety check 是否 bypass-immune。  
再看当前 `toolPermissionContext.mode`。  
再决定是不是走 `allow`、`deny`、`ask`，以及背后的 `decisionReason` 究竟来自 rule、mode、hook、classifier、asyncAgent 还是别的来源。

这里最值得前端工程师注意的，是 Permission 决策从头到尾都不是“二元开关”。它是一次带来源、带上下文、带理由的语义裁决。

同一个工具，在不同模式下语义是完全不同的。  
同一个工具，在不同 rule 命中下语义也不同。  
同一个工具，在 auto mode 与 headless/async agent 中，又会落入不同路径。

比如源码里有一段特别说明问题的逻辑：如果当前是 `dontAsk`，那么本来应该 `ask` 的操作会被直接转成 `deny`；如果是 `bypassPermissions` 或 plan mode 下的 bypass 继承，则某些操作会直接 `allow`；但即便在 bypass 里，某些 `safetyCheck` 和 content-specific ask rule 仍然是 bypass-immune，必须继续 ask。

这个细节特别重要，因为它说明 Claude Code 并不是把 permission mode 当成“方便切换的 UI 选项”，而是把它当成 runtime 的协作宪法。每种 mode 定义的不是页面显示，而是系统对“授权应该如何解释”的不同立场。

这就是 Permission 真正在治理的东西：不是弹窗，而是人与 agent 协作时的许可语义。

## 这套 Permission 为什么不是纸面规则，而是活在主执行链里的

如果 Permission 只是规则表，它仍然可能停留在配置层。Claude Code 更进一步的地方，在于这些 permission 语义是活在执行链里的。

这件事最能在 `source/services/tools/toolExecution.ts` 里看清楚。

工具输入通过 schema 校验以后，并不会立刻执行。系统先会进入 `resolveHookPermissionDecision(...)`，把 hook 结果、tool-specific permission 结果、`canUseTool`、classifier、permission mode、decision reason 这一整套东西收束成一个统一的 `permissionDecision`。

Permission 决策并不是某个外围模块给一个标记，然后执行层“参考一下”。它本身就是工具执行的前置阶段，而且会直接决定：

这次 tool use 是 allow、deny，还是 ask。  
如果 deny，要不要生成 hook_permission_decision、tool_result error、以及怎样的用户可见文本。  
如果 ask，是否带有 content blocks、updatedInput、pending classifier check。  
如果 allow，是否要把 updatedInput 带进真正执行阶段。  

这说明 Permission 在 Claude Code 里不是“执行前的一次礼貌询问”，而是执行链里一个拥有结果形状、错误形状和继续形状的正式阶段。

更关键的是，Permission 的结果不会止步于 UI。它会进入 telemetry、进入 transcript、进入 tool_decision event，甚至会影响 auto mode 下 denial tracking 的累积与 fallback-to-prompting。

到了这里，事情已经不是“做了权限”这么简单，而是整个系统都在围绕权限决策继续运转。

这正是第六章要讲透的地方：Permission 在 Claude Code 里不是一个前置提示，而是 runtime 对协作边界的正式解释器。

## Sandbox 在 Claude Code 里解决的，则是“即使允许了，也不能无限制地做”

现在再看另一半：Sandbox。

如果说 Permission 在问“这次操作从协作语义上被允许了吗”，那么 Sandbox 问的就是：“即使允许了，这次操作物理上、运行时上到底还能碰到什么。”

`source/utils/sandbox/sandbox-adapter.ts` 很能说明这层不是补丁。这个文件的核心工作，不是显示提示，而是把 Claude Code 自己的 settings、permission 规则、工作目录、managed policy、网络域名限制、可写路径、denyWrite、allowRead、Unix socket、本地绑定这些东西，转换成真正的 `SandboxRuntimeConfig`。

这意味着什么？

意味着 Sandbox 不是写在文案里的边界，而是被编译成运行时隔离配置的边界。

比如：

`convertToSandboxRuntimeConfig(...)` 会从 permission 规则里抽出 WebFetch 允许的域名、文件读写范围；  
它会把 settings 文件、`.claude/skills`、危险的 bare git repo 文件列入 denyWrite；  
它会把工作树主仓库路径、附加目录、managed domain policy 一起折进真实 sandbox config；  
`wrapWithSandbox(...)` 则不是口头上说“现在处于沙箱”，而是调用底层 sandbox runtime 去真的包裹命令执行。  

这一整套事情的意思很清楚：Sandbox 在 Claude Code 里不是安全宣传，而是执行边界的兑现器。

这也是为什么这里要强调它不是补丁。补丁式的做法，是先有执行，再想办法别出事。Claude Code 的做法是：执行本身就是被边界定义过的。以什么文件权限、什么网络范围、什么策略状态去执行，本身就是执行语义的一部分。

## 为什么 Claude Code 没有把沙箱当成“全有或全无”，而是把它做成边界体系的一层

还有一个非常值得学的地方是：Claude Code 并没有把 sandbox 理解成“要么全开，要么全关”的二元状态。

这一点在 `shouldUseSandbox(...)` 和相关 Bash/PowerShell 逻辑里特别明显。系统默认立场是：只要 sandboxing enabled，就尽量让命令在沙箱里跑。只有在特定条件下，例如明确 `dangerouslyDisableSandbox` 且策略允许，或者命中某些 excluded commands，它才会脱离沙箱。

但请注意，这里的“脱离沙箱”也不是简单放飞。它仍然要经过 permission 链路。源码里甚至有一句注释非常值得反复读：excludedCommands 是用户便利特性，不是安全边界；真正的安全控制仍然是 sandbox permission system。

这句话其实把 Claude Code 的设计哲学说透了。

它没有把某一种机制神化成全部安全来源。  
它也没有把某一种机制失效就理解成整个安全体系失效。  
它做的是分层边界。

Permission 负责协作裁决。  
Sandbox 负责执行约束。  
某些策略还会叠加 classifier、managed policy、dangerous rule stripping。  

一层失守，不代表所有层都失守；一层放宽，也不意味着其他层自动消失。

这就是为什么它比“做个弹窗 + 做个沙箱开关”成熟得多。它真正长出来的是边界体系，而不是单点保护。

## Auto mode 的真正难点，也是在这里被讲透：不是自动化，而是自动化还能保持边界

第六章还有一块特别值得讲透的，是 auto mode。

因为很多人一听自动模式，第一反应是效率更高、用户打断更少、系统更自主。但从运行时角度看，auto mode 真正最难的地方根本不是自动，而是：

当系统更少依赖实时人工确认时，边界还能不能继续成立。

Claude Code 对这个问题的处理相当有代表性。

一方面，`types/permissions.ts` 里把 `auto` 作为一个明确的 permission mode；另一方面，`permissions.ts` 和 `permissionSetup.ts` 又做了大量配套约束，例如：

auto mode 下会进入 classifier 决策，而不是默认放行；  
某些 PowerShell 路径在 auto mode 下仍要求显式交互；  
dangerous bash / PowerShell allow rules 在进入 auto mode 时会被识别并剥离；  
Agent allow rule 也会被视作危险，因为它会让 sub-agent spawn 绕过 classifier。  

这说明 Claude Code 对 auto mode 的理解很成熟：自动模式不是“减少确认”，而是“在减少确认的同时，引入另一套能保持边界的运行时裁决机制”。

这也是很多团队最容易做错的地方。很多人把 auto mode 做成“少问用户一点”，结果实际上是把系统从边界架构里放了出来。Claude Code 正好相反，它把 auto mode 设计成一种新的边界协商方式，而不是边界消失。

这才是 serious agent 真正该有的自动化观。

## 这一整套实现背后的设计思想，是把边界当成能力定义的一部分

现在我们可以把第六章真正的设计思想提出来了。

Claude Code 最值得学的，不是它“做了权限系统”，也不是它“接了一个 sandbox runtime”，而是它从结构上承认了一件很多团队不愿意承认的事：

强能力如果没有边界定义，就还不是成熟能力。

也就是说，能力不是“能做什么”这么简单。  
能力还包括“被允许到什么程度”、“最多能做到哪里”、“在什么条件下会被拒绝”、“脱离默认边界需要满足什么前提”。  

这件事一旦想清楚，Permission 和 Sandbox 的位置就会一下子变得非常清楚。

Permission 不是体验层。它定义的是协作语义边界。  
Sandbox 不是安全外壳。它定义的是执行现实边界。  

两者合起来，才构成一个可托付 agent 对现实世界的真正接触方式。

也正因为如此，Claude Code 并没有把边界治理放到最后一层去“补上”。它让这套边界从 tool permission、mode、rule、classifier 一路贯通到 sandbox config、network restriction 和 filesystem restriction。边界不是附加给能力的，而是和能力一起出生的。

这就是成熟架构和后补架构的本质区别。

## 这一层真正落地时，边界应该怎样被架构化

如果要做一个可商用 agent，第六章给出的最大提醒不是“安全很重要”，而是“边界必须先被架构化”。

更合适的落地方式，是先把 Permission 和执行限制明确拆开。Permission 处理的是用户与系统的许可关系，Sandbox 或等价执行约束处理的是系统与现实世界的操作边界。两者必须分开建模，再在运行时重新接上。

在这个前提下，`permission mode` 也不能只是一个 UI 选项。每个 mode 都应该改变系统如何解释 `allow / ask / deny`，以及哪些 safety check 仍然不可绕过。换句话说，mode 是 runtime 语义，而不是展示文案。

所有需要真实执行的能力，都应该先经过统一 `permission decision` 链，再进入执行层。不要让各个工具自己随意弹框、自己决定是否放行，这样一开始看起来灵活，后面一定碎。与此相连的，是执行边界必须真实落到运行时配置，而不是只留在产品设置里。哪些路径能读、哪些路径能写、哪些域名能访问、哪些平台支持隔离、配置变更后如何刷新，这些都必须可执行，不只是可描述。

最后，自动模式一定要重新定义边界，而不是默认减少边界。人工确认次数可以减少，但边界强度不能减少。该用 classifier 的地方要用 classifier，该剥离危险规则的地方要剥离，该 `fail closed` 的地方要 `fail closed`。

如果能这样落地，最后做出来的就不是一个“看起来很谨慎”的 agent，而是一个真正把边界作为 runtime 一部分来对待的 agent。

## 本章结语

第六章讲到最后，最值得留下来的不是某个 permission mode 名字，也不是某个 sandbox 配置字段。

真正值得留下来的，是这个判断：

对于 serious agent 来说，边界不是保护壳，而是系统定义的一部分。

系统允许什么，是 Permission 在定义。  
系统实际上最多能做到哪里，是 Sandbox 在定义。  
两者如果没有一起进入 runtime，系统就还没有真正长成可交付的形状。

Claude Code 的成熟之处，不在于它“很重视安全”，而在于它从架构上明白：一个能碰真实世界的 agent，若边界不是内生结构，它的能力越强，离商用就反而越远。

## 源码锚点

- `source/utils/permissions/permissions.ts`
  - 适合回看 permission rule、mode、decision 和更新语义如何被集中处理。

- `source/utils/permissions/PermissionMode.ts`
  - 适合回看权限模式为什么是 runtime 语义，而不只是 UI 选项。

- `source/services/tools/toolExecution.ts`
  - 适合回看工具执行前的权限检查、拒绝回流和错误结果如何进入统一链路。

- `source/tools/BashTool/bashPermissions.ts`
  - 适合回看高风险 shell 能力如何做命令级判断、分类和权限提示。

- `source/utils/sandbox/sandbox-adapter.ts`
  - 适合回看 settings、工作目录、网络、读写路径与平台能力如何被转换成真实 sandbox 配置。

- `source/entrypoints/sandboxTypes.ts`
  - 适合回看 sandbox 运行形态和隔离边界在入口层如何被类型化。
