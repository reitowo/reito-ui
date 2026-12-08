import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@ringkits/ui/basic';

export default function CollapsibleControlledExample() {
  const [firstOpen, setFirstOpen] = useState(true);
  const [secondOpen, setSecondOpen] = useState(false);

  const toggleAll = () => {
    const next = !(firstOpen && secondOpen);
    setFirstOpen(next);
    setSecondOpen(next);
  };

  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" size="sm" onClick={toggleAll}>
          {firstOpen && secondOpen ? '全部收起' : '全部展开'}
        </Button>
        <span role="status" className="text-xs text-muted-foreground">
          已展开 {Number(firstOpen) + Number(secondOpen)} / 2 项
        </span>
      </div>

      <Collapsible open={firstOpen} onOpenChange={setFirstOpen} className="rounded-lg border border-border p-3">
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
          构建产物说明
          <ChevronDown aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="mt-2 text-sm text-muted-foreground">
            两个实例各自维护受控状态，互不干扰。
          </p>
        </CollapsibleContent>
      </Collapsible>

      <Collapsible open={secondOpen} onOpenChange={setSecondOpen} className="rounded-lg border border-border p-3">
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
          兼容性策略
          <ChevronDown aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="mt-2 text-sm text-muted-foreground">
            无兼容包切换会在发布说明中单独标注迁移路径。
          </p>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
