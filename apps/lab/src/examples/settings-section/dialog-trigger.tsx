import { useId, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Switch,
} from '@ringkits/ui/basic';
import { SettingsRow, SettingsSection } from '@ringkits/ui/complex';

export default function SettingsSectionDialogExample() {
  const id = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(true);
  const [draft, setDraft] = useState(saved);
  const [status, setStatus] = useState('');

  function changeOpen(next: boolean) {
    if (next) setDraft(saved);
    setOpen(next);
  }

  return (
    <div className="grid justify-items-start gap-2">
      <Dialog open={open} onOpenChange={changeOpen}>
        <DialogTrigger render={<Button variant="outline" />}>打开提醒设置</DialogTrigger>
        <DialogContent initialFocus={titleRef} className="sm:max-w-lg" aria-describedby={undefined}>
          <DialogHeader className="pr-8">
            <DialogTitle ref={titleRef} tabIndex={-1} className="outline-none">
              提醒设置
            </DialogTitle>
          </DialogHeader>
          <SettingsSection title="通知偏好" variant="plain">
            <SettingsRow label="桌面通知" htmlFor={id}>
              <Switch id={id} checked={draft} onCheckedChange={setDraft} />
            </SettingsRow>
          </SettingsSection>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>取消</DialogClose>
            <Button
              onClick={() => {
                setSaved(draft);
                setStatus(draft ? '已开启桌面通知' : '已关闭桌面通知');
                setOpen(false);
              }}
            >
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {status && (
        <p role="status" className="text-xs text-muted-foreground">
          {status}
        </p>
      )}
    </div>
  );
}
