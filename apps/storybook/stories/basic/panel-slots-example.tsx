import { DataTable } from '@ringkits/ui/complex';
import {
  Inline,
  Panel,
  Spinner,
  Stack,
  Text,
} from '@ringkits/ui/basic';

/** Regions own the inset: the table region is flush, loading and error text sit in padded regions. */
export function PanelSlotsExample() {
  return (
    <Stack inset>
      <Panel flush>
        <Panel.Header title="records" />
        <Panel.Content>
          <DataTable mode="basic">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.Head>用户</DataTable.Head>
                <DataTable.Head>操作</DataTable.Head>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              <DataTable.Row>
                <DataTable.Cell>li.chen</DataTable.Cell>
                <DataTable.Cell>发送提醒</DataTable.Cell>
              </DataTable.Row>
            </DataTable.Body>
          </DataTable>
        </Panel.Content>
        <Panel.Footer>
          <Text role="alert" variant="interface" tone="danger">
            暂时无法读取，请重试。
          </Text>
        </Panel.Footer>
      </Panel>
      <Panel flush>
        <Panel.Header title="loading" />
        <Panel.Content flush={false}>
          <Inline role="status">
            <Spinner aria-hidden="true" />
            <Text variant="interface" tone="muted">
              正在读取记录…
            </Text>
          </Inline>
        </Panel.Content>
      </Panel>
    </Stack>
  );
}
