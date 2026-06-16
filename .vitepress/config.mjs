const chapterSidebar = [
  {
    text: '开始阅读',
    items: [
      { text: '前言', link: '/book/preface' },
      { text: 's00 分析框架', link: '/book/00-team-agent-outline' }
    ]
  },
  {
    text: '认知起点',
    items: [
      { text: 's01 阅读方法', link: '/book/01-how-to-read-claude-code' },
      { text: 's02 入口形态', link: '/book/02-startup-and-entrypoints' }
    ]
  },
  {
    text: '核心闭环',
    items: [
      { text: 's03 状态与交互', link: '/book/03-repl-ui-and-state' },
      { text: 's04 主循环', link: '/book/04-query-engine-and-main-loop' },
      { text: 's05 Tool 治理', link: '/book/05-tool-system' }
    ]
  },
  {
    text: '系统加固',
    items: [
      { text: 's06 权限与 Sandbox', link: '/book/06-permissions-and-sandbox' },
      { text: 's07 记忆与 Compact', link: '/book/07-memory-context-and-compact' },
      { text: 's08 Skills 与 Prompt', link: '/book/08-skills-prompts-and-commands' }
    ]
  },
  {
    text: '平台边界',
    items: [
      { text: 's09 MCP 与插件', link: '/book/09-mcp-plugins-and-remote' },
      { text: 's10 多 Agent 协作', link: '/book/10-team-agents-and-subagents' }
    ]
  },
  {
    text: '落地方法',
    items: [
      { text: 's11 前端落地路线', link: '/book/11-frontend-engineer-playbook' },
      { text: 's12 架构演化反思', link: '/book/12-ai-agent-architecture-reflection' },
      { text: 's13 编程思想', link: '/book/13-programming-philosophy' },
      { text: 's14 失败案例', link: '/book/14-case-studies' },
      { text: 's15 主体结语', link: '/book/15-afterword' }
    ]
  },
  {
    text: '运行时闭环',
    items: [
      { text: 's16 测试与验证', link: '/book/16-testing-and-verification' },
      { text: 's17 Session 与恢复', link: '/book/17-session-transcript-and-resume' }
    ]
  },
  {
    text: '附录',
    items: [
      { text: '关键源码地图', link: '/book/appendix-source-map' }
    ]
  }
]

export default {
  title: 'Claude Code源码编程思想',
  description: '面向前端开发工程师的 Claude Code 架构思想书',
  base: '/claude-analysis/',
  srcExclude: ['analysis/**', 'src/**', 'src.zip'],
  cleanUrls: true,
  lastUpdated: true,
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Claude Code研读书',
    nav: [
      { text: '阅读', link: '/book/preface' },
      { text: '全书索引', link: '/' }
    ],
    sidebar: {
      '/book/': chapterSidebar,
      '/': [
        {
          text: '本书',
          items: [
            { text: '总索引', link: '/' },
            { text: '前言', link: '/book/preface' },
            { text: '开始阅读', link: '/book/00-team-agent-outline' }
          ]
        }
      ]
    },
    outline: false,
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    socialLinks: []
  },
  head: [
    ['meta', { name: 'theme-color', content: '#ffffff' }]
  ]
}
