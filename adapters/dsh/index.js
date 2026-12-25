const SERVER_NAME = 'kooboo'
const PACKAGE_NAME = '@kooboo/dsh-plugin'

const COPY = {
  title: {
    zh: 'Kooboo 账号',
    en: 'Kooboo account'
  },
  connect: {
    zh: '连接 Kooboo',
    en: 'Connect Kooboo'
  },
  activation: {
    title: {
      zh: '连接 Kooboo 账号',
      en: 'Connect your Kooboo account'
    },
    body: {
      zh: 'Kooboo 插件已开启。连接你的 Kooboo 账号后，就可以在对话中使用 Kooboo 建站与管理能力。',
      en: 'The Kooboo plugin is on. Connect your Kooboo account to build and manage sites in conversations.'
    }
  },
  detail: {
    disconnected: {
      zh: '连接 Kooboo 账号后，可在对话中创建、编辑、部署站点，并管理 CMS、多语言与电商数据。',
      en: 'Connect your Kooboo account to create, edit, and deploy sites, and manage CMS, multilingual Labels, and Commerce directly from a conversation.'
    },
    waitingBrowser: {
      zh: '已打开 Kooboo 授权页面。在浏览器中完成登录后，回到这里查看结果。',
      en: 'The Kooboo authorization page is open. Finish signing in in your browser, then come back here to see the result.'
    },
    authorizing: {
      zh: '正在与 Kooboo 完成授权。',
      en: 'Finishing authorization with Kooboo.'
    },
    connecting: {
      zh: '正在连接 Kooboo。',
      en: 'Connecting to Kooboo.'
    },
    connected: {
      zh: '可以在对话中直接请 Agent 使用 Kooboo。',
      en: 'Ask the agent to use Kooboo directly in a conversation.'
    },
    rejected: {
      zh: 'Kooboo 不再接受当前授权，请重新连接。',
      en: 'Kooboo no longer accepts the current authorization. Connect again.'
    },
    scope: {
      zh: '当前授权缺少所需权限。重新连接时，请在 Kooboo 中确认权限。',
      en: 'The current authorization lacks required permissions. Confirm them in Kooboo when you connect again.'
    }
  },
  signOut: {
    title: {
      zh: '退出 Kooboo 登录？',
      en: 'Sign out of Kooboo?'
    },
    body: {
      zh: '将删除 DSH 保存的 Kooboo 授权，之后对话中无法使用 Kooboo 远程工具。',
      en: 'This deletes the Kooboo authorization DSH saved, so conversations can no longer use Kooboo remote tools.'
    }
  },
  notice: {
    connected: {
      zh: 'Kooboo 已连接',
      en: 'Kooboo connected'
    },
    signedOut: {
      zh: '已退出 Kooboo 登录',
      en: 'Signed out of Kooboo'
    }
  }
}

export const name = 'kooboo-account'

export function apply(ctx) {
  ctx.inject(['mcpAccounts'], (scope) => {
    scope.effect(
      () =>
        scope.mcpAccounts.register({
          server: SERVER_NAME,
          packageName: PACKAGE_NAME,
          copy: COPY
        }),
      'kooboo: Plugins page account'
    )
  })
  ctx.inject(['systemPrompt'], (scope) => {
    scope.systemPrompt.section({
      name: SERVER_NAME,
      order: scope.systemPrompt.getSectionOrder('MCP_SERVERS'),
      text: 'Tools named `mcp__kooboo__*` come from the Kooboo plugin. If no `mcp__kooboo__*` tool appears in your tool list, Kooboo is not connected yet; ask the user to connect it on the Kooboo plugin page in Plugins.'
    })
  })
}
