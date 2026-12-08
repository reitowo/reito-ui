import { useId, useState } from 'react';
import { Field, FieldDescription, FieldLabel, Input } from '@ringkits/ui/basic';

export default function InputBasicExample() {
  const id = useId();
  const [name, setName] = useState('ring-ui-docs');

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor={id}>工作区名称</FieldLabel>
      <Input
        id={id}
        placeholder="例如：个人工作台"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <FieldDescription>当前输入：{name.trim() || '未命名'}</FieldDescription>
    </Field>
  );
}
