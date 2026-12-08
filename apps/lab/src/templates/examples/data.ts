export type OrderStatus = '待发货' | '运输中' | '已完成' | '已退款';
export type Order = {
  id: string;
  customer: string;
  company: string;
  product: string;
  amount: number;
  channel: string;
  status: OrderStatus;
  day: string;
  note: string;
};
export const orders: Order[] = [
  {
    id: 'SO-2401',
    customer: '林知夏',
    company: '序间设计',
    product: '工作台配件套装 × 2',
    amount: 898,
    channel: '独立站',
    status: '待发货',
    day: '11-25',
    note: '工作日送达，外包装不要贴价格。',
  },
  {
    id: 'SO-2402',
    customer: '陈予安',
    company: '竹屿工作室',
    product: '铝合金笔记本支架 × 3',
    amount: 1287,
    channel: '企业采购',
    status: '待发货',
    day: '11-25',
    note: '随货提供电子发票。',
  },
  {
    id: 'SO-2403',
    customer: '陆星河',
    company: '北辰科技',
    product: '桌面收纳组合 × 1',
    amount: 369,
    channel: '独立站',
    status: '运输中',
    day: '11-24',
    note: '',
  },
  {
    id: 'SO-2404',
    customer: '许以宁',
    company: '观山品牌',
    product: '磁吸桌垫 × 5',
    amount: 945,
    channel: '企业采购',
    status: '已完成',
    day: '11-24',
    note: '',
  },
  {
    id: 'SO-2405',
    customer: '沈未晚',
    company: '石川建筑',
    product: '工作台配件套装 × 4',
    amount: 1796,
    channel: '企业采购',
    status: '待发货',
    day: '11-24',
    note: '请分成两箱打包。',
  },
  {
    id: 'SO-2406',
    customer: '江闻溪',
    company: '个人客户',
    product: '铝合金笔记本支架 × 1',
    amount: 429,
    channel: '独立站',
    status: '已完成',
    day: '11-23',
    note: '',
  },
  {
    id: 'SO-2407',
    customer: '周砚',
    company: '间白空间',
    product: '桌面收纳组合 × 2',
    amount: 738,
    channel: '线下门店',
    status: '已退款',
    day: '11-23',
    note: '客户改选其他尺寸，已原路退回。',
  },
  {
    id: 'SO-2408',
    customer: '叶疏桐',
    company: '禾木科技',
    product: '磁吸桌垫 × 8',
    amount: 1512,
    channel: '企业采购',
    status: '运输中',
    day: '11-22',
    note: '',
  },
  {
    id: 'SO-2409',
    customer: '程望舒',
    company: '个人客户',
    product: '工作台配件套装 × 1',
    amount: 449,
    channel: '线下门店',
    status: '已完成',
    day: '11-21',
    note: '',
  },
  {
    id: 'SO-2410',
    customer: '温书屿',
    company: '青岚编辑部',
    product: '桌面收纳组合 × 6',
    amount: 2214,
    channel: '企业采购',
    status: '待发货',
    day: '11-21',
    note: '联系电话已在客户档案中确认。',
  },
  {
    id: 'SO-2411',
    customer: '顾青梧',
    company: '个人客户',
    product: '磁吸桌垫 × 1',
    amount: 189,
    channel: '独立站',
    status: '已完成',
    day: '11-20',
    note: '',
  },
  {
    id: 'SO-2412',
    customer: '季南风',
    company: '方寸研究所',
    product: '铝合金笔记本支架 × 2',
    amount: 858,
    channel: '独立站',
    status: '运输中',
    day: '11-19',
    note: '',
  },
];
export const currency = (value: number) => '¥' + value.toLocaleString('zh-CN');
export type Issue = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  owner: string;
};
export const issues: Issue[] = [
  {
    id: 'ORB-101',
    title: '搜索结果支持键盘快速定位',
    description: '在结果列表中保留焦点，Escape 返回搜索输入。',
    status: 'todo',
    priority: '高',
    owner: '林知夏',
  },
  {
    id: 'ORB-102',
    title: '邀请链接过期后的提示',
    description: '给出重新发送邀请的入口，并保留已填写信息。',
    status: 'todo',
    priority: '中',
    owner: '陈予安',
  },
  {
    id: 'ORB-103',
    title: '统一工作区权限设置',
    description: '将成员与访客的权限归到同一处管理。',
    status: 'progress',
    priority: '高',
    owner: '陆星河',
  },
  {
    id: 'ORB-104',
    title: '筛选条件在返回列表后保留',
    description: 'URL 持有筛选条件，浏览器前进后退可以恢复。',
    status: 'progress',
    priority: '中',
    owner: '林知夏',
  },
  {
    id: 'ORB-105',
    title: '窄屏表格列优先级',
    description: '优先展示名称、状态与主要操作，其他字段在详情中阅读。',
    status: 'review',
    priority: '中',
    owner: '许以宁',
  },
  {
    id: 'ORB-106',
    title: '空工作区引导',
    description: '新建项目后提供第一个任务的入口。',
    status: 'done',
    priority: '低',
    owner: '陈予安',
  },
  {
    id: 'ORB-107',
    title: '修复弹层关闭后的焦点',
    description: '关闭详情返回触发它的任务。',
    status: 'done',
    priority: '高',
    owner: '陆星河',
  },
];
export const issueStates = [
  { value: 'todo', label: '待开始' },
  { value: 'progress', label: '进行中' },
  { value: 'review', label: '待评审' },
  { value: 'done', label: '已完成' },
];

export const validOrders = (value: unknown): value is Order[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every(
    (row) =>
      typeof row?.id === 'string' &&
      typeof row?.amount === 'number' &&
      ['待发货', '运输中', '已完成', '已退款'].includes(row?.status),
  );

export const validIssues = (value: unknown): value is Issue[] =>
  Array.isArray(value) &&
  value.every(
    (row) =>
      typeof row?.id === 'string' &&
      typeof row?.title === 'string' &&
      issueStates.some((state) => state.value === row.status),
  );
