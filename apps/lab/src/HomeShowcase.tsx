import { DataTable } from '@ringkits/ui/complex';
import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import {
  Button,
  Grid,
  Inline,
  Input,
  Label,
  Panel,
  Stack,
  Switch,
} from '@ringkits/ui/basic';
import { SiteLink } from './site/SiteLink';
import { sitePath } from './routes';

export function HomeShowcase() {
  const [saved, setSaved] = useState(false);
  const [sync, setSync] = useState(true);
  return (
    <section className="home-container home-showcase" aria-labelledby="home-showcase-title">
      <div className="home-section-heading">
        <h2 id="home-showcase-title">基础组件</h2>
      </div>
      <Grid minColumnWidth="xs">
        <Panel
          title="操作"
          footer={
            <SiteLink
              className="inline-flex items-center gap-1"
              href={sitePath('docs/components/button')}
            >
              Button <ArrowRight className="size-3" />
            </SiteLink>
          }
        >
          <Inline>
            <Button onClick={() => setSaved(!saved)} icon={saved ? <Check /> : <Plus />}>
              {saved ? '已添加' : '添加项目'}
            </Button>
            <Button variant="outline">取消</Button>
          </Inline>
        </Panel>
        <Panel
          title="设置"
          footer={
            <SiteLink
              className="inline-flex items-center gap-1"
              href={sitePath('docs/components/composition')}
            >
              容器与区域 <ArrowRight className="size-3" />
            </SiteLink>
          }
        >
          <Stack>
            <Label htmlFor="home-project-name">项目名称</Label>
            <Input id="home-project-name" defaultValue="Ring UI" />
            <Inline>
              <Switch id="home-project-sync" checked={sync} onCheckedChange={setSync} />
              <Label htmlFor="home-project-sync">自动同步</Label>
            </Inline>
          </Stack>
        </Panel>
        <Panel
          title="项目文件"
          flush
          footer={
            <SiteLink
              className="inline-flex items-center gap-1"
              href={sitePath('docs/components/data-table')}
            >
              Table <ArrowRight className="size-3" />
            </SiteLink>
          }
        >
          <DataTable mode="basic">
            <DataTable.Header>
              <DataTable.Row>
                <DataTable.Head>名称</DataTable.Head>
                <DataTable.Head>状态</DataTable.Head>
              </DataTable.Row>
            </DataTable.Header>
            <DataTable.Body>
              <DataTable.Row>
                <DataTable.Cell>设计规范</DataTable.Cell>
                <DataTable.Cell>已更新</DataTable.Cell>
              </DataTable.Row>
              <DataTable.Row>
                <DataTable.Cell>组件清单</DataTable.Cell>
                <DataTable.Cell>待检查</DataTable.Cell>
              </DataTable.Row>
            </DataTable.Body>
          </DataTable>
        </Panel>
      </Grid>
    </section>
  );
}
