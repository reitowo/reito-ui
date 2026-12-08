import { Field, FieldLabel, Input } from '@ringkits/ui/basic';

export default function InputSizesExample() {
  return (
    <div className="grid w-full max-w-sm gap-3">
      <Field>
        <FieldLabel htmlFor="input-size-sm">紧凑档位（sm）</FieldLabel>
        <Input id="input-size-sm" controlSize="sm" defaultValue="controlSize='sm'" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-size-md">标准档位（md）</FieldLabel>
        <Input id="input-size-md" controlSize="md" defaultValue="controlSize='md'" />
      </Field>
      <Field>
        <FieldLabel htmlFor="input-size-lg">宽松档位（lg）</FieldLabel>
        <Input id="input-size-lg" controlSize="lg" defaultValue="controlSize='lg'" />
      </Field>
    </div>
  );
}
