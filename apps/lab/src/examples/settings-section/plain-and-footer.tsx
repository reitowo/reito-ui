import { useState } from 'react';
import { Bell } from 'lucide-react';
import { Button, Switch } from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

export default function SettingsSectionPlainAndFooterExample() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="grid gap-6">
      <SettingsSection title="平铺分组" variant="plain">
        <SettingsRow label="提醒状态">
          <span className="text-sm text-muted-foreground">已开启</span>
        </SettingsRow>
        <SettingsRow label="接收范围">
          <span className="text-sm text-muted-foreground">仅提及我</span>
        </SettingsRow>
      </SettingsSection>

      <div className="max-w-[var(--rui-container-xs)]">
        <SettingsSection
          title="窄容器与分区操作"
          footer={
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!enabled}
              onClick={() => setEnabled(false)}
            >
              恢复默认
            </Button>
          }
        >
          <SettingsRow
            label="桌面提醒"
            description="任务完成时显示通知。"
            icon={<Bell aria-hidden="true" />}
          >
            <Switch aria-label="桌面提醒" checked={enabled} onCheckedChange={setEnabled} />
          </SettingsRow>
        </SettingsSection>
      </div>
    </div>
  );
}
