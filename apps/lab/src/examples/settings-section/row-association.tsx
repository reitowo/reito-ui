import { useId, useState } from 'react';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  RadioGroup,
  RadioGroupItem,
  Switch,
} from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

const scopes = [
  { value: 'mention', label: '仅提及我', description: '只提醒直接提及你的消息。' },
  { value: 'replies', label: '提及与回复', description: '同时提醒这些消息的后续回复。' },
  { value: 'topic', label: '整个话题', description: '提醒提及所在话题中的后续消息。' },
];

export default function SettingsSectionRowAssociationExample() {
  const id = useId();
  const [enabled, setEnabled] = useState(true);
  const [scope, setScope] = useState('mention');

  return (
    <SettingsSection title="提醒规则">
      <SettingsRow
        label="启用频道提醒"
        htmlFor={`${id}-enabled`}
        description="点击左侧文字也可切换右侧开关。"
        descriptionId={`${id}-enabled-desc`}
      >
        <Switch
          id={`${id}-enabled`}
          aria-describedby={`${id}-enabled-desc`}
          checked={enabled}
          onCheckedChange={setEnabled}
        />
      </SettingsRow>
      <SettingsRow
        label="提醒范围"
        labelId={`${id}-scope-label`}
        description="多个互斥选项使用纵向排列。"
        descriptionId={`${id}-scope-desc`}
        orientation="vertical"
      >
        <RadioGroup
          aria-labelledby={`${id}-scope-label`}
          aria-describedby={`${id}-scope-desc`}
          value={scope}
          onValueChange={(value) => setScope(String(value))}
          disabled={!enabled}
        >
          {scopes.map((option) => (
            <Field orientation="horizontal" key={option.value} data-disabled={!enabled}>
              <RadioGroupItem
                id={`${id}-scope-${option.value}`}
                value={option.value}
                aria-describedby={`${id}-scope-${option.value}-desc`}
              />
              <FieldContent>
                <FieldLabel htmlFor={`${id}-scope-${option.value}`}>{option.label}</FieldLabel>
                <FieldDescription id={`${id}-scope-${option.value}-desc`}>
                  {option.description}
                </FieldDescription>
              </FieldContent>
            </Field>
          ))}
        </RadioGroup>
      </SettingsRow>
    </SettingsSection>
  );
}
