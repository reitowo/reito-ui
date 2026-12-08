import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, Plus, Trash2, Upload } from 'lucide-react';
import { tokenMetrics } from '@ringkits/tokens/metrics';
import { Button } from '../primitives/button.js';
import { Inline, Stack } from './composition.js';

const iconProps = { strokeWidth: 'var(--rui-icon-stroke-width)' };
function MoreIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="var(--rui-icon-dot-stroke-width)"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 12h.01M12 12h.01M18 12h.01" />
    </svg>
  );
}

/** Shared docs/Storybook demo; every asynchronous response is a local simulation. */
export function ButtonDemo({ thumbnail = false }: { thumbnail?: boolean } = {}) {
  const [count, setCount] = useState(0),
    [savingCopy, setSavingCopy] = useState(false),
    [uploading, setUploading] = useState(false),
    [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!savingCopy) return;
    const timer = setTimeout(() => setSavingCopy(false), tokenMetrics['demo-feedback-delay']);
    return () => clearTimeout(timer);
  }, [savingCopy]);
  useEffect(() => {
    if (!uploading) return;
    const timer = setTimeout(() => setUploading(false), tokenMetrics['demo-feedback-delay']);
    return () => clearTimeout(timer);
  }, [uploading]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), tokenMetrics['demo-feedback-delay']);
    return () => clearTimeout(timer);
  }, [copied]);
  if (thumbnail) {
    return (
      <Inline className="justify-center">
        <Button>保存更改</Button>
        <Button variant="outline">取消</Button>
      </Inline>
    );
  }
  return (
    <Stack className="items-start">
      <span className="text-xs text-muted-foreground">操作层级</span>
      <Inline>
        <Button onClick={() => setCount((n) => n + 1)}>保存更改</Button>
        <Button variant="secondary" onClick={() => setSavingCopy(true)} loading={savingCopy}>
          保存副本
        </Button>
        <Button variant="ghost" onClick={() => setCount(0)}>
          重置
        </Button>
        <Button variant="destructive" icon={<Trash2 {...iconProps} />}>
          移除
        </Button>
      </Inline>
      <span className="text-xs text-muted-foreground">图标与尺寸</span>
      <Inline>
        <Button variant="secondary" size="sm" icon={<Plus {...iconProps} />}>
          添加项目
        </Button>
        <Button iconRight={<ArrowRight {...iconProps} />}>继续</Button>
        <Button variant="ghost" size="icon" icon={<MoreIcon />} aria-label="更多选项" />
        <Button variant="secondary" size="lg">
          Large
        </Button>
      </Inline>
      <span className="text-xs text-muted-foreground">反馈与状态 · 本地模拟</span>
      <Inline>
        <Button
          variant="secondary"
          icon={copied ? <Check {...iconProps} /> : <Copy {...iconProps} />}
          onClick={() => setCopied((v) => !v)}
        >
          {copied ? '已复制' : '复制链接'}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          icon={<Copy {...iconProps} />}
          aria-label="复制图标示例"
        />
        <Button
          variant="secondary"
          icon={<Upload {...iconProps} />}
          loading={uploading}
          onClick={() => setUploading(true)}
        >
          上传文件
        </Button>
        <Button variant="secondary" disabled>
          不可用
        </Button>
      </Inline>
      <output
        aria-live="polite"
        className="min-h-[var(--rui-line-caption)] text-xs text-muted-foreground"
      >
        已保存 {count} 次
      </output>
    </Stack>
  );
}
