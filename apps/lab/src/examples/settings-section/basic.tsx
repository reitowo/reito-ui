import { useId, useState } from 'react';
import { Bell } from 'lucide-react';
import { Switch } from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

export default function SettingsSectionBasicExample() {
  const id = useId();
  const [desktopNotify, setDesktopNotify] = useState(true);

  return (
    <SettingsSection title="通知设置" description="开启或关闭桌面提醒。">
      <SettingsRow
        label="桌面通知"
        htmlFor={`${id}-desktop`}
        description="任务完成或收到重要回复时发送通知。"
        descriptionId={`${id}-desktop-desc`}
        icon={<Bell aria-hidden="true" />}
      >
        <Switch
          id={`${id}-desktop`}
          aria-describedby={`${id}-desktop-desc`}
          checked={desktopNotify}
          onCheckedChange={setDesktopNotify}
        />
      </SettingsRow>
    </SettingsSection>
  );
}
