import * as RemoteMultipleExamples from './async-multi-select.examples.js';
import * as RemoteExamples from './async-combobox.examples.js';
import * as MultipleExamples from './multi-select.examples.js';
import { useArgs } from "storybook/preview-api";
import * as React from "react";
import * as P from "@ringkits/ui/basic";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within, waitFor } from "storybook/test";
import { ComboboxDemo } from "../../../../packages/ui/src/basic/catalog.js";

const meta = { id: "基础-combobox",
  title: "基础/Combobox 组合框",
  component: ComboboxDemo,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "可搜索选项、清除与空结果。 使用官方 shadcn Base UI / base-nova 组合 API；交互只更新本地示例状态。",
      },
    },
  },
} satisfies Meta<typeof ComboboxDemo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "交互演示",
  render: () => <ComboboxDemo />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const input = canvas.getByRole("combobox", { name: "查找技术栈" });
    await userEvent.type(input, "Tail");
    await userEvent.click(
      await body.findByRole("option", { name: "Tailwind CSS" }),
    );
    await expect(canvas.getByText("已选择：Tailwind CSS")).toBeVisible();
  },
};

function TechnologyPicker({
  disabled = false,
  empty = false,
  initial = null,
  invalid = false,
}: {
  disabled?: boolean;
  empty?: boolean;
  initial?: string | null;
  invalid?: boolean;
}) {
  const [value, setValue] = React.useState<string | null>(initial);
  const items = empty
    ? []
    : ["React", "TypeScript", "Tailwind CSS", "Storybook", "Base UI"];
  return (
    <div className="w-full max-w-sm">
      <P.Combobox
        items={items}
        value={value}
        onValueChange={setValue}
        disabled={disabled}
      >
        <P.ComboboxInput
          aria-label="查找技术栈"
          placeholder="输入名称筛选…"
          showClear
          triggerLabel="显示或隐藏技术栈选项"
          disabled={disabled}
          aria-invalid={invalid || undefined}
        />
        <P.ComboboxContent>
          <P.ComboboxEmpty>没有匹配项</P.ComboboxEmpty>
          <P.ComboboxList>
            {(item: string) => (
              <P.ComboboxItem key={item} value={item}>
                {item}
              </P.ComboboxItem>
            )}
          </P.ComboboxList>
        </P.ComboboxContent>
      </P.Combobox>
    </div>
  );
}
export const Default: Story = {
  name: "状态 · 未选择",
  render: () => <TechnologyPicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(
      await canvas.findByRole("button", { name: "显示或隐藏技术栈选项" }),
    );
    await userEvent.click(
      await body.findByRole("option", { name: "TypeScript" }),
    );
    await expect(
      canvas.getByRole("combobox", { name: "查找技术栈" }),
    ).toHaveValue("TypeScript");
    await userEvent.click(
      await canvas.findByRole("button", { name: "Clear selection" }),
    );
    await waitFor(() =>
      expect(canvas.getByRole("combobox", { name: "查找技术栈" })).toHaveValue(
        "",
      ),
    );
    await expect(
      await canvas.findByRole("button", { name: "显示或隐藏技术栈选项" }),
    ).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};
export const Selected: Story = {
  name: "状态 · 已选择可清除",
  render: () => <TechnologyPicker initial="TypeScript" />,
};
export const Disabled: Story = {
  name: "状态 · 禁用",
  render: () => <TechnologyPicker disabled initial="React" />,
};
export const Empty: Story = {
  name: "状态 · 无可选项",
  render: () => <TechnologyPicker empty />,
};
export const Invalid: Story = {
  name: "状态 · 校验错误",
  render: () => <TechnologyPicker invalid />,
};

type PlaygroundArgs = { value: "none" | "React" | "TypeScript" | "Tailwind CSS" | "Storybook" | "Base UI"; disabled: boolean; showClear: boolean; showTrigger: boolean; placeholder: string; empty: boolean };
export const Playground: StoryObj<PlaygroundArgs> = {
  name: "参数调试",
  args: { value: "none", disabled: false, showClear: true, showTrigger: true, placeholder: "输入名称筛选…", empty: false },
  argTypes: {
    value: { control: "select", options: ["none", "React", "TypeScript", "Tailwind CSS", "Storybook", "Base UI"], description: "none 映射为 null；其余为 Combobox.value。" },
    disabled: { control: "boolean" }, showClear: { control: "boolean", description: "ComboboxInput.showClear" }, showTrigger: { control: "boolean", description: "ComboboxInput.showTrigger" },
    placeholder: { control: "text", description: "ComboboxInput.placeholder" },
    empty: { control: "boolean", description: "组合示例：items 使用空列表", table: { category: "组合示例" } },
  },
  parameters: { controls: { include: ["value", "disabled", "showClear", "showTrigger", "placeholder", "empty"] } },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    const items: Exclude<PlaygroundArgs["value"], "none">[] = args.empty ? [] : ["React", "TypeScript", "Tailwind CSS", "Storybook", "Base UI"];
    return <div className="w-full max-w-sm"><P.Combobox items={items} value={args.value === "none" ? null : args.value} onValueChange={(value) => updateArgs({ value: value ?? "none" })} disabled={args.disabled}>
      <P.ComboboxInput aria-label="查找技术栈" placeholder={args.placeholder} showClear={args.showClear} showTrigger={args.showTrigger} triggerLabel="显示或隐藏技术栈选项" disabled={args.disabled} />
      <P.ComboboxContent><P.ComboboxEmpty>没有匹配项</P.ComboboxEmpty><P.ComboboxList>{(item: string) => <P.ComboboxItem key={item} value={item}>{item}</P.ComboboxItem>}</P.ComboboxList></P.ComboboxContent>
    </P.Combobox></div>;
  },
};

export const MultipleDefault = { ...MultipleExamples.Default, name: '多选 · 搜索、选择与移除' };
export const MultipleDisabled = { ...MultipleExamples.Disabled, name: '多选 · 状态 · 禁用' };
export const MultipleLoading = { ...MultipleExamples.Loading, name: '多选 · 加载选项' };
export const MultipleEmpty = { ...MultipleExamples.Empty, name: '多选 · 无可选项' };
export const MultipleInvalid = { ...MultipleExamples.Invalid, name: '多选 · 字段错误' };
export const MultipleUnselected = { ...MultipleExamples.Unselected, name: '多选 · 尚未选择' };
export const MultipleGrouped = { ...MultipleExamples.Grouped, name: '多选 · 分组选项' };
export const MultiplePartialSelection = { ...MultipleExamples.PartialSelection, name: '多选 · 局部全选与半选' };
export const MultipleDisabledBoundary = { ...MultipleExamples.DisabledBoundary, name: '多选 · 禁用项批量边界' };
export const MultipleCreateOption = { ...MultipleExamples.CreateOption, name: '多选 · 创建新项' };
export const MultipleFilteredBulk = { ...MultipleExamples.FilteredBulk, name: '多选 · 筛选范围批量操作' };
export const MultipleVirtualLarge = { ...MultipleExamples.VirtualLarge, name: '多选 · 五万项虚拟弹层' };
export const MultipleVirtualVariableRows = { ...MultipleExamples.VirtualVariableRows, name: '多选 · 可变选项高度' };
export const MultipleVirtualRange = { ...MultipleExamples.VirtualRange, name: '多选 · 虚拟范围回调' };
export const MultiplePlayground = { ...MultipleExamples.Playground, name: '多选 · 参数调试' };

export const RemoteOverview = { ...RemoteExamples.Overview, name: '异步单选 · 总览对比' };
export const RemoteDefault = { ...RemoteExamples.Default, name: '异步单选 · 查询与选择' };
export const RemoteMinimumQuery = { ...RemoteExamples.MinimumQuery, name: '异步单选 · 最少查询字符' };
export const RemoteLoading = { ...RemoteExamples.Loading, name: '异步单选 · 状态 · 加载中' };
export const RemoteEmpty = { ...RemoteExamples.Empty, name: '异步单选 · 无结果' };
export const RemoteErrorRetry = { ...RemoteExamples.ErrorRetry, name: '异步单选 · 失败与重试' };
export const RemoteStaleResults = { ...RemoteExamples.StaleResults, name: '异步单选 · 过期结果保护' };
export const RemoteSelectedCache = { ...RemoteExamples.SelectedCache, name: '异步单选 · 选中项缓存' };
export const RemoteDisabled = { ...RemoteExamples.Disabled, name: '异步单选 · 状态 · 禁用' };
export const RemoteInvalid = { ...RemoteExamples.Invalid, name: '异步单选 · 字段错误' };
export const RemotePlayground = { ...RemoteExamples.Playground, name: '异步单选 · 参数调试' };

export const RemoteMultipleOverview = { ...RemoteMultipleExamples.Overview, name: '异步多选 · 总览对比' };
export const RemoteMultipleDefault = { ...RemoteMultipleExamples.Default, name: '异步多选 · 查询、选择与移除' };
export const RemoteMultipleMinimumQuery = { ...RemoteMultipleExamples.MinimumQuery, name: '异步多选 · 最少查询字符' };
export const RemoteMultipleLoading = { ...RemoteMultipleExamples.Loading, name: '异步多选 · 状态 · 加载中' };
export const RemoteMultipleEmpty = { ...RemoteMultipleExamples.Empty, name: '异步多选 · 无结果' };
export const RemoteMultipleErrorRetry = { ...RemoteMultipleExamples.ErrorRetry, name: '异步多选 · 失败与重试' };
export const RemoteMultipleStaleResults = { ...RemoteMultipleExamples.StaleResults, name: '异步多选 · 过期结果保护' };
export const RemoteMultipleSelectedCache = { ...RemoteMultipleExamples.SelectedCache, name: '异步多选 · 已选标签跨结果保留' };
export const RemoteMultipleGroupedResults = { ...RemoteMultipleExamples.GroupedResults, name: '异步多选 · 分组结果' };
export const RemoteMultiplePartialSelection = { ...RemoteMultipleExamples.PartialSelection, name: '异步多选 · 当前结果半选' };
export const RemoteMultiplePageBulkSelection = { ...RemoteMultipleExamples.PageBulkSelection, name: '异步多选 · 当前结果批量选择' };
export const RemoteMultipleCreateOption = { ...RemoteMultipleExamples.CreateOption, name: '异步多选 · 异步创建新项' };
export const RemoteMultipleCreateFailure = { ...RemoteMultipleExamples.CreateFailure, name: '异步多选 · 创建失败' };
export const RemoteMultipleDisabledBoundary = { ...RemoteMultipleExamples.DisabledBoundary, name: '异步多选 · 禁用项批量边界' };
export const RemoteMultipleVirtualRemotePages = { ...RemoteMultipleExamples.VirtualRemotePages, name: '异步多选 · 虚拟远程分页' };
export const RemoteMultipleVirtualLoadFailure = { ...RemoteMultipleExamples.VirtualLoadFailure, name: '异步多选 · 远程增量失败' };
export const RemoteMultipleDisabled = { ...RemoteMultipleExamples.Disabled, name: '异步多选 · 状态 · 禁用' };
export const RemoteMultipleInvalid = { ...RemoteMultipleExamples.Invalid, name: '异步多选 · 字段错误' };
export const RemoteMultipleFormValue = { ...RemoteMultipleExamples.FormValue, name: '异步多选 · 原生表单值' };
export const RemoteMultiplePlayground = { ...RemoteMultipleExamples.Playground, name: '异步多选 · 参数调试' };
