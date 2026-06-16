# 第 16 章：Agent 不是写完就行，Claude Code 这样的产品到底怎么测试

到了这一步，全书还需要处理一块会决定架构链能否真正闭合的问题。

前面十五章已经把 Claude Code 为什么会长成这样的运行时系统讲得差不多了：为什么要有主循环，为什么要有 Tool 协议，为什么权限和 Sandbox 必须进入骨架，为什么要整理上下文、隔离旁路认知、收编外部能力、组织多 agent 协作。

可一旦这些结构真的长出来，另一个问题就会立刻浮上来，而且它并不比前面那些问题轻：

**这样一个长期运行、持续改写文件、会调用工具、会恢复会话、会跨边界扩展的系统，到底怎么证明自己没有悄悄坏掉。**

这就是本章要处理的主题。

所以这一章承担的是主体论证之后的工程闭环：前面先回答“系统为什么必须长成这样”，这里开始回答“系统长成这样之后，团队怎么确认它仍然可信”。

这件事之所以必须单独成章，是因为 agent 产品的测试对象，和普通应用并不相同。普通前端应用当然也要测试，但它更多是在验证某个组件、某个接口、某段状态流是否符合预期。agent 则不同。agent 的真正风险不只是某个函数算错，而是系统在长流程里慢慢失控：

它可能还能回答，但已经不会稳定推进。  
它可能还能推进，但权限链已经开始松动。  
它可能还能恢复，但恢复出来的其实不是同一个工作现场。  
它可能还能继续工作，但 transcript、tool result、compact boundary、sidechain 回流已经不再保持一致。  

到了这里，测试就不再只是质量保证流程的一部分，而会变成 runtime 能否成立的结构性要求。

## 这一层真正解决的，不是“代码有没有 bug”，而是“系统还能不能被托付”

很多团队第一次想 agent 测试时，最自然的反应往往仍然停留在传统工程视角：

- 某个函数有没有返回正确值
- 某个 prompt 是否让模型更稳定
- 某个组件有没有按预期渲染
- 某个工具调用是否成功

这些当然都应该测，但它们还不足以回答 serious agent 最核心的问题。

因为 serious agent 一旦进入真实工作流，真正决定它能不能被交付的，并不是“局部代码是不是大体正确”，而是另一组更重的判断：

- 任务推进语义有没有在长流程里保持一致
- 权限决定有没有真的落实到执行边界
- 恢复之后的状态是不是仍然可继续工作
- compact 之后的 transcript 还能不能支撑重放、审计和恢复
- 外部能力接入后，系统还能不能用同一套协议理解它们
- 多 agent 协作时，主线所有权、回流语义、权限转发有没有走样

从这个角度看，agent 的测试对象其实不是“函数输出”，而是：

**一段任务推进在穿过复杂 runtime 之后，是否仍然保持受控。**

这和普通代码测试的重心已经完全不同了。

## 如果没有这一层，产品最先死在哪里

这类系统最常见的死法，不是“完全没法运行”，而是“演示还行，长期一塌糊涂”。

第一种死法，是只测局部，不测链路。

每个工具单独都能跑。  
每个组件单独都能渲染。  
每个小函数单独都能过。  

可一旦把输入解释、主循环推进、工具执行、权限阻塞、context 整理、transcript 持久化、恢复再进入这些环节串起来，系统就开始出现轻微却致命的偏移。最糟糕的地方在于，这种偏移往往不会立刻炸掉，而会在下一轮、下一个恢复点、下一次 compact 之后才显形。

第二种死法，是只测“会不会做”，不测“做坏了如何回来”。

这类系统最容易在 happy path 上显得非常聪明：任务能开始，工具能调用，文件能修改，结果能生成。可一旦遇到 `max_output_tokens`、413、权限拒绝、远程断连、部分 transcript 写入、恢复途中 metadata 不一致，系统就会暴露出另一个真相：它从来没有被当成一个可恢复、可审计、可重放的运行体来验证过。

第三种死法，是把模型不稳定当成一切问题的来源。

于是团队不断调 prompt、换模型、加 guardrail，却没有看见更深的风险：主循环的推进语义不清、tool result 的持久化决策不稳、resume 时的状态拼装不一致、权限与执行边界已经脱节。这些问题表面上像“模型偶尔不听话”，本质上却是 runtime 本身没有被做成可验证的系统。

第四种死法，是产品上线前才补测试。

这个阶段最常见的念头是：先把东西做出来，后面再补测试、补恢复、补审计、补回放。可对 serious agent 来说，很多结构一旦没有在设计期就为验证留下抓手，后面是补不回来的。没有 transcript 的结构化边界，就很难做稳定回放；没有明确的 transition reason，就很难判断一次继续到底是不是合理；没有 content replacement 的可重建记录，就很难保证 resume 后 prompt cache 仍然稳定。

所以这一章真正要建立的判断是：**agent 的测试不是发布前的清单，而是架构从一开始就必须吸收的一层现实压力。**

## Claude Code 并没有把“测试”做成目录，而是把自己做成了可验证系统

这里有一个很值得慢下来理解的地方。

如果只是在仓库里找 `tests/` 目录，然后期待看到一套显眼的单元测试、集成测试、端到端测试结构，反而会错过 Claude Code 更重要的东西。这个仓库最值得研究的，不是“它有没有一排标准测试文件”，而是：

**它在很多核心结构上，明显是按“将来必须被验证、被回放、被恢复、被审计”这件事来长的。**

先看 `source/services/vcr.ts`。

这个文件几乎把一种 very serious 的工程态度写在了脸上。它并不是简单缓存几次 API 响应，而是把模型交互做成了一种可重放的 fixture 机制：消息输入先做归一化，再做脱敏与路径去环境化，随后用稳定 hash 生成 fixture 文件名；CI 环境下如果 fixture 缺失，还会直接失败，要求显式录制。更关键的是，hydration / dehydration 这套逻辑不是小修饰，而是在维护同一种测试语义：不同机器、不同 cwd、不同 configHome、不同 UUID 和 timestamp，不该让“同一次对话输入”变成不同测试样本。

这背后最值得学的，不是 VCR 这三个字母，而是一种判断：

**模型输出当然有随机性，但产品不能把“随机性存在”当成放弃可验证性的借口。**

Claude Code 的答案是，把模型交互外包的不确定性尽量收回来，压成稳定、可提交、可在 CI 中复用的测试样本。这样测试对象就不再是“实时 API 今天会不会心情好”，而是“给定这次固定的交互样本，runtime 能不能稳定消化它”。

再看 `source/QueryEngine.ts` 和 `source/query.ts`。

前面第四章已经讲过，主循环的意义在于系统终于拥有了“下一步该怎么办”的定义权。到测试这一章，需要再向前推进一步：也正因为推进权被收回到系统里，很多东西才第一次变得可验证。

如果系统没有一条显式主循环，那么“继续还是停止”“恢复属于原轮次还是新阶段”“compact 之后怎样重进”“权限拒绝之后怎样续跑”这些判断都只能分散在各处。那种系统很难测，因为它连自己的推进语义都没有集中表达。Claude Code 则不同：`transition.reason`、`queryTracking`、`contentReplacementState`、`pendingToolUseSummary`、`maxOutputTokensRecoveryCount`、`stopHookActive` 这些字段，都在把一次长流程拆成结构化、可观测、可回放的状态节点。

换句话说，主循环不只是让系统更稳，也让系统第一次真正进入“可验证状态”。

## 结构化 transcript，为什么本身就是一种测试基础设施

这一层如果不单独讲透，就会低估 Claude Code 在会话记录上的工程成熟度。

很多产品也会“记日志”，但 Claude Code 的 transcript 明显不是普通日志思维。`source/types/logs.ts` 里能看到大量专门为了恢复和重建而存在的 entry type：

- `custom-title`
- `ai-title`
- `last-prompt`
- `task-summary`
- `worktree-state`
- `content-replacement`
- `file-history-snapshot`
- `attribution-snapshot`
- `marble-origami-commit`

这些 entry 的共同点在于，它们都不是“给人看着热闹”的附属信息，而是在回答恢复、回放、重建时必须知道什么。只要一个系统把 transcript 做到了这一步，它就已经天然拥有了三种极强的工程能力。

第一种能力，是回放。

系统不再只是“记得聊过什么”，而是能重建当时哪些消息真正进入了任务链、哪些内容被替换成 preview、哪些 compact boundary 改写了历史工作面、哪些 worktree 状态或 plan 文件需要一起补回。

第二种能力，是审计。

因为一段任务推进到底发生过什么，不再只能依靠 UI 记忆或 console 输出，而是能够回到结构化 transcript 里重新拼出当时的运行脉络。

第三种能力，是可测试。

只要 transcript 足够结构化，团队就可以围绕它构造一类非常重要的验证：给定某个固定的历史会话，系统能不能稳定恢复出一致的运行状态；给定某个 compact boundary，resume 之后的消息投影是不是仍然符合预期；给定某些 replacement record，tool result 的重建是否仍然和原会话一致。

这类测试在普通应用里并不常见，但在 serious agent 里几乎是刚需。因为一旦产品开始承接真实工作，会话恢复就不再是锦上添花，而是基本可信度的一部分。

## `sessionRestore` 这条链，暴露了 Claude Code 对“恢复正确性”的理解

再看 `source/utils/sessionRestore.ts`，会更清楚地看见 Claude Code 在恢复问题上不是随便拼一拼。

这个文件的价值，不在于把 resume 写出来了，而在于它在明确区分：恢复时究竟恢复什么，以及为什么只恢复这些东西。

文件历史要恢复，因为用户回到现场以后，rewind、审计和变更追踪要继续成立。  
attribution 状态要恢复，因为 commit attribution 不能在重启后断掉。  
TodoWrite 的最后状态要恢复，因为主任务的工作面不能因为进程结束就凭空失忆。  
context-collapse 的 commit log 与 staged snapshot 要恢复，因为 compact 之后的工作面投影必须还能被解释。  
agent setting、mode、worktree state、session metadata 要恢复，因为系统要重新知道自己当时是以什么身份、在什么环境里工作。  

这说明 Claude Code 从来没有把恢复理解成“把聊天记录读回来”。它真正恢复的是：

**这段会话重新变成一个可以继续工作的 runtime 现场所必须具备的那部分状态。**

这句话很重要，因为它同时解释了为什么有些东西会被恢复，有些不会。

一个成熟的 agent 系统，并不会追求“原样复活一切”。那几乎做不到，也没有必要。真正要追求的，是把影响继续工作的关键语义重新拼出来：任务走到哪了，边界还是否成立，哪些记忆仍然有效，哪些工具结果已经被替换并持久化，哪些文件状态还能被追溯，哪些上下文折叠已经发生过。

这也是测试这一章必须单独存在的原因。因为只有当团队先想清楚恢复语义，才知道恢复测试到底在测什么。

## Claude Code 这样的产品，测试应该分哪几层

到这里，就可以把“agent 到底怎么测”往更完整的工程框架里收了。

最底下一层，仍然是普通代码测试。

协议解析、frontmatter 处理、路径规范化、日志 entry 读写、规则匹配、状态转换，这些都应该有局部可验证性。否则系统很快会被很多细小但高频的错误拖垮。

第二层，是能力与协议测试。

重点不再是某个函数返回了什么，而是某个 Tool、Skill、Prompt、MCP server 进入系统之后，是否真的被翻译成统一协议对象。这里测的是 schema、权限语义、可见性、tool result 映射、content replacement、resume reconstruction 这些“进了 runtime 以后还能不能被统一理解”的问题。

第三层，是任务推进测试。

这已经不是普通单元测试思维了。这里更接近给定一段固定 transcript、固定模型输出样本、固定工具响应样本，然后验证主循环是否还能沿预期方式推进：什么时候继续、什么时候 compact、什么时候恢复、什么时候停止、什么时候记录边界、什么时候重进下一轮。

第四层，是恢复测试。

这层必须单独存在，因为很多 serious agent 的错误只有在重启、resume、partial transcript、cross-worktree、fork-session、content replacement replay、file snapshot 恢复这些场景里才会暴露。Claude Code 的很多结构，例如 `worktree-state`、`content-replacement`、`file-history-snapshot`、`plan` 恢复逻辑，本身就在说明这一层不是可选项。

第五层，是权限与边界测试。

这里测的不是“有没有弹窗”，而是授权语义是否真的落实到了执行约束：permission mode 是否和 sandbox config 对齐，worker permission forwarding 是否还能守住责任链，恢复之后的 session 是否意外扩大了边界，remote session 的本地桥接授权是否仍然可解释。

第六层，是组织性测试。

多 agent、subagent、remote、plugin、MCP 一旦进入系统，测试对象就不再只是单线程 happy path，而是“跨运行单元的协作秩序还能不能站住”。这类验证往往最难写，却也最能区分 demo 和产品。

## 如果自己做一个可商用 agent，测试路线应该怎么落地

对真正要做产品的团队来说，最危险的做法是把测试理解成最后再补的质量工程。更稳妥的路线，反而是从第一天就按 runtime 结构来设计可验证性。

先让主循环拥有明确状态和 transition reason。没有这一步，后面几乎所有长流程测试都会写得非常痛苦。  
再让 transcript 成为结构化产物，而不是 console 拼接物。只有结构化，恢复、重放、审计、fixture 和回归验证才有共同地基。  
接着把模型样本固定下来，用类似 VCR 的方式把“模型这次说了什么”从实时不确定性里剥出来，优先测试 runtime 如何消化它，而不是每次都把测试绑死在在线模型上。  
然后为恢复专门建一组场景，而不是把它塞进普通 happy path。恢复失败通常不是局部 bug，而是系统连续性出了结构问题。  
最后再补业务层能力用例，把真实工作流压成一批可回放的任务样本，长期看回归的价值会非常大。  

这一整套路线背后的核心并不复杂：

**先把系统做成可以被验证的形状，再去追求它越来越聪明。**

## 本章结论

Claude Code 这一章最值得学的，并不是它有一套现成的“测试目录”，而是它在很多核心结构上，已经明显按“将来必须被验证、被恢复、被回放、被审计”来生长。

VCR 机制说明模型交互也可以被做成稳定样本。  
主循环状态说明推进语义可以被显式观察。  
结构化 transcript 说明长任务历史可以被重放和审计。  
session restore 说明恢复不是把聊天读回来，而是把工作现场重新拼起来。  

真正的 agent 测试，到头来测的从来不只是代码对不对，而是这套 runtime 在复杂现实里还能不能持续保持受控。这也是为什么 serious agent 的测试，最后一定会越来越像运行时验证，而不是普通功能清单。

## ASCII 架构图：Agent 测试不是函数校验，而是运行时受控性验证

```text
                 What ordinary apps often test

      function input -> output
      component props -> render
      request -> response


                 What a serious agent must also test

      user intent
          |
          v
      input interpretation
          |
          v
      main loop transition -----> permission decision
          |                            |
          v                            v
      tool execution ------------> sandbox boundary
          |
          v
      transcript / replacement / compact boundary
          |
          v
      resume / replay / audit / recovery


      correctness is not enough
      the whole runtime must remain controllable
```

## 源码锚点

- `source/services/vcr.ts`
  - 适合回看 Claude Code 如何把模型交互做成可缓存、可复放、可在 CI 中稳定使用的测试样本。

- `source/query.ts`
  - 适合回看测试对象为什么不是单次模型输出，而是 transition、compact、恢复、停止这些推进语义。

- `source/QueryEngine.ts`
  - 适合回看 transcript 预写、usage 累积、orphaned permission 处理、query 进入前后状态如何被统一托管。

- `source/types/logs.ts`
  - 适合回看为什么 transcript 不是普通日志，而是恢复、回放、归因、文件快照与 content replacement 的结构化底座。

- `source/utils/sessionRestore.ts`
  - 适合回看“恢复正确性”真正包含哪些对象，以及为什么恢复测不该被并进普通 happy path。

- `source/utils/toolResultStorage.ts`
  - 适合回看 tool result replacement 为什么要被记录进 transcript，并在 resume 时重建，以保持 prompt cache 和运行语义稳定。
