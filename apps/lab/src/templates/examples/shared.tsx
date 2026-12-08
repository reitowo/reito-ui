import { useEffect, useState } from 'react';

import { Grid, Stack, Text } from '@ringkits/ui/basic';

export function Metrics({ items }: { items: { label: string; value: string; detail?: string }[] }) {
  return (
    <Grid minColumnWidth="xs" className="border-b pb-5">
      {items.map((item) => (
        <Stack key={item.label} gap="small">
          <Text variant="caption" tone="muted">
            {item.label}
          </Text>
          <Text className="text-3xl font-semibold tabular-nums">{item.value}</Text>
          {item.detail && (
            <Text variant="caption" tone="muted">
              {item.detail}
            </Text>
          )}
        </Stack>
      ))}
    </Grid>
  );
}

export function useStoredExample<T>(
  key: string,
  initial: T,
  valid: (value: unknown) => value is T,
  migrate?: (value: unknown) => unknown,
) {
  const [value, setValue] = useState(() => readStoredExample(key, initial, valid, migrate));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Keep the current session usable when storage is unavailable. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}

/** Export exactly the currently resolved rows; no network request. */
export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const csv =
    '\uFEFF' +
    rows
      .map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(','))
      .join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function readStoredExample<T>(
  key: string,
  initial: T,
  valid: (value: unknown) => value is T,
  migrate?: (value: unknown) => unknown,
) {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    const value = migrate ? migrate(parsed) : parsed;
    return valid(value) ? value : initial;
  } catch {
    return initial;
  }
}
