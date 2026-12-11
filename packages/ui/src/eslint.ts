import { tokenCatalog } from '@ringkits/tokens/catalog';

const validTokens = new Set(
  tokenCatalog.map((entry) => entry.cssVariable).filter((name): name is string => Boolean(name)),
);

const NATIVE_REPLACEMENTS: Record<string, string> = {
  button: 'Button from @ringkits/ui/basic',
  input: 'Input / Checkbox / RadioGroup / Slider from @ringkits/ui/basic',
  select: 'SelectInput or Combobox from @ringkits/ui/basic',
  textarea: 'Textarea from @ringkits/ui/basic',
  details: 'Collapsible or Accordion from @ringkits/ui/basic',
  summary: 'CollapsibleTrigger or AccordionTrigger from @ringkits/ui/basic',
};

const RUI_TOKEN_RE = /--rui-[a-z0-9-]+/g;

interface EstreeNode {
  type: string;
  name?: { type: string; name?: string } | string;
  attributes?: Array<{
    type: string;
    name?: { type: string; name?: string };
    value?: { type: string; value?: unknown };
  }>;
  value?: unknown;
  quasis?: Array<{ value?: { raw?: string } }>;
}

interface EslintContext {
  report: (descriptor: { node: EstreeNode; message: string }) => void;
}

function getJsxTagName(node: EstreeNode): string | undefined {
  if (typeof node.name === 'object' && node.name?.type === 'JSXIdentifier') {
    return node.name.name;
  }
  return undefined;
}

function isAllowedNativeInput(node: EstreeNode): boolean {
  const typeAttr = node.attributes?.find(
    (attr) => attr.type === 'JSXAttribute' && attr.name?.name === 'type',
  );
  const value = typeAttr?.value?.type === 'Literal' ? typeAttr.value.value : undefined;
  return value === 'hidden' || value === 'file';
}

const noNativeControlsRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Use Ring UI / Base UI interactive controls instead of bare HTML controls.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    return {
      JSXOpeningElement(node: EstreeNode) {
        const tag = getJsxTagName(node);
        if (!tag) return;
        const replacement = NATIVE_REPLACEMENTS[tag];
        if (!replacement) return;
        if (tag === 'input' && isAllowedNativeInput(node)) return;
        context.report({
          node,
          message: `Avoid bare <${tag}>; use ${replacement} so theme, focus, and density stay consistent.`,
        });
      },
    };
  },
};

const noUnknownTokenRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Disallow undefined static --rui-* CSS custom properties.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    function inspectText(node: EstreeNode, text: string) {
      for (const match of text.matchAll(RUI_TOKEN_RE)) {
        const token = match[0];
        if (!validTokens.has(token)) {
          context.report({
            node,
            message: `Undefined Ring UI token "${token}". Check @ringkits/tokens/catalog or skills/ring-ui/references/tokens.md.`,
          });
        }
      }
    }
    return {
      Literal(node: EstreeNode) {
        if (typeof node.value === 'string' && node.value.includes('--rui-')) {
          inspectText(node, node.value);
        }
      },
      TemplateLiteral(node: EstreeNode) {
        for (const quasi of node.quasis ?? []) {
          const raw = quasi.value?.raw;
          if (raw && raw.includes('--rui-')) inspectText(node, raw);
        }
      },
    };
  },
};

const noRadixAsChildRule = {
  meta: {
    type: 'problem' as const,
    docs: {
      description: 'Ring UI uses Base UI render props instead of Radix asChild.',
    },
    schema: [],
  },
  create(context: EslintContext) {
    return {
      JSXAttribute(node: EstreeNode) {
        const attrName =
          typeof node.name === 'object' && node.name?.type === 'JSXIdentifier'
            ? node.name.name
            : undefined;
        if (attrName === 'asChild') {
          context.report({
            node,
            message: 'Ring UI is built on Base UI; replace `asChild` with `render={<... />}`.',
          });
        }
      },
    };
  },
};

export const rules = {
  'no-native-controls': noNativeControlsRule,
  'no-unknown-token': noUnknownTokenRule,
  'no-radix-as-child': noRadixAsChildRule,
};

export const plugin = {
  meta: {
    name: '@ringkits/ui/eslint',
  },
  rules,
};

export const configs = {
  recommended: {
    name: 'ring-ui/recommended',
    plugins: {
      'ring-ui': plugin,
    },
    rules: {
      'ring-ui/no-native-controls': 'error' as const,
      'ring-ui/no-unknown-token': 'error' as const,
      'ring-ui/no-radix-as-child': 'error' as const,
    },
  },
};

export default {
  ...plugin,
  configs,
};
