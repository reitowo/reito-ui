import { useId, useState } from 'react';
import {
  Button,
  Inline,
  Input,
  Page,
  SelectInput,
  Stack,
  Switch,
  Text,
} from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

const regionOptions = [
  { value: 'cn-shanghai', label: '华东（上海）' },
  { value: 'ap-tokyo', label: '亚太（东京）' },
  { value: 'us-west', label: '美西（旧金山）' },
];

export function SettingsPageBlock() {
  const nameId = useId();
  const regionId = useId();
  const notifyId = useId();
  const autosaveId = useId();

  const [workspaceName, setWorkspaceName] = useState('RingKits 工作区');
  const [region, setRegion] = useState('cn-shanghai');
  const [notifications, setNotifications] = useState(true);
  const [autosave, setAutosave] = useState(true);
  const [savedNotice, setSavedNotice] = useState('');

  function handleSave() {
    setSavedNotice('设置已保存');
  }

  function handleReset() {
    setWorkspaceName('RingKits 工作区');
    setRegion('cn-shanghai');
    setNotifications(true);
    setAutosave(true);
    setSavedNotice('已恢复默认设置');
  }

  return (
    <Page
      inset
      title="工作区设置"
      description="管理项目基础信息、默认区域与协作通知偏好。"
      actions={
        <Inline>
          <Button variant="outline" onClick={handleReset}>
            恢复默认
          </Button>
          <Button onClick={handleSave}>保存更改</Button>
        </Inline>
      }
    >
      <Stack gap="section">
        <SettingsSection title="基础信息" description="显示在侧栏导航与团队协作记录中。">
          <SettingsRow
            label="工作区名称"
            description="用于区分不同业务环境或团队空间。"
            htmlFor={nameId}
            orientation="vertical"
          >
            <Input
              id={nameId}
              value={workspaceName}
              onChange={(event) => {
                setWorkspaceName(event.target.value);
                setSavedNotice('');
              }}
            />
          </SettingsRow>
          <SettingsRow label="默认数据区域" description="决定新创建项目的存储与构建节点。" htmlFor={regionId}>
            <SelectInput
              id={regionId}
              value={region}
              options={regionOptions}
              onValueChange={(next) => {
                if (next) setRegion(next);
                setSavedNotice('');
              }}
            />
          </SettingsRow>
          <SettingsRow label="当前版本" description="只读元数据采用纯文本行展示。">
            <Text variant="caption" tone="muted">
              Ring UI · 桌面工作台
            </Text>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection title="协作与同步">
          <SettingsRow
            label="构建与评审通知"
            description="当检查失败或有新的变更评审时发送桌面提醒。"
            htmlFor={notifyId}
          >
            <Switch
              id={notifyId}
              checked={notifications}
              onCheckedChange={(checked) => {
                setNotifications(checked);
                setSavedNotice('');
              }}
            />
          </SettingsRow>
          <SettingsRow
            label="自动保存草稿"
            description="编辑表单与筛选条件时自动保留本地草稿。"
            htmlFor={autosaveId}
          >
            <Switch
              id={autosaveId}
              checked={autosave}
              onCheckedChange={(checked) => {
                setAutosave(checked);
                setSavedNotice('');
              }}
            />
          </SettingsRow>
        </SettingsSection>

        {savedNotice && (
          <Text variant="caption" tone="muted" role="status">
            {savedNotice}
          </Text>
        )}
      </Stack>
    </Page>
  );
}
