import { useState } from 'react';
import { Compare } from './compare.js';
import { Button } from '../primitives/button.js';
import { Badge } from '../primitives/badge.js';
import { cn } from '../lib/utils.js';

function ExportCard({ revised = false }: { revised?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const version = revised ? '新版' : '旧版';
  return (
    <article className={cn('grid gap-3 p-4 text-sm', revised && 'bg-accent')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">导出文档</h3>
        <Badge variant={revised ? 'secondary' : 'outline'}>
          {revised ? '导出完成' : '等待导出'}
        </Badge>
      </div>
      <div className={cn('flex', revised && 'justify-end')}>
        <Button
          variant="outline"
          size="sm"
          aria-expanded={expanded}
          aria-label={(expanded ? '收起' : '查看') + version + '导出记录'}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? '收起记录' : '查看记录'}
        </Button>
      </div>
      {expanded && (
        <dl className="grid gap-2 border-t border-border pt-3 text-sm">
          <div>
            <dt>文件</dt>
            <dd>设计审查 · PDF</dd>
          </div>
          <div>
            <dt>范围</dt>
            <dd>正文与全部附录</dd>
          </div>
          <div>
            <dt>记录</dt>
            <dd>{revised ? '已写入本地示例目录' : '等待排队'}</dd>
          </div>
        </dl>
      )}
    </article>
  );
}

export function CompareDemo() {
  return (
    <div className="w-full max-w-xl">
      <Compare
        before={<ExportCard />}
        after={<ExportCard revised />}
        beforeLabel="旧版"
        afterLabel="新版"
      />
    </div>
  );
}
