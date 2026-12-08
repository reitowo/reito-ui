// Inputs owned by the review page. Component implementations are fetched separately into the private cache.
const options = [
  { value: 'design', label: '设计' },
  { value: 'engineering', label: '工程' },
  { value: 'research', label: '研究' },
];
const agents = [
  { id: 'reader', name: '资料整理' },
  { id: 'editor', name: '内容校对' },
];
const steps = [
  { id: 'scan', title: '整理反馈', status: 'done' },
  { id: 'check', title: '核对键盘交互', status: 'active' },
];
const titles = ['归档已确认的意见', '核对图标按钮的焦点', '补充窄屏预览'];
const now = Date.now();
const minute = 60_000;

export const sampleData = {
  'agent-checkpoints': {
    checkpoints: [
      { id: 'first', title: '初次评审', status: 'done', at: 0 },
      { id: 'latest', parent: 'first', title: '交互检查', status: 'running', at: 9 * minute },
    ],
  },
  'agent-handoff': {
    agents,
    handoffs: [
      {
        id: 'h',
        from: 'reader',
        to: 'editor',
        task: titles[1],
        items: [{ id: 'memo', label: '按钮反馈.md', kind: 'file' }],
      },
    ],
  },
  'agent-inbox': {
    tasks: titles.map((title, i) => ({
      id: String(i),
      title,
      agent: agents[i % 2].name,
      status: ['done', 'waiting', 'running'][i],
    })),
  },
  'agent-lanes': {
    agents,
    tasks: [
      {
        id: 'scan',
        agentId: 'reader',
        title: titles[0],
        status: 'done',
        start: now - 15 * minute,
        end: now - 8 * minute,
      },
      {
        id: 'edit',
        agentId: 'editor',
        title: titles[1],
        status: 'running',
        start: now - 6 * minute,
      },
    ],
  },
  'agent-org-chart': {
    nodes: [
      { id: 'lead', kind: 'person', name: '评审负责人' },
      ...agents.map((a) => ({ ...a, parent: 'lead', kind: 'agent', status: 'working' })),
    ],
  },
  'agent-plan': { title: '组件复核', defaultSteps: steps },
  'agent-queue': {
    workers: agents,
    jobs: titles.map((name, i) => ({
      id: String(i),
      name,
      kind: 'agent',
      status: i === 0 ? 'running' : 'queued',
      enqueuedAt: now - (7 - i) * minute,
    })),
  },
  'agent-trail': { steps: steps.map((s, i) => ({ ...s, state: i === 0 ? 'done' : 'running' })) },
  'ai-answer': {
    question: '按钮该怎么评审？',
    answer: '用 Tab 聚焦按钮，然后按 Enter 执行操作。[1]',
    sources: [{ title: '操作反馈', name: '评审笔记' }],
  },
  'autonomy-dial': {
    actions: [
      { id: 'read', label: '读取备注', risk: 'safe' },
      { id: 'publish', label: '发布结论', risk: 'risky' },
    ],
  },
  breadcrumb: { items: [{ label: '组件' }, { label: '动作与命令' }, { label: '图标按钮' }] },
  checkbox: { label: '包含已处理备注' },
  switch: { label: '启用桌面提醒' },
  'cited-answer': {
    segments: [{ text: '图标按钮应有可读名称。', cite: ['ref'] }],
    sources: [
      {
        id: 'ref',
        title: '按钮评审记录',
        site: '工作区',
        quote: '复制、归档等动作需要可识别的名称。',
      },
    ],
  },
  'code-block': {
    code: 'const review = { component: "button", status: "open" };',
    language: 'javascript',
    filename: 'review.js',
  },
  'color-picker': { label: '标签颜色', defaultValue: '#5867a8' },
  combobox: { options, placeholder: '搜索团队…' },
  select: { options, defaultValue: 'design' },
  'context-window': {
    limit: 8000,
    parts: [
      { id: 'thread', label: '对话', tokens: 2700 },
      { id: 'files', label: '附件', tokens: 920 },
    ],
  },
  'data-table': {
    title: '待评审组件',
    columns: [
      { key: 'name', label: '组件', type: 'title' },
      { key: 'status', label: '进度', type: 'tag', options: ['待评审', '已确认'] },
    ],
    rows: [
      { id: 'button', name: '按钮', status: '已确认' },
      { id: 'input', name: '输入框', status: '待评审' },
    ],
  },
  'date-picker': { label: '评审日期' },
  'time-picker': { label: '提醒时间', defaultValue: '09:30' },
  'decision-inbox': {
    decisions: [
      {
        id: 'go',
        title: '将当前版本列入评审？',
        detail: '记录会保存在该组件下。',
        primary: '纳入',
        secondary: '稍后再说',
      },
    ],
  },
  'empty-state': { title: '暂无待处理备注', text: '新备注会显示在这里。' },
  'filter-menu': {
    groups: [
      {
        id: 'status',
        label: '状态',
        options: [
          { id: 'new', label: '待评审' },
          { id: 'done', label: '已确认' },
        ],
      },
    ],
  },
  'inline-diff': { original: '点击此处保存更改。', suggested: '保存更改。' },
  kbd: { keys: ['Mod', 'K'] },
  'model-picker': {
    models: [
      { id: 'quick', name: '快速校对', description: '日常检查' },
      { id: 'deep', name: '深入分析', description: '跨组件对照' },
    ],
  },
  'notification-stack': {
    notices: [
      { id: '1', title: '评审已保存', text: '按钮 · 两条备注' },
      { id: '2', title: '收到回复', text: '输入框 · 一条回复' },
    ],
  },
  'number-input': { label: '重试次数', defaultValue: 3, min: 0, max: 10 },
  'permission-request': {
    agent: { name: '校对助手' },
    action: '更新评审记录',
    target: '按钮 / 键盘交互',
  },
  'profile-menu': { name: '林言', email: 'lin@example.com' },
  'progress-tracker': {
    title: '本轮评审',
    steps: titles.map((label, i) => ({ id: String(i), label })),
  },
  rating: { label: '交互评分', defaultValue: 3 },
  'running-now': {
    tasks: [
      { id: 'a', title: titles[1], step: '检查焦点', done: 2, total: 4, state: 'running' },
      { id: 'b', title: titles[2], step: '确认布局', done: 1, total: 3, state: 'needs-you' },
    ],
  },
  'run-controls': {
    agent: { id: 'review', name: '评审助手' },
    prompt: '检查当前组件',
    answer: '已汇总本轮备注。',
  },
  'segmented-control': { options, defaultValue: 'design', 'aria-label': '负责团队' },
  'tag-input': { label: '标签', defaultValue: ['交互', '键盘'] },
  'text-area': { label: '反馈', placeholder: '写下观察到的问题…' },
  'text-field': { label: '组件名称', placeholder: '例如图标按钮' },
  'thinking-state': {
    steps: [
      { kind: 'step', label: '读取备注' },
      { kind: 'search', label: '核对来源', sources: [{ label: '组件文档' }] },
    ],
  },
  'toggle-group': {
    items: options,
    type: 'single',
    defaultValue: 'design',
    'aria-label': '负责团队',
  },
  'token-budget': {
    limit: 8000,
    runs: [
      { id: 'a', label: '整理反馈', tokens: 1850 },
      { id: 'b', label: '复核', tokens: 760 },
    ],
  },
  'tool-call-card': {
    name: '读取评审记录',
    summary: 'button.json',
    status: 'success',
    args: { component: 'button' },
    result: { open: 2 },
  },
  'trace-waterfall': {
    root: {
      id: 'root',
      name: '评审',
      kind: 'agent',
      status: 'done',
      start: 0,
      end: 1500,
      children: [
        { id: 'load', name: '载入组件', kind: 'tool', status: 'done', start: 100, end: 620 },
        { id: 'audit', name: '核对状态', kind: 'llm', status: 'done', start: 650, end: 1400 },
      ],
    },
  },
  'tree-view': {
    items: [
      {
        id: 'base',
        label: '基础组件',
        children: [
          { id: 'button', label: '按钮' },
          { id: 'input', label: '输入框' },
        ],
      },
      { id: 'notes', label: '评审记录' },
    ],
  },
  'trend-chart': {
    labels: ['周一', '周二', '周三', '周四', '周五'],
    series: [{ label: '已评审', values: [2, 5, 4, 8, 11] }],
  },
  'usage-meter': {
    total: 8000,
    used: [
      { label: '文档', value: 1900 },
      { label: '对话', value: 850 },
    ],
  },
};
