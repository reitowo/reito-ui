import { useArgs } from "storybook/preview-api";
import * as P from "@ringkits/ui/basic";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import FileDisclosure from "../../../lab/src/examples/collapsible/file-list.js";
import RowDisclosure from "../../../lab/src/examples/collapsible/row-trigger.js";

const meta = { id: "基础-collapsible",
  title: "基础/Collapsible 折叠区域",
  component: P.Collapsible,

  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "按需展开的辅助内容。 使用官方 shadcn Base UI / base-nova 组合 API；交互只更新本地示例状态。",
      },
    },
  },
} satisfies Meta<typeof P.Collapsible>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "交互演示",
  render: () => <FileDisclosure />,
};

export const Default: Story = {
  name: "状态 · 默认收起",
  args: { defaultOpen: false },
  render: (args) => <FileDisclosure {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "变更文件 3" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    await userEvent.keyboard("{Enter}");
    await waitFor(() => expect(canvas.getByText("tokens.json")).toBeVisible());
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await userEvent.keyboard(" ");
    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
  },
};
export const Expanded: Story = {
  name: "状态 · 默认展开",
  args: { defaultOpen: true },
  render: (args) => <FileDisclosure {...args} />,
};
export const Row: Story = {
  name: "行式触发器",
  render: () => <RowDisclosure />,
};
export const Disabled: Story = {
  name: "状态 · 禁用",
  args: { disabled: true },
  render: (args) => <FileDisclosure {...args} />,
};

type PlaygroundArgs = { open: boolean; disabled: boolean };
export const Playground: StoryObj<PlaygroundArgs> = {
  name: "参数调试",
  args: { open: false, disabled: false },
  argTypes: { open: { control: "boolean" }, disabled: { control: "boolean" } },
  parameters: { controls: { include: ["open", "disabled"] } },
  render: function PlaygroundRender(args) {
    const [, updateArgs] = useArgs<PlaygroundArgs>();
    return <FileDisclosure open={args.open} disabled={args.disabled} onOpenChange={(open) => updateArgs({ open })} />;
  },
};
