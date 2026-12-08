import { useState } from 'react';
import { ChevronLeft, ChevronRight, Redo2, Undo2 } from 'lucide-react';
import { Button, ButtonGroup, ButtonGroupText } from '@ringkits/ui/basic';

export default function ButtonGroupBasicExample() {
  const [page, setPage] = useState(2);
  const [historyStep, setHistoryStep] = useState(1);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="分页">
        <Button
          variant="outline"
          size="icon"
          aria-label="上一页"
          disabled={page <= 1}
          onClick={() => setPage((value) => Math.max(1, value - 1))}
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <ButtonGroupText aria-live="polite">{page} / 5</ButtonGroupText>
        <Button
          variant="outline"
          size="icon"
          aria-label="下一页"
          disabled={page >= 5}
          onClick={() => setPage((value) => Math.min(5, value + 1))}
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="编辑历史">
        <Button
          variant="outline"
          size="icon"
          aria-label="撤销"
          disabled={historyStep <= 0}
          onClick={() => setHistoryStep((value) => Math.max(0, value - 1))}
        >
          <Undo2 aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="重做"
          disabled={historyStep >= 3}
          onClick={() => setHistoryStep((value) => Math.min(3, value + 1))}
        >
          <Redo2 aria-hidden="true" />
        </Button>
      </ButtonGroup>
    </div>
  );
}
