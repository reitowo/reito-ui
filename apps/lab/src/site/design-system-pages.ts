export const designSystemSection = '设计系统';
export const designSystemSlug = 'design-language';

export const designSystemPages = [
  { slug: designSystemSlug, title: '设计系统', description: 'Ring UI 的表面、尺度与交互规则。' },
  {
    slug: `${designSystemSlug}/surfaces`,
    title: '颜色与表面',
    description: '在同一个设置面板里比较深浅主题和表面风格。',
  },
  {
    slug: `${designSystemSlug}/geometry`,
    title: '尺度与圆角',
    description: '连续调整密度与圆角，观察实际控件和嵌套边缘。',
  },
  {
    slug: `${designSystemSlug}/focus`,
    title: '焦点与状态',
    description: '用键盘经过真实控件，观察焦点、选中和校验。',
  },
] as const;

export type DesignSystemSlug = (typeof designSystemPages)[number]['slug'];

export function isDesignSystemPage(slug: string): slug is DesignSystemSlug {
  return designSystemPages.some((page) => page.slug === slug);
}
