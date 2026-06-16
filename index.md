---
layout: home

hero:
  name: "Claude Code源码编程思想"
  text: "讲透 Claude Code，讲透可商用 Agent"
  tagline: "这不是一份源码导读，也不是一组模块摘要。它是一本文档化的架构研读书，围绕 Claude Code 追问一件事：一个 AI agent 为什么会长成这样的运行时骨架，以及前端工程师怎样把这些思想真正做进产品。"
  actions:
    - theme: brand
      text: 开始阅读
      link: /book/preface
    - theme: alt
      text: 全书索引
      link: /README.md

features:
  - title: 不是源码旅游
    details: 不按目录平铺模块，而是追问每一层为什么必须存在，解决了什么失败模式。
  - title: 不是 Prompt 手册
    details: 重点放在运行时、权限、记忆、协作与平台边界，而不是提示词技巧。
  - title: 不是只看不做
    details: 目标是让前端工程师读完之后，能自己设计一个可商用落地的 agent。
---

## 这本书在试着讲透什么

很多人研究 Claude Code，最后只会得到两类东西：

- 一份源码地图
- 一组模块说明

这两样都不够让人真正豁然开朗。

这本书真正想讲透的是更深一层的问题：

- 为什么 Claude Code 必须拆成 tool、permission、memory、skills、subagent 这些层
- 为什么一个 agent 系统不能只靠一个 prompt 加几个函数调用拼起来
- 为什么 serious agent 的真正竞争，不是功能越来越多，而是运行时能不能承接现实复杂度
- 为什么对前端工程师来说，这份源码最值得学的，不是某个 API，而是复杂系统的约束组织方式

## 你读完整本书之后，应该能回答这些问题

1. Claude Code 解决的核心问题到底是什么。
2. 它为什么没有走“单代理直接调用工具”的简单路线。
3. 它的权限边界、上下文管理和协作模型如何一起工作。
4. 这种设计给 AI agent 带来了哪些工程收益，又带来了哪些复杂度成本。
5. 如果你是前端工程师，哪些思想可以迁移到自己的产品、工作流和 agent 应用里。

## 阅读入口

```md
Claude Code源码编程思想

导读        -> 问题意识、阅读方式、全书结构
核心闭环    -> UI / 主循环 / Tool 治理
系统加固    -> 权限 / 记忆 / Skills / Compact
平台边界    -> MCP / Plugin / Remote / 多 Agent
落地方法    -> 前端迁移 / 架构演化 / 编程思想 / 案例反思
工程闭环    -> 测试验证 / Session / Transcript / Resume
```

推荐阅读顺序：

- 初次进入：从[前言](/book/preface)开始。
- 想先抓主线：直接读[第 4 章：Query Engine 与主执行循环](/book/04-query-engine-and-main-loop)。
- 最关心 agent 设计：优先读[第 10 章：多 Agent 不是并行数量问题，而是认知劳动组织问题](/book/10-team-agents-and-subagents)与[第 12 章：AI Agent 为什么会沿着这条架构路线演化](/book/12-ai-agent-architecture-reflection)。
- 想看对前端工作的映射：读[第 11 章：前端工程师如何把这些思想做成一个可商用的 Agent](/book/11-frontend-engineer-playbook)。
- 想补工程闭环：读[第 16 章：Agent 不是写完就行，Claude Code 这样的产品到底怎么测试](/book/16-testing-and-verification)与[第 17 章：Session、Transcript 与 Resume，agent 为什么必须拥有可恢复会话](/book/17-session-transcript-and-resume)。
