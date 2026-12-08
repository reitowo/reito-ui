import { ButtonGroup, type ButtonGroupAction } from '@ringkits/ui/basic';

const items: ButtonGroupAction[] = [
  { id: 'save-copy', label: '保存副本' },
  { id: 'publish', label: '发布到远端' },
];

export default function ButtonGroupStatesExample() {
  return (
    <div className="flex flex-wrap gap-3">
      <ButtonGroup
        mode="split"
        label="仅菜单可用"
        items={items}
        actionDisabled
        onAction={() => undefined}
        menuLabel="仅菜单可用的操作"
      />
      <ButtonGroup
        mode="split"
        label="仅主操作可用"
        items={items}
        menuDisabled
        onAction={() => undefined}
        menuLabel="已禁用的菜单"
      />
      <ButtonGroup
        mode="split"
        label="正在保存"
        items={items}
        loading
        onAction={() => undefined}
        menuLabel="保存期间可用的菜单"
      />
      <ButtonGroup
        mode="split"
        label="整组禁用"
        items={items}
        disabled
        onAction={() => undefined}
        menuLabel="整组已禁用"
      />
    </div>
  );
}
