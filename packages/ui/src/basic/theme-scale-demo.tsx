import { useState } from 'react';
import { Theme, type ThemeScale, type ThemeSurfaceStyle } from '../theme.js';
import { Button } from '../primitives/button.js';
import { Input } from '../primitives/input.js';
import { ThemeParameter, themeScaleParameters, defaultThemeRadiusRem } from './theme-parameter.js';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../primitives/card.js';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '../primitives/dialog.js';
import { SelectInput } from './select-input.js';

/** The controls sit outside the measured scope, so changing density never moves the slider. */
export function ThemeScaleDemo() {
  const [density, setDensity] = useState(0.5);
  const [scale, setScale] = useState<ThemeScale>({ spacing: 1, size: 1, font: 1, motion: 1 });
  const [surfaceStyle, setSurfaceStyle] = useState<ThemeSurfaceStyle>('card');
  const [radius, setRadius] = useState(defaultThemeRadiusRem);
  const [name, setName] = useState('产品工作区');
  const [saved, setSaved] = useState(false);
  return (
    <section id="theme-geometry" className="grid gap-4" aria-label="连续主题参数">
      <div className="grid gap-1">
        <h2 className="text-xl font-semibold">连续密度与表面风格</h2>
        <p className="text-sm text-muted-foreground">
          拖动会更新真实尺寸与布局；输入内容和弹层状态保持。0 为高密，0.5 为紧凑，1 为舒适。
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <ThemeParameter
          label="连续密度"
          min={0}
          max={1}
          largeStep={0.1}
          value={density}
          onChange={setDensity}
        />
        <div className="grid gap-2">
          <label htmlFor="scale-surface">表面样式</label>
          <SelectInput
            id="scale-surface"
            value={surfaceStyle}
            onValueChange={(value) => setSurfaceStyle(value as ThemeSurfaceStyle)}
            options={[
              { value: 'card', label: '标准' },
              { value: 'tactile', label: '立体' },
            ]}
          />
        </div>
        {themeScaleParameters.map(({ key, ...field }) => (
          <ThemeParameter
            key={key}
            {...field}
            unit="×"
            value={scale[key] ?? 1}
            onChange={(value) => setScale((current) => ({ ...current, [key]: value }))}
          />
        ))}
        <ThemeParameter
          label="圆角基准"
          min={0}
          max={1.25}
          unit="rem"
          value={radius}
          onChange={setRadius}
        />
      </div>
      <Theme density={density} scale={scale} surfaceStyle={surfaceStyle} radius={`${radius}rem`}>
        <Card aria-label="连续参数预览">
          <CardHeader>
            <CardTitle>工作区偏好</CardTitle>
            <CardDescription>卡片、表单与操作来自共享组件。</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <label htmlFor="scale-workspace">工作区名称</label>
            <Input
              id="scale-workspace"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
            />
          </CardContent>
          <CardFooter className="flex-wrap gap-2">
            <Button onClick={() => setSaved(true)}>
              {saved ? '已保存本地示例' : '保存本地示例'}
            </Button>
            <Dialog>
              <DialogTrigger render={<Button variant="outline" />}>检查弹层继承</DialogTrigger>
              <DialogContent>
                <DialogTitle>继承连续主题</DialogTitle>
                <DialogDescription>密度、四项倍率和表面来自最近的 Theme。</DialogDescription>
                <Button>弹层示例操作</Button>
              </DialogContent>
            </Dialog>
          </CardFooter>
        </Card>
      </Theme>
      <p className="text-xs text-muted-foreground">
        当前先覆盖共享尺度、Card 与 Panel；独立布局和组件专用动画仍须逐项迁移检查。
      </p>
    </section>
  );
}
