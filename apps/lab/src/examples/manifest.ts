export interface CuratedExampleMeta {
  name: string;
  title: string;
  file: string;
}

export interface CuratedComponentMeta {
  primary: CuratedExampleMeta;
  examples: CuratedExampleMeta[];
}

/** Stories selected for public reading. The full state matrix lives in Storybook. */
export const publishedStoryExamples: Partial<Record<string, readonly string[]>> = {
  'date-picker': [
    'DateLocalizedOrder',
    'DateDisabledDates',
    'TimeWithSeconds',
    'DateTimeLocalDateTime',
    'RangeInteractive',
    'DateTimeRangeTimeZoneMetadata',
    'CalendarMultiple',
  ],
  'image-gallery': ['Single', 'WithoutThumbnails', 'Loading', 'ErrorState'],
};

export const curatedExampleManifest: Record<string, CuratedComponentMeta> = {
  'button-group': {
    primary: {
      name: 'Basic',
      title: '相邻操作与状态文字',
      file: 'apps/lab/src/examples/button-group/basic.tsx',
    },
    examples: [
      {
        name: 'Vertical',
        title: '纵向排列',
        file: 'apps/lab/src/examples/button-group/vertical.tsx',
      },
      {
        name: 'Split',
        title: '拆分按钮与下拉菜单',
        file: 'apps/lab/src/examples/button-group/split.tsx',
      },
      {
        name: 'States',
        title: '独立禁用与加载态',
        file: 'apps/lab/src/examples/button-group/states.tsx',
      },
    ],
  },
  collapsible: {
    primary: {
      name: 'FileList',
      title: '文件列表折叠',
      file: 'apps/lab/src/examples/collapsible/file-list.tsx',
    },
    examples: [
      {
        name: 'Controlled',
        title: '由外部控制展开与多实例',
        file: 'apps/lab/src/examples/collapsible/controlled.tsx',
      },
      {
        name: 'RowTrigger',
        title: '整行触发器',
        file: 'apps/lab/src/examples/collapsible/row-trigger.tsx',
      },
    ],
  },
  'settings-section': {
    primary: {
      name: 'Basic',
      title: '桌面通知设置行',
      file: 'apps/lab/src/examples/settings-section/basic.tsx',
    },
    examples: [
      {
        name: 'RowAssociation',
        title: '行标签关联与纵向选项',
        file: 'apps/lab/src/examples/settings-section/row-association.tsx',
      },
      {
        name: 'PlainAndFooter',
        title: '平铺样式与窄容器操作',
        file: 'apps/lab/src/examples/settings-section/plain-and-footer.tsx',
      },
      {
        name: 'DialogTrigger',
        title: '弹窗内的设置分区',
        file: 'apps/lab/src/examples/settings-section/dialog-trigger.tsx',
      },
    ],
  },
  input: {
    primary: {
      name: 'Basic',
      title: '受控输入与状态说明',
      file: 'apps/lab/src/examples/input/basic.tsx',
    },
    examples: [
      {
        name: 'Sizes',
        title: '高度档位',
        file: 'apps/lab/src/examples/input/sizes.tsx',
      },
      {
        name: 'States',
        title: '错误、只读与禁用',
        file: 'apps/lab/src/examples/input/states.tsx',
      },
      {
        name: 'Types',
        title: '原生输入类型',
        file: 'apps/lab/src/examples/input/types.tsx',
      },
    ],
  },
};
