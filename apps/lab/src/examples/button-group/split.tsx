import { useState } from 'react';
import { Download, GitBranch, Save } from 'lucide-react';
import { ButtonGroup, type ButtonGroupAction } from '@ringkits/ui/basic';

const actions: ButtonGroupAction[] = [
  {
    id: 'save-copy',
    label: '保存副本',
    icon: <Download aria-hidden="true" />,
    shortcut: 'Ctrl+Shift+S',
  },
  {
    id: 'branch',
    label: '保存并创建分支',
    textValue: 'branch',
    icon: <GitBranch aria-hidden="true" />,
    shortcut: 'Ctrl+Alt+S',
  },
  { id: 'remote', label: '发布到远端', disabled: true },
];

export default function ButtonGroupSplitExample() {
  const [status, setStatus] = useState('点击主按钮执行保存，或打开右侧菜单选择更多操作。');
  const [count, setCount] = useState(0);

  return (
    <div className="grid justify-items-start gap-2">
      <ButtonGroup
        mode="split"
        variant="outline"
        groupLabel="保存操作"
        label={
          <>
            <Save aria-hidden="true" />
            保存
          </>
        }
        actionLabel="保存当前草稿"
        menuLabel="更多保存操作"
        actionShortcut="Ctrl+S"
        items={actions}
        onAction={() => {
          const next = count + 1;
          setCount(next);
          setStatus(`已执行主操作：保存（第 ${next} 次）`);
        }}
        onItemSelect={(item) => setStatus(`已选择：${String(item.label)}`)}
      />
      <p role="status" className="text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
