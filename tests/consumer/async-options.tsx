import { useRef, useState } from 'react';
import { ApplicationSearch, Button, Combobox } from '@ringkits/ui/basic';

export function AsyncOptionsExample() {
  const attempted = useRef(new Set<string>());
  function load(query: string) {
    if (!attempted.current.has(query)) {
      attempted.current.add(query);
      throw new Error('目录暂不可用');
    }
    return Promise.resolve([{ value: query, label: query }]);
  }
  return (
    <>
      <Combobox label="单选目录" loadOptions={load} minQueryLength={1} debounceMs={0} />
      <Combobox multiple label="多选目录" loadOptions={load} minQueryLength={1} debounceMs={0} />
    </>
  );
}

export function ControlledSearchExample() {
  const [open, setOpen] = useState(false);
  const finish = useRef<() => void>(() => {});
  return <>
    <Button onClick={() => setOpen(true)}>打开搜索</Button>
    <ApplicationSearch open={open} onOpenChange={setOpen}
      groups={[{ id: 'work', label: '当前工作区', commands: [{ id: 'save', label: '保存任务' }] }]}
      context={<>
        <Button onClick={() => setOpen(false)}>切换工作区</Button>
        <Button onClick={() => finish.current()}>完成先前的请求</Button>
      </>}
      onSelect={() => new Promise<void>((resolve) => { finish.current = resolve; })}
    />
  </>;
}
