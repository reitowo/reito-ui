import * as React from "react";
import { DatePicker } from "../../../../../packages/ui/src/complex/date-picker.js";
import { DatePickerDemo } from "../../../../../packages/ui/src/complex/date-picker-demo.js";

import type { StoryObj } from "@storybook/react-vite";

type Story = StoryObj<typeof DatePickerDemo>;

const month = new Date(2026, 8, 1);
export const Default: Story = {
  name: "选择 · 单日",
  render: function SingleDate() {
    const [selected, setSelected] = React.useState<Date | undefined>(
      new Date(2026, 8, 6),
    );
    return (
      <DatePicker inline
        mode="date"
        defaultMonth={month}
        value={selected}
        onValueChange={setSelected}
      />
    );
  },
};
export const Multiple: Story = {
  name: "选择 · 多日",
  render: function MultipleDates() {
    const [selected, setSelected] = React.useState<Date[] | undefined>([
      new Date(2026, 8, 6),
      new Date(2026, 8, 9),
    ]);
    return (
      <DatePicker inline
        mode="multiple"
        defaultMonth={month}
        value={selected}
        onValueChange={setSelected}
      />
    );
  },
};
export const Range: Story = {
  name: "选择 · 日期范围",
  render: function DateRange() {
    const [selected, setSelected] = React.useState<{
      from: Date | undefined;
      to?: Date;
    }>({ from: new Date(2026, 8, 6), to: new Date(2026, 8, 10) });
    return (
      <DatePicker inline
        mode="range"
        defaultMonth={month}
        value={selected}
        onValueChange={(value) => setSelected(value ?? { from: undefined })}
      />
    );
  },
};
export const DisabledDates: Story = {
  name: "状态 · 禁用周末",
  render: () => (
    <DatePicker inline
      mode="date"
      defaultMonth={month}
      disabled={{ dayOfWeek: [0, 6] }}
    />
  ),
};
export const DropdownCaption: Story = {
  name: "导航 · 月年选择器",
  render: () => (
    <DatePicker inline mode="date" defaultMonth={month} captionLayout="dropdown" />
  ),
};

type PlaygroundArgs = { captionLayout: "label" | "dropdown" | "dropdown-months" | "dropdown-years"; numberOfMonths: number; showOutsideDays: boolean; fixedWeeks: boolean; disabled: boolean };
export const Playground: StoryObj<PlaygroundArgs> = {
  name: "参数调试",
  args: { captionLayout: "label", numberOfMonths: 1, showOutsideDays: true, fixedWeeks: false, disabled: false },
  argTypes: {
    captionLayout: { control: "select", options: ["label", "dropdown", "dropdown-months", "dropdown-years"] },
    numberOfMonths: { control: { type: "range", min: 1, max: 2, step: 1 } },
    showOutsideDays: { control: "boolean" }, fixedWeeks: { control: "boolean" }, disabled: { control: "boolean" },
  },
  parameters: { controls: { include: ["captionLayout", "numberOfMonths", "showOutsideDays", "fixedWeeks", "disabled"] } },
  render: function PlaygroundRender(args) {
    const [selected, setSelected] = React.useState<Date | undefined>(new Date(2026, 8, 6));
    return <DatePicker inline mode="date" defaultMonth={month} value={selected} onValueChange={setSelected} {...args} />;
  },
};
