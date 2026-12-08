import { useState } from 'react';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  SelectInput,
} from '@ringkits/ui/basic';
import { ReviewNotes } from './ReviewNotes';
import type { EventInput, ItemState } from './model';

export function ArchivedReviews({
  records,
  ready,
  save,
}: {
  records: [string, ItemState][];
  ready: boolean;
  save: (event: EventInput) => Promise<void>;
}) {
  const [choice, setChoice] = useState('');
  const selected = records.find(([id]) => id === choice) ?? records[0];
  if (!selected) return null;
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="ghost" size="xs" />}>归档备注</DialogTrigger>
      <DialogContent className="max-h-[80dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>归档备注</DialogTitle>
          <DialogDescription>已移除组件的评审记录。</DialogDescription>
        </DialogHeader>
        <SelectInput
          aria-label="原组件"
          value={selected[0]}
          onValueChange={setChoice}
          options={records.map(([id, item]) => ({
            value: id,
            label: id + ' · ' + item.notes.length + ' 条',
          }))}
        />
        <ReviewNotes
          key={selected[0]}
          id={selected[0]}
          item={selected[1]}
          ready={ready}
          library="ring"
          save={save}
          archived
        />
      </DialogContent>
    </Dialog>
  );
}
