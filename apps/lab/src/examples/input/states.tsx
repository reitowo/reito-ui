import { useState } from 'react';
import { Field, FieldError, FieldLabel, Input, Switch } from '@ringkits/ui/basic';

export default function InputStatesExample() {
  const [invalid, setInvalid] = useState(true);
  const [value, setValue] = useState('已有同名项目');

  return (
    <div className="grid w-full max-w-sm gap-4">
      <Field data-invalid={invalid || undefined}>
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="input-state-invalid">校验状态</FieldLabel>
          <Switch aria-label="切换错误状态" checked={invalid} onCheckedChange={setInvalid} />
        </div>
        <Input
          id="input-state-invalid"
          invalid={invalid}
          aria-describedby={invalid ? 'input-state-invalid-error' : undefined}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {invalid && (
          <FieldError id="input-state-invalid-error">已有同名项目，请换一个名称。</FieldError>
        )}
      </Field>
      <Field>
        <FieldLabel htmlFor="input-state-readonly">只读</FieldLabel>
        <Input id="input-state-readonly" readOnly defaultValue="RUI-003" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-state-disabled">禁用</FieldLabel>
        <Input id="input-state-disabled" disabled placeholder="不可编辑" />
      </Field>
    </div>
  );
}
