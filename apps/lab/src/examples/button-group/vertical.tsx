import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button, ButtonGroup } from '@ringkits/ui/basic';

export default function ButtonGroupVerticalExample() {
  const [zoom, setZoom] = useState(100);

  return (
    <div className="flex items-center gap-4">
      <ButtonGroup orientation="vertical" aria-label="缩放比例">
        <Button
          variant="outline"
          size="icon"
          aria-label="放大"
          disabled={zoom >= 200}
          onClick={() => setZoom((value) => Math.min(200, value + 25))}
        >
          <Plus aria-hidden="true" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="缩小"
          disabled={zoom <= 50}
          onClick={() => setZoom((value) => Math.max(50, value - 25))}
        >
          <Minus aria-hidden="true" />
        </Button>
      </ButtonGroup>
      <span className="text-sm tabular-nums text-muted-foreground" aria-live="polite">
        当前缩放 {zoom}%
      </span>
    </div>
  );
}
