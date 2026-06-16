# 附录：关键源码地图

下面这份地图不是完整文件树，而是本书最值得反复跳转的源码入口。

为避免和早期资料混淆，这里统一使用当前仓库里的 `source/` 路径，而不是旧的 `src/` 写法。

## 启动与入口

- `source/entrypoints/cli.tsx`
- `source/cli/print.ts`
- `source/entrypoints/mcp.ts`
- `source/entrypoints/sandboxTypes.ts`

## UI 与状态

- `source/components/App.tsx`
- `source/state/AppState.tsx`
- `source/state/AppStateStore.ts`
- `source/screens/REPL.tsx`
- `source/components/PromptInput/PromptInput.tsx`
- `source/hooks/useTextInput.ts`
- `source/hooks/useTasksV2.ts`

## 执行内核

- `source/query.ts`
- `source/QueryEngine.ts`
- `source/query/config.ts`
- `source/query/tokenBudget.ts`

## 工具系统

- `source/tools.ts`
- `source/services/tools/toolOrchestration.ts`
- `source/services/tools/toolExecution.ts`
- `source/Tool.ts`
- `source/tools/BashTool/BashTool.tsx`
- `source/tools/FileReadTool/FileReadTool.ts`
- `source/tools/FileEditTool/FileEditTool.ts`
- `source/tools/ToolSearchTool/ToolSearchTool.ts`

## 权限与沙箱

- `source/utils/permissions/*`
- `source/tools/BashTool/bashPermissions.ts`
- `source/entrypoints/sandboxTypes.ts`
- `source/utils/sandbox/*`

## 上下文与记忆

- `source/services/SessionMemory/sessionMemory.ts`
- `source/services/SessionMemory/sessionMemoryUtils.ts`
- `source/services/compact/*`
- `source/memdir/*`

## 测试与验证

- `source/services/vcr.ts`
- `source/query.ts`
- `source/QueryEngine.ts`
- `source/types/logs.ts`
- `source/utils/sessionRestore.ts`
- `source/utils/toolResultStorage.ts`

## Session、Transcript 与 Resume

- `source/utils/sessionStorage.ts`
- `source/types/logs.ts`
- `source/utils/sessionRestore.ts`
- `source/utils/toolResultStorage.ts`
- `source/utils/fileHistory.ts`
- `source/utils/plans.ts`

## Skills 与 Prompt

- `source/skills/loadSkillsDir.ts`
- `source/skills/bundled/index.ts`
- `source/skills/bundled/verify.ts`
- `source/tools/SkillTool/SkillTool.ts`
- `source/tools/SkillTool/prompt.ts`
- `source/constants/prompts.ts`

## 平台扩展

- `source/services/mcp/*`
- `source/tools/MCPTool/MCPTool.ts`
- `source/plugins/builtinPlugins.ts`
- `source/plugins/bundled/index.ts`
- `source/utils/plugins/pluginLoader.ts`
- `source/services/plugins/pluginOperations.ts`
- `source/utils/plugins/marketplaceManager.ts`
- `source/bridge/*`
- `source/remote/*`

## 多代理协作

- `source/tools/TeamCreateTool/TeamCreateTool.ts`
- `source/tools/AgentTool/*`
- `source/utils/forkedAgent.ts`
- `source/tools/AgentTool/runAgent.ts`
- `source/utils/swarm/spawnInProcess.ts`
- `source/utils/swarm/leaderPermissionBridge.ts`
- `source/tasks/LocalAgentTask/LocalAgentTask.tsx`
- `source/tasks/InProcessTeammateTask/InProcessTeammateTask.tsx`
- `source/tasks/RemoteAgentTask/RemoteAgentTask.tsx`
