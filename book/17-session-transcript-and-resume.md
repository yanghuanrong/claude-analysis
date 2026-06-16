# 第 17 章：Session、Transcript 与 Resume，agent 为什么必须拥有可恢复会话

如果说第 16 章解决的是“这样的系统到底怎么验证”，那么这一章要解决的，就是另一个经常被低估、但对商用 agent 同样致命的问题：

**一段会话到底是什么，它为什么不能只是聊天记录，以及系统为什么必须能在中断之后重新把它变回一个可工作的现场。**

这件事如果不讲透，很多人很容易把 Claude Code 里的 session、transcript、resume 看成附属能力：

- 会话不过就是一个 session id
- transcript 不过就是把消息存下来
- resume 不过就是下次再读回来

这个理解太轻了。

对普通聊天产品来说，类似说法勉强还能成立。对 serious agent 来说，则几乎完全不成立。因为 serious agent 的会话不是为了“记得聊过什么”，而是为了让一段真实工作在跨进程、跨时间、跨环境、跨边界之后，仍然能够继续进行。

一旦系统进入真实工作流，会话问题就会立刻变成运行时问题，而不是产品附加功能问题。

## 这一层真正解决的，是长任务的连续性问题

普通聊天产品里的“会话”更像一段上下文容器。用户回来时，最重要的是系统还能记得前面聊过什么。

可 serious agent 不只是在聊天。它会：

- 读写文件
- 调用工具
- 维护任务状态
- 累积权限决策
- 记录文件历史
- 发生 compact
- 进入 worktree
- 派生 subagent
- 远程桥接执行

这时候，如果“会话”仍然只被理解成消息历史，就会立刻出问题。

因为真正需要被延续的，不只是对话文本，而是这段工作在系统内部留下的运行现实：

- 当前任务走到哪了
- 哪些 compact boundary 已经发生
- 哪些 tool result 已经被替换并持久化
- 哪些文件版本可以 rewind
- 当前 agent 使用的是哪种模式、哪种身份、哪种 worktree
- 当前 transcript 属于主线程，还是某条 sidechain

所以 session 在 Claude Code 里真正要解决的，不是“多轮聊天能不能接上”，而是：

**一段工作在中断、退出、重启、跨路径恢复之后，还能不能保持足够一致的运行连续性。**

## 如果不用这套设计，系统最先死在哪里

第一种死法，是把恢复理解成“把消息重新加载出来”。

这类系统往往能在 UI 上做到“你上次说过什么我还记得”，但一旦继续工作，就会暴露大量断裂：权限模式对不上，tool result 丢了，compact 前后的工作面关系没了，Todo、file snapshot、content replacement、subagent sidechain 全部重新漂浮起来。

第二种死法，是会话只对主线程成立，对旁路线程不成立。

这时主会话似乎还能 resume，子 agent 的 transcript、fork 出去的工具结果、背景任务的工作面却都没法稳定找回。系统看起来像“支持多 agent”，实际上一断线就只剩主线程历史。

第三种死法，是恢复过于贪心，想原样复活一切。

这反而会把系统拖进另一种混乱：过期状态也被拉回来，失效的 worktree 还在，已经变更的 agent definition 继续强行套用，旧的权限语义和新的执行环境开始错位。恢复不是越多越好，关键在于只恢复那些能让工作继续成立的结构语义。

第四种死法，是 transcript 只是日志，不是结构化记录。

这类系统很难做 resume，更难做审计、重放与回归验证。因为一旦历史不是结构化的，就只能“看起来有很多记录”，却很难准确回答：哪次 compact 从哪里截断，哪次 replacement 替换了什么，哪段 sidechain 属于谁，哪条 worktree state 才是最后生效的一条。

## Claude Code 里的 Session，不是聊天容器，而是工作容器

这一点可以从 `source/QueryEngine.ts` 非常清楚地看出来。

前面第四章已经提到，`QueryEngine` 对应的是一段 conversation，而 `submitMessage()` 则是在这段 conversation 中继续一个新 turn。到这一章，更值得注意的是它在进入 query loop 之前做了什么：

- 先准备 system prompt、user context、system context
- 处理 orphaned permission
- 处理输入并更新 `mutableMessages`
- 在真正进入 query 之前，先把用户消息写进 transcript
- 必要时强制 flush session storage

这一连串动作说明，Claude Code 对 session 的理解并不是“等模型回了再说”。只要系统接受了一次有效输入，会话就已经进入了新的工作阶段，因此必须立刻拥有持久化意义。注释里讲得很直白：如果进程在 API 响应前就被杀掉，而 transcript 里还没有这次用户消息，那么 `--resume` 甚至会找不到这段会话。

这背后的判断很重：

**会话不是从“拿到回答”才算发生，而是从“系统接管了这次工作意图”就已经开始了。**

这恰恰是很多简单产品最容易漏掉的地方。

## Transcript 在 Claude Code 里为什么不是日志，而是恢复地基

再看 `source/utils/sessionStorage.ts` 和 `source/types/logs.ts`。

如果只是为了让用户以后能翻历史，Claude Code 完全没必要把 transcript 做得这么重。可它恰恰做得很重，而且重得很有理由。

`logs.ts` 里除了普通 transcript message 之外，还额外定义了一整批专门 entry：

- `worktree-state`
- `content-replacement`
- `file-history-snapshot`
- `attribution-snapshot`
- `task-summary`
- `last-prompt`
- `custom-title`
- `tag`
- `mode`
- `marble-origami-commit`

这些 entry 的意义，不是让 `/resume` 看起来信息更丰富，而是为了让系统以后能够重建会话的结构语义。

`sessionStorage.ts` 则更能说明问题。它一方面负责当前 session transcript 的写入，另一方面也负责 sidechain transcript、agent transcript、content replacement、file history snapshot、metadata 领养和 resumed session file 指针切换。也就是说，Claude Code 从来没有把 transcript 当成“顺手 append 一些文本”的地方，而是把它做成了：

**当前会话运行现实在磁盘上的结构化投影。**

这样一来，resume 才不是“重放文字”，而是“重建现场”。

## `sessionRestore` 真正恢复的，不是历史，而是工作现场

`source/utils/sessionRestore.ts` 是理解这一层最关键的文件之一。

这个文件最有价值的地方，不在于它能 resume，而在于它把恢复的边界切得非常清楚。

先恢复 file history。  
再恢复 attribution。  
再恢复 context-collapse 的 commit log 与 staged snapshot。  
如果是 SDK/non-interactive，还要从 transcript 里恢复 TodoWrite 的最后状态。  
然后再恢复 agent setting、mode、worktree state、custom title、content replacement 等元信息。  

如果只从“聊天产品”视角看，这些东西会显得过重。可只要把系统放回真实工作流，这套结构就会立刻变得非常合理。因为一段真实工作并不只由消息构成，它还由：

- 当前工作面
- 当前执行身份
- 当前文件现场
- 当前 compact 结果
- 当前持久化替换决策

共同组成。

所以 Claude Code 的恢复不是在问“能不能把以前那串消息再显示出来”，而是在问：

**怎样把一段已经发生过的工作重新拼成可以继续的 runtime 现场。**

这正是 session 思想真正成熟的地方。

## Resume 为什么不能追求“原样复活”

这里有一个非常容易误解、却必须讲透的点。

很多人听到“恢复”时，下意识会觉得越完整越好，仿佛理想状态就是把系统恢复成一模一样的旧进程。这在工程上往往既做不到，也不值得追求。

Claude Code 的做法更克制，也更成熟。

例如 worktree 恢复时，`restoreWorktreeForResume(...)` 会先判断 fresh worktree 是否优先，再尝试 `process.chdir()` 回到记录中的 worktreePath。如果目录已经不存在，就直接清理掉 stale cache，而不是硬把它当成仍然存在。

例如恢复 agent setting 时，如果 resumed session 对应的 agent 已经不存在，系统会选择回退到默认行为，而不是假装还能完整复活原来的 agent。

例如 content replacement 的恢复，也不是再现某次工具调用的全部原始内容，而是恢复当时已经做出的 replacement 决策，使 resume 后的 prompt cache 和运行语义仍然稳定。

这些细节共同说明了 Claude Code 的恢复哲学：

**恢复的目标不是复制过去，而是恢复继续工作所需的关键结构。**

这套判断对任何要做商用 agent 的团队都非常重要。因为它直接决定 session 层是越做越稳，还是越做越像一块历史垃圾回收站。

## `content-replacement`、`file-history-snapshot`、`plan recovery` 这些细节，为什么这么重要

这部分如果不单独讲出来，很容易被误读成“边角优化”。

其实不是。

`source/utils/toolResultStorage.ts` 里，tool result replacement 被专门记录进 transcript，并在 resume 时通过 `reconstructContentReplacementState(...)` 重建。这说明系统非常在意一件事：之前已经为了预算、prompt cache、结果预览做出的替换决策，恢复后不能随机改变。否则看上去只是“显示方式不同”，实际上连主循环面对的上下文都会变化。

`source/utils/fileHistory.ts` 里，file snapshot 不只是本地功能，而是会通过 `recordFileHistorySnapshot(...)` 写入 transcript。于是 rewind、审计、resume 之间就被拉成了一条连续链，而不是互相分家的三个 feature。

`source/utils/plans.ts` 也很有代表性。plan 文件在 resume 时如果丢失，不会轻易放弃，而是先从 file snapshot 恢复，再从 message history 回捞。这里的重点不是“计划文件很宝贵”，而是系统已经接受了这样一个事实：工作文件本身也是会话现场的一部分，不能简单地和 transcript 切开。

这些细节合在一起，才让 Claude Code 的 session 变成真正的工作容器。它保存的不是单一文本历史，而是与这段工作继续成立有关的那部分结构现实。

## 如果自己做一个可商用 agent，Session 层应该怎么落地

对想自己做产品的团队来说，这一章最重要的不是背住 Claude Code 的字段名，而是把 Session 层做对方向。

第一，先把 session 定义成工作容器，而不是聊天容器。

会话里至少要能承载：消息历史、任务状态、关键 metadata、恢复边界、必要时的文件或工具结果快照。否则一旦任务变长，resume 就只剩“读聊天记录”。

第二，transcript 必须结构化。

不要满足于把消息 append 成一行行文本。哪些是普通消息，哪些是 compact boundary，哪些是 file snapshot，哪些是替换决策，哪些是 mode / worktree / tag / title / task summary，都应该是可区分的 entry。

第三，恢复要有明确边界。

恢复什么，不恢复什么，为什么不恢复，必须在设计时说清楚。否则后面每次加一个新能力，都很难判断它是不是会话现场的一部分。

第四，把 session 和测试联起来。

一个能恢复的 session，本质上也是一个能被重放和验证的 session。只要 transcript 足够结构化，就可以围绕它做 resume regression、跨版本恢复、partial transcript 恢复、compact 之后一致性恢复这类极其重要的验证。

第五，把 sidechain 当一等公民。

只要产品存在 subagent、background task、remote runner，就不能只给主线程设计 session。否则一断线，系统表面上保住了主任务，实际却丢了大量关键旁路工作。

## 本章结论

Claude Code 在 Session、Transcript 与 Resume 这一层最值得学习的，不是它“支持恢复会话”，而是它把会话当成了一段工作的运行容器，把 transcript 当成了这段运行容器的结构化投影，又把 resume 当成了重建工作现场而不是重放聊天记录。

这三件事连在一起，才真正回答了 serious agent 最核心的连续性问题：任务不是每次都从零开始，系统也不能每次都假装上一次只是几条可有可无的历史消息。

一旦看懂这一层，就会明白为什么 Claude Code 会在 transcript 里记录那么多看似“不只是聊天”的东西，也会明白为什么恢复从来不是边角功能，而是商用 agent 能不能承接长任务、复杂任务和跨时段任务的基础设施。

## ASCII 架构图：Session 不是聊天历史，而是工作现场的可重建容器

```text
                   naive chat session

      messages -> save -> reload -> show again


                   serious agent session

      user intent
          |
          v
      transcript messages
          |
          +---- compact boundary
          |
          +---- content replacement
          |
          +---- file history snapshot
          |
          +---- worktree / mode / agent metadata
          |
          +---- sidechain / subagent transcript
          |
          v
      resume reconstruction
          |
          v
      working runtime again


      session is not "what was said"
      session is "what must remain true so work can continue"
```

## 源码锚点

- `source/QueryEngine.ts`
  - 适合回看用户消息为什么要在进入主循环前就写入 transcript，以及会话何时开始真正具备持久化意义。

- `source/utils/sessionStorage.ts`
  - 适合回看 transcript 为什么被做成结构化基础设施，而不只是消息日志。

- `source/types/logs.ts`
  - 适合回看有哪些 entry 被专门设计出来服务 resume、audit、rewind、replacement reconstruction 与 worktree 恢复。

- `source/utils/sessionRestore.ts`
  - 适合回看恢复到底恢复哪些对象，以及“恢复工作现场”与“重放聊天记录”之间的区别。

- `source/utils/toolResultStorage.ts`
  - 适合回看 tool result replacement 为什么必须跨 session 重建，才能保证 resume 后的上下文和缓存语义稳定。

- `source/utils/fileHistory.ts`
  - 适合回看文件快照为什么会成为会话层的一部分，而不是孤立的本地历史功能。

- `source/utils/plans.ts`
  - 适合回看计划文件为什么也被纳入会话恢复链，以及文件缺失时系统如何从 transcript / snapshot 里把工作材料补回来。
