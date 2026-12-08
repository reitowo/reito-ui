import { useEffect, useMemo } from 'react';
import { SelectInput } from '@ringkits/ui/basic';
import rawCatalog from './catalog.json';
import { decisions, type ItemState, type ReviewItem, type ReviewState } from './model';
import { ArchivedReviews } from './ArchivedReviews';
import { useReview } from './use-review';

const catalog: ReviewItem[] = rawCatalog;
const byId = new Map(catalog.map((item) => [item.id, item]));
const defaultState: ItemState = { decision: '待讨论', notes: [] };

const reviewFilters = ['全部状态', '有待处理备注', '有备注', ...decisions] as const;
const filterOptions = reviewFilters.map((value) => ({ value, label: value }));

export function matchesReviewFilter(componentId: string, filter: string, state: ReviewState | null) {
  if (!state || !filter || filter === '全部状态') return true;
  const record = state[componentId] ?? defaultState;
  if (filter === '有待处理备注') return record.notes.some((note) => !note.resolved);
  if (filter === '有备注') return record.notes.length > 0;
  return record.decision === filter;
}

export default function DirectoryReviewAddon({
  filter,
  onFilterChange,
  onStateChange,
}: {
  filter: string;
  onFilterChange: (value: string) => void;
  onStateChange: (state: ReviewState) => void;
}) {
  const { state, ready, save } = useReview();
  useEffect(() => {
    if (ready) onStateChange(state);
  }, [onStateChange, ready, state]);

  const archivedRecords = useMemo(
    () =>
      Object.entries(state).filter(([key, value]) => !byId.has(key) && value.notes.length > 0),
    [state],
  );

  return (
    <>
      <SelectInput
        aria-label="评审状态筛选"
        options={filterOptions}
        value={filter}
        onValueChange={onFilterChange}
      />
      {archivedRecords.length > 0 && (
        <ArchivedReviews records={archivedRecords} ready={ready} save={save} />
      )}
    </>
  );
}
