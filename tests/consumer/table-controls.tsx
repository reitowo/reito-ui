import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Inline,
  Input,
  Stack,
  Theme,
} from '@ringkits/ui/basic';
import { DataTable } from '@ringkits/ui/complex';
import { useState } from 'react';

export function TwinEditableTables() {
  return (
    <>
      {['待办', '归档'].map((caption) => (
        <DataTable
          key={caption}
          caption={caption}
          data={[{ id: '条目:1/%', name: '记录' }]}
          getRowId={(item) => item.id}
          columns={[{ accessorKey: 'name', header: '名称' }]}
          editMode="row"
          editableColumns={[{ id: 'name', label: '名称', required: true }]}
          onEditCommit={() => undefined}
        />
      ))}
    </>
  );
}

// 仅通过编译后的公开包组合，复现应用的行内按钮及设置弹层，不添加应用 CSS。
export function TableControlsDemo() {
  const [direction, setDirection] = useState<'none' | 'ascending' | 'descending'>('none');
  return (
    <Stack inset>
      <DataTable mode="basic" aria-label="排序表头">
        <DataTable.Header>
          <DataTable.Row>
            <DataTable.Head aria-sort={direction}>
              <DataTable.SortButton
                direction={direction}
                onClick={() => setDirection(direction === 'ascending' ? 'descending' : 'ascending')}
              >
                用户
              </DataTable.SortButton>
            </DataTable.Head>
            <DataTable.Head aria-sort="descending">
              <DataTable.SortButton direction="descending" disabled>
                金额
              </DataTable.SortButton>
            </DataTable.Head>
          </DataTable.Row>
        </DataTable.Header>
        <DataTable.Body>
          <DataTable.Row>
            <DataTable.Head scope="row">li.chen</DataTable.Head>
            <DataTable.Cell>120.00</DataTable.Cell>
          </DataTable.Row>
        </DataTable.Body>
      </DataTable>
      <Button data-testid="toolbar-button">刷新</Button>
      <DataTable mode="basic" aria-label="账号">
        <DataTable.Header>
          <DataTable.Row>
            <DataTable.Head>名称</DataTable.Head>
            <DataTable.Head>操作</DataTable.Head>
          </DataTable.Row>
        </DataTable.Header>
        <DataTable.Body>
          <DataTable.Row data-testid="action-row">
            <DataTable.Cell>测试服务号</DataTable.Cell>
            <DataTable.Cell>
              <Inline>
                <Dialog>
                  <DialogTrigger render={<Button variant="outline" data-testid="row-button" />}>
                    设置
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>账号设置</DialogTitle>
                      <DialogDescription>本地组件示例，不提交真实设置。</DialogDescription>
                    </DialogHeader>
                    <Input aria-label="名称" defaultValue="测试服务号" />
                    <DialogFooter>
                      <DialogClose render={<Button data-testid="dialog-button" />}>
                        关闭
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Button disabled data-testid="row-disabled">
                  停用
                </Button>
              </Inline>
            </DataTable.Cell>
          </DataTable.Row>
          <DataTable.Row>
            <DataTable.Cell>显式尺寸</DataTable.Cell>
            <DataTable.Cell>
              <Button size="default" data-testid="row-explicit">
                常规尺寸
              </Button>
            </DataTable.Cell>
          </DataTable.Row>
        </DataTable.Body>
      </DataTable>
      <Theme defaults={{ Button: { size: 'lg' } }}>
        <DataTable mode="basic" aria-label="主题覆盖">
          <DataTable.Body>
            <DataTable.Row>
              <DataTable.Cell>
                <Inline>
                  <Button data-testid="row-themed">主题尺寸</Button>
                  <Button size="xs" data-testid="row-themed-explicit">
                    显式 XS
                  </Button>
                </Inline>
              </DataTable.Cell>
            </DataTable.Row>
          </DataTable.Body>
        </DataTable>
      </Theme>
    </Stack>
  );
}
