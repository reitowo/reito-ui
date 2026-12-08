import { Field, FieldLabel, Input } from '@ringkits/ui/basic';

export default function InputTypesExample() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Field>
        <FieldLabel htmlFor="input-type-search">搜索</FieldLabel>
        <Input id="input-type-search" type="search" placeholder="筛选组件或文档…" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-type-password">密码</FieldLabel>
        <Input id="input-type-password" type="password" defaultValue="ring-local-secret" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-type-file">本地文件</FieldLabel>
        <Input id="input-type-file" type="file" />
      </Field>
    </div>
  );
}
