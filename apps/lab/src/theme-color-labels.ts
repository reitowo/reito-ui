export const primaryColorLabels: Record<string, string> = {
  neutral: '灰白',
  red: '红色',
  orange: '橙色',
  amber: '琥珀',
  yellow: '黄色',
  lime: '青柠',
  green: '绿色',
  emerald: '翠绿',
  teal: '蓝绿',
  cyan: '青色',
  sky: '天蓝',
  blue: '蓝色',
  indigo: '靛蓝',
  violet: '紫罗兰',
  purple: '紫色',
  fuchsia: '品红',
  pink: '粉色',
  rose: '玫红',
};

export const neutralColorLabels: Record<string, string> = {
  graphite: '石墨',
  slate: '岩灰',
  gray: '冷灰',
  zinc: '锌灰',
  neutral: '中性灰',
  stone: '暖灰',
};

const fallbackLabel = (value: string) => value[0].toUpperCase() + value.slice(1);

export function primaryColorLabel(value: string) {
  return primaryColorLabels[value] ?? fallbackLabel(value);
}

export function neutralColorLabel(value: string) {
  return neutralColorLabels[value] ?? fallbackLabel(value);
}
