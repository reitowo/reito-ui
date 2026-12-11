import { panelSurfaceClassName, surfaceTransitionClassName } from '../recipes/index.js';
import { isComposingKey } from '../lib/keyboard.js';
import { FileInput } from '../primitives/form-input.js';
import {
  Fragment,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
  type JSONContent,
} from '@tiptap/react';
import { DragHandle } from '@tiptap/extension-drag-handle-react';
import TiptapImage from '@tiptap/extension-image';
import { Markdown } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';
import { Emoji, type EmojiItem } from '@tiptap/extension-emoji';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { TextAlign } from '@tiptap/extension-text-align';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Braces,
  GripVertical,
  Heading1,
  Heading2,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  RotateCcw,
  Smile,
  Sparkles,
  Strikethrough,
  Underline,
  Undo2,
  Unlink2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../lib/utils.js';
import { Button } from '../primitives/button.js';
import { Input } from '../primitives/input.js';
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '../primitives/popover.js';
import { Progress } from '../primitives/progress.js';
import { Separator } from '../primitives/separator.js';
import { Spinner } from '../primitives/spinner.js';
import {
  createRichTextEditorSuggestionExtensions,
  richTextEditorDefaultSlashCommands,
  richTextEditorSlashCommands,
  type RichTextEditorMentionItem,
  type RichTextEditorMentionLoader,
  type RichTextEditorSlashCommandName,
  type RichTextEditorSuggestionError,
} from './rich-text-editor-suggestions.js';
import {
  getRichTextEditorBlockTarget,
  getRichTextEditorBlockTargetAt,
  RichTextEditorBlockMenu,
  richTextEditorDefaultBlockActions,
  runRichTextEditorBlockAction,
  type RichTextEditorBlockAction,
  type RichTextEditorBlockTarget,
} from './rich-text-editor-blocks.js';

export {
  richTextEditorDefaultSlashCommands,
  richTextEditorSlashCommands,
} from './rich-text-editor-suggestions.js';
export type {
  RichTextEditorMentionItem,
  RichTextEditorMentionLoader,
  RichTextEditorSlashCommandName,
  RichTextEditorSuggestionError,
} from './rich-text-editor-suggestions.js';
export { richTextEditorDefaultBlockActions } from './rich-text-editor-blocks.js';
export type {
  RichTextEditorBlockAction,
  RichTextEditorBlockTarget,
} from './rich-text-editor-blocks.js';

export type RichTextEditorFormat = 'json' | 'html' | 'markdown';
export type RichTextEditorValue = string | JSONContent;
export type RichTextEditorEmojiName =
  | 'sparkles'
  | 'thumbsup'
  | 'eyes'
  | 'rocket'
  | 'check'
  | 'warning'
  | 'bulb'
  | 'memo';
export type RichTextEditorToolbarItem =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'code'
  | 'clear-format'
  | 'paragraph'
  | 'heading-1'
  | 'heading-2'
  | 'bullet-list'
  | 'ordered-list'
  | 'task-list'
  | 'blockquote'
  | 'block-actions'
  | 'align-left'
  | 'align-center'
  | 'align-right'
  | 'align-justify'
  | 'emoji'
  | 'image'
  | 'ai-complete'
  | 'link'
  | 'unlink'
  | 'undo'
  | 'redo';

export interface RichTextEditorEmojiOption {
  name: RichTextEditorEmojiName;
  emoji: string;
  label: string;
}

export interface RichTextEditorSnapshot {
  json: JSONContent;
  html: string;
  markdown: string;
  text: string;
  isEmpty: boolean;
}

export interface RichTextEditorContentError {
  format: RichTextEditorFormat;
  value: RichTextEditorValue;
  message: string;
  cause?: unknown;
}

export interface RichTextEditorImageValue {
  src: string;
  alt?: string;
  title?: string;
}

export interface RichTextEditorImageUploadContext {
  signal: AbortSignal;
  onProgress: (progress: number) => void;
}

export type RichTextEditorImageUpload = (
  file: File,
  context: RichTextEditorImageUploadContext,
) => Promise<RichTextEditorImageValue>;

export interface RichTextEditorCompletionContext {
  snapshot: RichTextEditorSnapshot;
  selection: { from: number; to: number };
  selectedText: string;
  signal: AbortSignal;
}

export type RichTextEditorCompletionProvider = (
  context: RichTextEditorCompletionContext,
) => Promise<string>;

export interface RichTextEditorExtensionError {
  kind: 'image-upload' | 'completion';
  message: string;
  cause?: unknown;
}

export interface RichTextEditorProps {
  format?: RichTextEditorFormat;
  value?: RichTextEditorValue;
  defaultValue?: RichTextEditorValue;
  onValueChange?: (value: RichTextEditorValue, snapshot: RichTextEditorSnapshot) => void;
  onContentError?: (error: RichTextEditorContentError) => void;
  label?: string;
  description?: ReactNode;
  placeholder?: string;
  error?: ReactNode;
  readOnly?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  toolbar?: boolean;
  toolbarItems?: readonly RichTextEditorToolbarItem[];
  emojiItems?: readonly RichTextEditorEmojiName[];
  suggestions?: boolean;
  mentionItems?: readonly RichTextEditorMentionItem[];
  loadMentionItems?: RichTextEditorMentionLoader;
  slashCommands?: readonly RichTextEditorSlashCommandName[];
  onSuggestionError?: (error: RichTextEditorSuggestionError) => void;
  blockControls?: boolean;
  blockActions?: readonly RichTextEditorBlockAction[];
  uploadImage?: RichTextEditorImageUpload;
  imageAccept?: string;
  imageMaxSize?: number;
  requestCompletion?: RichTextEditorCompletionProvider;
  onExtensionError?: (error: RichTextEditorExtensionError) => void;
  linkPlaceholder?: string;
  editorClassName?: string;
  className?: string;
}

const emptyDocument: JSONContent = { type: 'doc', content: [{ type: 'paragraph' }] };
export const richTextEditorEmojiOptions: readonly RichTextEditorEmojiOption[] = [
  { name: 'sparkles', emoji: '✨', label: '闪光' },
  { name: 'thumbsup', emoji: '👍', label: '赞' },
  { name: 'eyes', emoji: '👀', label: '关注' },
  { name: 'rocket', emoji: '🚀', label: '启动' },
  { name: 'check', emoji: '✅', label: '完成' },
  { name: 'warning', emoji: '⚠️', label: '警告' },
  { name: 'bulb', emoji: '💡', label: '想法' },
  { name: 'memo', emoji: '📝', label: '记录' },
] as const;
const editorEmojiItems: EmojiItem[] = richTextEditorEmojiOptions.map((item) => ({
  name: item.name,
  emoji: item.emoji,
  shortcodes: [item.name],
  tags: [item.label],
}));
const editorExtensions = [
  StarterKit.configure({ link: { openOnClick: false } }),
  TaskList,
  TaskItem.configure({
    nested: true,
    HTMLAttributes: { 'data-type': 'taskItem' },
    a11y: {
      checkboxLabel: (node, checked) =>
        `${checked ? '取消完成' : '标记完成'}任务：${node.textContent || '空任务'}`,
    },
  }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Emoji.configure({ emojis: editorEmojiItems }),
  TiptapImage.configure({ allowBase64: false }),
  Markdown,
];
export const richTextEditorDefaultEmojiItems: readonly RichTextEditorEmojiName[] =
  richTextEditorEmojiOptions.map((item) => item.name);
export const richTextEditorDefaultToolbarItems: readonly RichTextEditorToolbarItem[] = [
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'clear-format',
  'paragraph',
  'heading-1',
  'heading-2',
  'bullet-list',
  'ordered-list',
  'task-list',
  'blockquote',
  'block-actions',
  'align-left',
  'align-center',
  'align-right',
  'align-justify',
  'emoji',
  'image',
  'ai-complete',
  'link',
  'unlink',
  'undo',
  'redo',
];

type ToolbarDefinition = {
  label: string;
  shortcut?: string;
  icon: LucideIcon;
  group: 'mark' | 'block' | 'align' | 'insert' | 'link' | 'history';
  active?: keyof RichTextToolbarState;
};

type RichTextToolbarState = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  code: boolean;
  paragraph: boolean;
  heading1: boolean;
  heading2: boolean;
  bulletList: boolean;
  orderedList: boolean;
  taskList: boolean;
  blockquote: boolean;
  alignLeft: boolean;
  alignCenter: boolean;
  alignRight: boolean;
  alignJustify: boolean;
  link: boolean;
  linkHref: string;
  selectionEmpty: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

const emptyToolbarState: RichTextToolbarState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  paragraph: false,
  heading1: false,
  heading2: false,
  bulletList: false,
  orderedList: false,
  taskList: false,
  blockquote: false,
  alignLeft: false,
  alignCenter: false,
  alignRight: false,
  alignJustify: false,
  link: false,
  linkHref: '',
  selectionEmpty: true,
  canUndo: false,
  canRedo: false,
};

const toolbarDefinitions: Record<RichTextEditorToolbarItem, ToolbarDefinition> = {
  bold: { label: '粗体', shortcut: 'Ctrl+B', icon: Bold, group: 'mark', active: 'bold' },
  italic: { label: '斜体', shortcut: 'Ctrl+I', icon: Italic, group: 'mark', active: 'italic' },
  underline: {
    label: '下划线',
    shortcut: 'Ctrl+U',
    icon: Underline,
    group: 'mark',
    active: 'underline',
  },
  strike: {
    label: '删除线',
    shortcut: 'Ctrl+Shift+S',
    icon: Strikethrough,
    group: 'mark',
    active: 'strike',
  },
  code: { label: '行内代码', shortcut: 'Ctrl+E', icon: Braces, group: 'mark', active: 'code' },
  'clear-format': { label: '清除格式', icon: RemoveFormatting, group: 'mark' },
  paragraph: {
    label: '正文',
    shortcut: 'Ctrl+Alt+0',
    icon: Pilcrow,
    group: 'block',
    active: 'paragraph',
  },
  'heading-1': {
    label: '一级标题',
    shortcut: 'Ctrl+Alt+1',
    icon: Heading1,
    group: 'block',
    active: 'heading1',
  },
  'heading-2': {
    label: '二级标题',
    shortcut: 'Ctrl+Alt+2',
    icon: Heading2,
    group: 'block',
    active: 'heading2',
  },
  'bullet-list': {
    label: '无序列表',
    shortcut: 'Ctrl+Shift+8',
    icon: List,
    group: 'block',
    active: 'bulletList',
  },
  'ordered-list': {
    label: '有序列表',
    shortcut: 'Ctrl+Shift+7',
    icon: ListOrdered,
    group: 'block',
    active: 'orderedList',
  },
  'task-list': {
    label: '任务列表',
    shortcut: 'Ctrl+Shift+9',
    icon: ListChecks,
    group: 'block',
    active: 'taskList',
  },
  blockquote: {
    label: '引用',
    shortcut: 'Ctrl+Shift+B',
    icon: Quote,
    group: 'block',
    active: 'blockquote',
  },
  'block-actions': {
    label: '当前块操作',
    shortcut: 'Alt+Shift+ArrowUp Alt+Shift+ArrowDown',
    icon: GripVertical,
    group: 'block',
  },
  'align-left': {
    label: '左对齐',
    shortcut: 'Ctrl+Shift+L',
    icon: AlignLeft,
    group: 'align',
    active: 'alignLeft',
  },
  'align-center': {
    label: '居中对齐',
    shortcut: 'Ctrl+Shift+E',
    icon: AlignCenter,
    group: 'align',
    active: 'alignCenter',
  },
  'align-right': {
    label: '右对齐',
    shortcut: 'Ctrl+Shift+R',
    icon: AlignRight,
    group: 'align',
    active: 'alignRight',
  },
  'align-justify': {
    label: '两端对齐',
    shortcut: 'Ctrl+Shift+J',
    icon: AlignJustify,
    group: 'align',
    active: 'alignJustify',
  },
  emoji: { label: '插入 Emoji', icon: Smile, group: 'insert' },
  image: { label: '插入图片', icon: ImagePlus, group: 'insert' },
  'ai-complete': { label: '生成补全', icon: Sparkles, group: 'insert' },
  link: { label: '编辑链接', shortcut: 'Ctrl+K', icon: Link2, group: 'link', active: 'link' },
  unlink: { label: '移除链接', icon: Unlink2, group: 'link' },
  undo: { label: '撤销', shortcut: 'Ctrl+Z', icon: Undo2, group: 'history' },
  redo: { label: '重做', shortcut: 'Ctrl+Shift+Z', icon: Redo2, group: 'history' },
};

function toolbarState(current: Editor | null): RichTextToolbarState {
  if (!current) return emptyToolbarState;
  const paragraph = current.isActive('paragraph');
  const heading = current.isActive('heading');
  const textAlign = paragraph
    ? current.getAttributes('paragraph').textAlign
    : heading
      ? current.getAttributes('heading').textAlign
      : undefined;
  return {
    bold: current.isActive('bold'),
    italic: current.isActive('italic'),
    underline: current.isActive('underline'),
    strike: current.isActive('strike'),
    code: current.isActive('code'),
    paragraph,
    heading1: current.isActive('heading', { level: 1 }),
    heading2: current.isActive('heading', { level: 2 }),
    bulletList: current.isActive('bulletList'),
    orderedList: current.isActive('orderedList'),
    taskList: current.isActive('taskList'),
    blockquote: current.isActive('blockquote'),
    alignLeft: (paragraph || heading) && (!textAlign || textAlign === 'left'),
    alignCenter: textAlign === 'center',
    alignRight: textAlign === 'right',
    alignJustify: textAlign === 'justify',
    link: current.isActive('link'),
    linkHref: String(current.getAttributes('link').href ?? ''),
    selectionEmpty: current.state.selection.empty,
    canUndo: current.can().undo(),
    canRedo: current.can().redo(),
  };
}

function emptyValue(format: RichTextEditorFormat): RichTextEditorValue {
  return format === 'json' ? emptyDocument : '';
}

function validValue(format: RichTextEditorFormat, value: RichTextEditorValue) {
  if (format === 'json')
    return Boolean(
      value && typeof value === 'object' && !Array.isArray(value) && value.type === 'doc',
    );
  return typeof value === 'string';
}

function snapshot(editor: Editor): RichTextEditorSnapshot {
  return {
    json: editor.getJSON(),
    html: editor.getHTML(),
    markdown: editor.getMarkdown(),
    text: editor.getText({ blockSeparator: '\n' }),
    isEmpty: editor.isEmpty,
  };
}

function outputFor(
  format: RichTextEditorFormat,
  state: RichTextEditorSnapshot,
): RichTextEditorValue {
  if (format === 'json') return state.json;
  if (format === 'html') return state.html;
  return state.markdown;
}

function sameValue(
  format: RichTextEditorFormat,
  left: RichTextEditorValue,
  right: RichTextEditorValue,
) {
  if (format === 'json') {
    try {
      return JSON.stringify(left) === JSON.stringify(right);
    } catch {
      return left === right;
    }
  }
  return left === right;
}

type ImageUploadState =
  | { status: 'idle' }
  | { status: 'uploading'; file: File; progress: number }
  | { status: 'error' | 'canceled'; file: File; message: string };
type CompletionState =
  | { status: 'loading' }
  | { status: 'ready'; text: string }
  | { status: 'error'; message: string };

function acceptsFile(file: File, accept: string) {
  const rules = accept
    .split(',')
    .map((rule) => rule.trim().toLocaleLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const mime = file.type.toLocaleLowerCase();
  const name = file.name.toLocaleLowerCase();
  return rules.some((rule) =>
    rule.startsWith('.')
      ? name.endsWith(rule)
      : rule.endsWith('/*')
        ? mime.startsWith(rule.slice(0, -1))
        : mime === rule,
  );
}

function imageSourceError(value: string) {
  const source = value.trim();
  if (!source) return '请输入图片地址';
  try {
    const protocol = new URL(source, 'https://ring.invalid').protocol;
    return ['http:', 'https:', 'blob:'].includes(protocol)
      ? undefined
      : '仅支持 HTTP、HTTPS、Blob 或相对地址';
  } catch {
    return '图片地址无效';
  }
}

function clampProgress(value: number) {
  return Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
}

function runToolbarCommand(editor: Editor, item: RichTextEditorToolbarItem) {
  const chain = editor.chain().focus();
  switch (item) {
    case 'bold':
      return chain.toggleBold().run();
    case 'italic':
      return chain.toggleItalic().run();
    case 'underline':
      return chain.toggleUnderline().run();
    case 'strike':
      return chain.toggleStrike().run();
    case 'code':
      return chain.toggleCode().run();
    case 'clear-format':
      return chain.unsetAllMarks().clearNodes().run();
    case 'paragraph':
      return chain.setParagraph().run();
    case 'heading-1':
      return chain.toggleHeading({ level: 1 }).run();
    case 'heading-2':
      return chain.toggleHeading({ level: 2 }).run();
    case 'bullet-list':
      return chain.toggleBulletList().run();
    case 'ordered-list':
      return chain.toggleOrderedList().run();
    case 'task-list':
      return chain.toggleTaskList().run();
    case 'blockquote':
      return chain.toggleBlockquote().run();
    case 'align-left':
      return chain.setTextAlign('left').run();
    case 'align-center':
      return chain.setTextAlign('center').run();
    case 'align-right':
      return chain.setTextAlign('right').run();
    case 'align-justify':
      return chain.setTextAlign('justify').run();
    case 'unlink':
      return chain.extendMarkRange('link').unsetLink().run();
    case 'undo':
      return editor.commands.undo();
    case 'redo':
      return editor.commands.redo();
    case 'block-actions':
    case 'emoji':
    case 'image':
    case 'ai-complete':
    case 'link':
      return false;
  }
}

function RichTextEditorToolbar({
  editor,
  items,
  disabled,
  linkOpen,
  linkHref,
  linkError,
  linkPlaceholder,
  emojiOpen,
  emojiItems,
  onLinkOpenChange,
  onLinkHrefChange,
  onOpenLink,
  onApplyLink,
  onEmojiOpenChange,
  onOpenEmoji,
  onInsertEmoji,
  blockControls,
  blockActions,
  blockOpen,
  onBlockOpenChange,
  onBlockAction,
  imageOpen,
  imageSrc,
  imageAlt,
  imageError,
  imageUpload,
  imageAccept,
  canUploadImage,
  onImageOpenChange,
  onImageSrcChange,
  onImageAltChange,
  onInsertImage,
  onChooseImage,
  onCancelImageUpload,
  onRetryImageUpload,
  completionAvailable,
  completionLoading,
  onRequestCompletion,
}: {
  editor: Editor | null;
  items: readonly RichTextEditorToolbarItem[];
  disabled: boolean;
  linkOpen: boolean;
  linkHref: string;
  linkError?: string;
  linkPlaceholder: string;
  emojiOpen: boolean;
  emojiItems: readonly RichTextEditorEmojiName[];
  onLinkOpenChange: (open: boolean) => void;
  onLinkHrefChange: (href: string) => void;
  onOpenLink: () => void;
  onApplyLink: () => void;
  onEmojiOpenChange: (open: boolean) => void;
  onOpenEmoji: () => void;
  onInsertEmoji: (name: RichTextEditorEmojiName) => void;
  blockControls: boolean;
  blockActions: readonly RichTextEditorBlockAction[];
  blockOpen: boolean;
  onBlockOpenChange: (open: boolean) => void;
  onBlockAction: (target: RichTextEditorBlockTarget, action: RichTextEditorBlockAction) => void;
  imageOpen: boolean;
  imageSrc: string;
  imageAlt: string;
  imageError?: string;
  imageUpload: ImageUploadState;
  imageAccept: string;
  canUploadImage: boolean;
  onImageOpenChange: (open: boolean) => void;
  onImageSrcChange: (value: string) => void;
  onImageAltChange: (value: string) => void;
  onInsertImage: () => void;
  onChooseImage: (file: File) => void;
  onCancelImageUpload: () => void;
  onRetryImageUpload: () => void;
  completionAvailable: boolean;
  completionLoading: boolean;
  onRequestCompletion: () => void;
}) {
  const linkErrorId = useId();
  const imageErrorId = useId();
  const imageInputId = useId();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [rovingIndex, setRovingIndex] = useState(0);
  const state =
    useEditorState({
      editor,
      selector: ({ editor: current }) => toolbarState(current),
    }) ?? emptyToolbarState;
  const blockTarget = useEditorState({
    editor,
    selector: ({ editor: current }) => (current ? getRichTextEditorBlockTarget(current) : null),
  });

  function itemDisabled(item: RichTextEditorToolbarItem) {
    if (!editor || disabled) return true;
    if (item === 'undo') return !state.canUndo;
    if (item === 'redo') return !state.canRedo;
    if (item === 'link') return state.selectionEmpty && !state.link;
    if (item === 'unlink') return !state.link;
    if (item === 'block-actions') return !blockControls || !blockTarget;
    if (item === 'ai-complete') return !completionAvailable || completionLoading;
    return false;
  }

  const tabStopIndex =
    items[rovingIndex] && !itemDisabled(items[rovingIndex])
      ? rovingIndex
      : items.findIndex((item) => !itemDisabled(item));

  return (
    <div
      data-slot="rich-text-editor-toolbar"
      role="toolbar"
      aria-label="文本格式"
      aria-orientation="horizontal"
      className="flex min-w-0 items-center gap-[var(--rui-space-1)] overflow-x-auto border-b border-border bg-muted/30 p-[var(--rui-space-1)]"
      onKeyDown={(event) => {
        if (
          !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key) ||
          !(event.target instanceof HTMLButtonElement)
        )
          return;
        const buttons = Array.from(
          event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'),
        );
        const current = buttons.indexOf(event.target);
        if (current < 0 || !buttons.length) return;
        event.preventDefault();
        const next =
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? buttons.length - 1
              : (current + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length;
        buttons[next]?.focus();
        buttons[next]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }}
    >
      {items.map((item, index) => {
        const definition = toolbarDefinitions[item];
        const previous = items[index - 1];
        const separated = previous && toolbarDefinitions[previous].group !== definition.group;
        const active = definition.active ? Boolean(state[definition.active]) : false;
        const Icon = definition.icon;
        const button = (
          <Button
            type="button"
            size="icon-xs"
            variant={active ? 'secondary' : 'ghost'}
            aria-label={definition.label}
            aria-pressed={definition.active ? active : undefined}
            aria-keyshortcuts={definition.shortcut?.replace('Ctrl', 'Control')}
            title={
              definition.shortcut
                ? `${definition.label}（${definition.shortcut}）`
                : definition.label
            }
            disabled={itemDisabled(item)}
            tabIndex={itemDisabled(item) ? -1 : index === tabStopIndex ? 0 : -1}
            onFocus={() => setRovingIndex(index)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => {
              if (item === 'link') onOpenLink();
              else if (item === 'emoji') onOpenEmoji();
              else if (item === 'ai-complete') onRequestCompletion();
              else if (editor) runToolbarCommand(editor, item);
            }}
          >
            <Icon aria-hidden="true" />
          </Button>
        );

        return (
          <Fragment key={`${item}-${index}`}>
            {separated && (
              <Separator orientation="vertical" className="h-[var(--rui-space-4)] shrink-0" />
            )}
            {item === 'block-actions' && editor && blockTarget ? (
              <RichTextEditorBlockMenu
                open={blockOpen}
                onOpenChange={onBlockOpenChange}
                trigger={button}
                editor={editor}
                target={blockTarget}
                actions={blockActions}
                onAction={(action) => onBlockAction(blockTarget, action)}
              />
            ) : item === 'link' ? (
              <Popover open={linkOpen} onOpenChange={onLinkOpenChange}>
                <PopoverTrigger render={button} />
                <PopoverContent
                  align="start"
                  className="w-[var(--rui-container-2xs)] max-w-[calc(100vw-var(--rui-space-8))] gap-[var(--rui-space-2)] p-[var(--rui-content-padding)]"
                >
                  <PopoverTitle>编辑链接</PopoverTitle>
                  <form
                    className="grid gap-[var(--rui-space-2)]"
                    onSubmit={(event) => {
                      event.preventDefault();
                      onApplyLink();
                    }}
                  >
                    <label className="grid gap-[var(--rui-space-1)] text-xs text-muted-foreground">
                      链接地址
                      <Input
                        name="href"
                        value={linkHref}
                        placeholder={linkPlaceholder}
                        aria-invalid={linkError ? true : undefined}
                        aria-describedby={linkError ? linkErrorId : undefined}
                        onChange={(event) => onLinkHrefChange(event.target.value)}
                      />
                    </label>
                    {linkError && (
                      <p id={linkErrorId} role="alert" className="text-xs text-destructive">
                        {linkError}
                      </p>
                    )}
                    <div className="flex items-center justify-end gap-[var(--rui-space-1)]">
                      <Button
                        type="button"
                        size="xs"
                        variant="ghost"
                        onClick={() => onLinkOpenChange(false)}
                      >
                        取消
                      </Button>
                      <Button type="submit" size="xs">
                        应用链接
                      </Button>
                    </div>
                  </form>
                </PopoverContent>
              </Popover>
            ) : item === 'emoji' ? (
              <Popover open={emojiOpen} onOpenChange={onEmojiOpenChange}>
                <PopoverTrigger render={button} />
                <PopoverContent
                  align="start"
                  className="w-[var(--rui-container-3xs)] max-w-[calc(100vw-var(--rui-space-8))] gap-[var(--rui-space-2)] p-[var(--rui-content-padding)]"
                >
                  <PopoverTitle>插入 Emoji</PopoverTitle>
                  {emojiItems.length ? (
                    <div
                      role="listbox"
                      aria-label="Emoji"
                      className="grid grid-cols-4 gap-[var(--rui-space-1)]"
                    >
                      {emojiItems.map((name) => {
                        const option = richTextEditorEmojiOptions.find(
                          (item) => item.name === name,
                        );
                        return option ? (
                          <Button
                            key={name}
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            role="option"
                            aria-label={`${option.label} ${option.emoji}`}
                            title={`:${name}:`}
                            onClick={() => onInsertEmoji(name)}
                          >
                            <span aria-hidden="true" className="text-base leading-none">
                              {option.emoji}
                            </span>
                          </Button>
                        ) : null;
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">没有可插入的 Emoji</p>
                  )}
                </PopoverContent>
              </Popover>
            ) : item === 'image' ? (
              <Popover open={imageOpen} onOpenChange={onImageOpenChange}>
                <PopoverTrigger render={button} />
                <PopoverContent
                  align="start"
                  className="w-[var(--rui-container-xs)] max-w-[calc(100vw-var(--rui-space-8))] gap-[var(--rui-space-2)] p-[var(--rui-content-padding)]"
                >
                  <PopoverTitle>插入图片</PopoverTitle>
                  <form
                    className="grid gap-[var(--rui-space-2)]"
                    onSubmit={(event) => {
                      event.preventDefault();
                      onInsertImage();
                    }}
                  >
                    <label className="grid gap-[var(--rui-space-1)] text-xs text-muted-foreground">
                      图片地址
                      <Input
                        name="src"
                        value={imageSrc}
                        placeholder="/images/example.png"
                        aria-invalid={imageError ? true : undefined}
                        aria-describedby={imageError ? imageErrorId : undefined}
                        onChange={(event) => onImageSrcChange(event.target.value)}
                      />
                    </label>
                    <label className="grid gap-[var(--rui-space-1)] text-xs text-muted-foreground">
                      替代文字
                      <Input
                        name="alt"
                        value={imageAlt}
                        placeholder="描述图片内容"
                        onChange={(event) => onImageAltChange(event.target.value)}
                      />
                    </label>
                    {imageError && (
                      <p id={imageErrorId} role="alert" className="text-xs text-destructive">
                        {imageError}
                      </p>
                    )}
                    {imageUpload.status !== 'idle' && (
                      <div
                        data-slot="rich-text-editor-image-upload"
                        data-status={imageUpload.status}
                        className="grid gap-[var(--rui-space-1)] rounded-md border border-border bg-muted/30 p-[var(--rui-space-2)] text-xs"
                      >
                        <div className="flex min-w-0 items-center justify-between gap-[var(--rui-space-2)]">
                          <span className="truncate">{imageUpload.file.name}</span>
                          <span
                            className={
                              imageUpload.status === 'error'
                                ? 'text-destructive'
                                : 'text-muted-foreground'
                            }
                          >
                            {imageUpload.status === 'uploading'
                              ? `${Math.round(imageUpload.progress)}%`
                              : imageUpload.message}
                          </span>
                        </div>
                        {imageUpload.status === 'uploading' && (
                          <Progress
                            value={imageUpload.progress}
                            aria-label={`${imageUpload.file.name}上传进度`}
                          />
                        )}
                        <div className="flex items-center justify-end">
                          {imageUpload.status === 'uploading' ? (
                            <Button
                              type="button"
                              size="xs"
                              variant="ghost"
                              onClick={onCancelImageUpload}
                            >
                              <X aria-hidden="true" />
                              取消上传
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="xs"
                              variant="ghost"
                              onClick={onRetryImageUpload}
                            >
                              <RotateCcw aria-hidden="true" />
                              重试
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                    <FileInput
                      id={imageInputId}
                      ref={imageInputRef}
                      accept={imageAccept}
                      aria-label="上传图片文件"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) onChooseImage(file);
                        event.target.value = '';
                      }}
                    />
                    <div className="flex items-center justify-between gap-[var(--rui-space-1)]">
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        disabled={!canUploadImage || imageUpload.status === 'uploading'}
                        onClick={() => imageInputRef.current?.click()}
                      >
                        <ImagePlus aria-hidden="true" />
                        选择图片
                      </Button>
                      <div className="flex gap-[var(--rui-space-1)]">
                        <Button
                          type="button"
                          size="xs"
                          variant="ghost"
                          onClick={() => onImageOpenChange(false)}
                        >
                          取消
                        </Button>
                        <Button type="submit" size="xs">
                          插入地址
                        </Button>
                      </div>
                    </div>
                  </form>
                </PopoverContent>
              </Popover>
            ) : (
              button
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

/** A schema-backed Tiptap document surface with explicit JSON, HTML and Markdown I/O. */
export function RichTextEditor({
  format = 'json',
  value,
  defaultValue,
  onValueChange,
  onContentError,
  label = '富文本内容',
  description,
  placeholder = '开始输入…',
  error,
  readOnly = false,
  disabled = false,
  autoFocus = false,
  toolbar = true,
  toolbarItems = richTextEditorDefaultToolbarItems,
  emojiItems = richTextEditorDefaultEmojiItems,
  suggestions = true,
  mentionItems = [],
  loadMentionItems,
  slashCommands = richTextEditorDefaultSlashCommands,
  onSuggestionError,
  blockControls = true,
  blockActions = richTextEditorDefaultBlockActions,
  uploadImage,
  imageAccept = 'image/*',
  imageMaxSize = 10 * 1024 * 1024,
  requestCompletion,
  onExtensionError,
  linkPlaceholder = 'https://example.com',
  editorClassName,
  className,
}: RichTextEditorProps) {
  const descriptionId = useId();
  const errorId = useId();
  const suggestionId = useId().replaceAll(':', '');
  const initialized = useRef(false);
  const controlled = value !== undefined;
  const initialValue = useRef(defaultValue ?? value ?? emptyValue(format));
  const currentInput = useRef<RichTextEditorValue>(controlled ? value! : initialValue.current);
  const pendingHostEchoes = useRef<
    Array<{ format: RichTextEditorFormat; value: RichTextEditorValue }>
  >([]);
  const editorRef = useRef<Editor | null>(null);
  const linkShortcutRef = useRef<() => void>(() => undefined);
  const interactionRef = useRef({
    toolbar,
    disabled,
    readOnly,
    linkAvailable: toolbarItems.includes('link'),
    emojiAvailable: toolbarItems.includes('emoji'),
    blockControls,
  });
  const savedLinkSelection = useRef<{ from: number; to: number } | undefined>(undefined);
  const savedEmojiSelection = useRef<{ from: number; to: number } | undefined>(undefined);
  const savedImageSelection = useRef<{ from: number; to: number } | undefined>(undefined);
  const imageUploadController = useRef<AbortController | null>(null);
  const imageUploadId = useRef(0);
  const completionController = useRef<AbortController | null>(null);
  const completionId = useRef(0);
  const completionRequest = useRef<{
    selection: { from: number; to: number };
    documentKey: string;
  } | null>(null);
  const formatRef = useRef(format);
  const onValueChangeRef = useRef(onValueChange);
  const onContentErrorRef = useRef(onContentError);
  const suggestionEnabledRef = useRef(suggestions && !disabled && !readOnly);
  const mentionItemsRef = useRef(mentionItems);
  const mentionLoaderRef = useRef(loadMentionItems);
  const slashCommandsRef = useRef(slashCommands);
  const onSuggestionErrorRef = useRef(onSuggestionError);
  const uploadImageRef = useRef(uploadImage);
  const requestCompletionRef = useRef(requestCompletion);
  const onExtensionErrorRef = useRef(onExtensionError);
  const suggestionExtensionsRef = useRef<ReturnType<
    typeof createRichTextEditorSuggestionExtensions
  > | null>(null);
  if (!suggestionExtensionsRef.current) {
    suggestionExtensionsRef.current = createRichTextEditorSuggestionExtensions({
      idPrefix: `rich-text-editor-${suggestionId}`,
      isEnabled: () => suggestionEnabledRef.current,
      getMentions: (query, signal) => {
        const loader = mentionLoaderRef.current;
        if (loader) return loader(query, { signal });
        const normalized = query.trim().toLocaleLowerCase();
        return mentionItemsRef.current.filter(
          (item) =>
            !normalized ||
            [item.id, item.label, item.description ?? '', ...(item.keywords ?? [])].some((value) =>
              value.toLocaleLowerCase().includes(normalized),
            ),
        );
      },
      getSlashCommands: () => slashCommandsRef.current,
      onError: (suggestionError) => onSuggestionErrorRef.current?.(suggestionError),
    });
  }
  const [isEmpty, setIsEmpty] = useState(true);
  const [parseError, setParseError] = useState<string>();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkHref, setLinkHref] = useState('');
  const [linkError, setLinkError] = useState<string>();
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [handleBlockOpen, setHandleBlockOpen] = useState(false);
  const [hoveredBlock, setHoveredBlock] = useState<RichTextEditorBlockTarget | null>(null);
  const [imageOpen, setImageOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [imageError, setImageError] = useState<string>();
  const [imageUpload, setImageUpload] = useState<ImageUploadState>({ status: 'idle' });
  const [completion, setCompletion] = useState<CompletionState | null>(null);
  const visibleEmojiItems = emojiItems.filter((name, index) => emojiItems.indexOf(name) === index);
  const visibleBlockActions = blockActions.filter(
    (action, index) => blockActions.indexOf(action) === index,
  );
  const visibleToolbarItems = toolbarItems.filter(
    (item) =>
      (blockControls || item !== 'block-actions') && (requestCompletion || item !== 'ai-complete'),
  );
  const visibleError = error ?? parseError;
  const describedBy =
    [description && descriptionId, visibleError && errorId].filter(Boolean).join(' ') || undefined;

  formatRef.current = format;
  currentInput.current = controlled ? value! : initialValue.current;
  onValueChangeRef.current = onValueChange;
  onContentErrorRef.current = onContentError;
  suggestionEnabledRef.current = suggestions && !disabled && !readOnly;
  mentionItemsRef.current = mentionItems;
  mentionLoaderRef.current = loadMentionItems;
  slashCommandsRef.current = slashCommands;
  onSuggestionErrorRef.current = onSuggestionError;
  uploadImageRef.current = uploadImage;
  requestCompletionRef.current = requestCompletion;
  onExtensionErrorRef.current = onExtensionError;
  interactionRef.current = {
    toolbar,
    disabled,
    readOnly,
    linkAvailable: toolbarItems.includes('link'),
    emojiAvailable: toolbarItems.includes('emoji'),
    blockControls,
  };

  function openLinkEditor() {
    const current = editorRef.current;
    if (
      !current ||
      interactionRef.current.disabled ||
      interactionRef.current.readOnly ||
      !interactionRef.current.toolbar ||
      !interactionRef.current.linkAvailable
    )
      return;
    const { from, to } = current.state.selection;
    if (from === to && !current.isActive('link')) return;
    savedLinkSelection.current = { from, to };
    setLinkHref(String(current.getAttributes('link').href ?? ''));
    setLinkError(undefined);
    setLinkOpen(true);
  }

  function closeLinkEditor(open: boolean) {
    setLinkOpen(open);
    if (!open) {
      setLinkError(undefined);
      requestAnimationFrame(() => editorRef.current?.commands.focus());
    }
  }

  function applyLink() {
    const current = editorRef.current;
    const selected = savedLinkSelection.current;
    const href = linkHref.trim();
    if (!current || !selected) return;
    if (!href) {
      setLinkError('请输入链接地址');
      return;
    }
    const maximum = current.state.doc.content.size;
    const from = Math.min(selected.from, maximum);
    const to = Math.min(selected.to, maximum);
    const applied = current
      .chain()
      .focus()
      .setTextSelection({ from, to })
      .extendMarkRange('link')
      .setLink({ href })
      .run();
    if (!applied) {
      setLinkError('链接地址无效或当前选区不支持链接');
      return;
    }
    savedLinkSelection.current = {
      from: current.state.selection.from,
      to: current.state.selection.to,
    };
    setLinkError(undefined);
    setLinkOpen(false);
    requestAnimationFrame(() => current.commands.focus());
  }

  function openEmojiPicker() {
    const current = editorRef.current;
    if (
      !current ||
      interactionRef.current.disabled ||
      interactionRef.current.readOnly ||
      !interactionRef.current.toolbar ||
      !interactionRef.current.emojiAvailable
    )
      return;
    savedEmojiSelection.current = {
      from: current.state.selection.from,
      to: current.state.selection.to,
    };
    setEmojiOpen(true);
  }

  function closeEmojiPicker(open: boolean) {
    setEmojiOpen(open);
    if (!open) requestAnimationFrame(() => editorRef.current?.commands.focus());
  }

  function insertEmoji(name: RichTextEditorEmojiName) {
    const current = editorRef.current;
    const selected = savedEmojiSelection.current;
    if (!current || !selected) return;
    const maximum = current.state.doc.content.size;
    const from = Math.min(selected.from, maximum);
    const to = Math.min(selected.to, maximum);
    current.chain().focus().setTextSelection({ from, to }).setEmoji(name).run();
    setEmojiOpen(false);
    requestAnimationFrame(() => current.commands.focus());
  }

  function reportExtensionError(
    kind: RichTextEditorExtensionError['kind'],
    cause: unknown,
    fallback: string,
  ) {
    const message = cause instanceof Error ? cause.message : String(cause || fallback);
    onExtensionErrorRef.current?.({ kind, message, cause });
    return message;
  }

  function changeImageOpen(open: boolean) {
    const current = editorRef.current;
    if (open && current) {
      savedImageSelection.current = {
        from: current.state.selection.from,
        to: current.state.selection.to,
      };
      setImageError(undefined);
    }
    if (!open && imageUploadController.current) {
      imageUploadController.current.abort();
      imageUploadController.current = null;
      imageUploadId.current += 1;
      setImageUpload((previous) =>
        previous.status === 'uploading'
          ? { status: 'canceled', file: previous.file, message: '已取消' }
          : previous,
      );
    }
    setImageOpen(open);
    if (!open) requestAnimationFrame(() => editorRef.current?.commands.focus());
  }

  function insertImageValue(image: RichTextEditorImageValue) {
    const current = editorRef.current;
    const selected = savedImageSelection.current;
    const sourceError = imageSourceError(image.src);
    if (!current || !selected) return false;
    if (sourceError) {
      setImageError(sourceError);
      return false;
    }
    const maximum = current.state.doc.content.size;
    const from = Math.min(selected.from, maximum);
    const to = Math.min(selected.to, maximum);
    const inserted = current
      .chain()
      .focus()
      .setTextSelection({ from, to })
      .setImage({
        src: image.src.trim(),
        alt: image.alt?.trim() || undefined,
        title: image.title?.trim() || undefined,
      })
      .run();
    if (!inserted) {
      setImageError('当前选区无法插入图片');
      return false;
    }
    setImageError(undefined);
    setImageUpload({ status: 'idle' });
    setImageOpen(false);
    requestAnimationFrame(() => current.commands.focus());
    return true;
  }

  function insertImageFromAddress() {
    insertImageValue({ src: imageSrc, alt: imageAlt });
  }

  async function startImageUpload(file: File) {
    const uploader = uploadImageRef.current;
    if (!uploader || disabled || readOnly) return;
    imageUploadController.current?.abort();
    const controller = new AbortController();
    const requestId = ++imageUploadId.current;
    imageUploadController.current = controller;
    setImageError(undefined);
    setImageUpload({ status: 'uploading', file, progress: 0 });
    try {
      const result = await uploader(file, {
        signal: controller.signal,
        onProgress: (progress) => {
          if (controller.signal.aborted || imageUploadId.current !== requestId) return;
          setImageUpload({ status: 'uploading', file, progress: clampProgress(progress) });
        },
      });
      if (controller.signal.aborted || imageUploadId.current !== requestId) return;
      if (!insertImageValue({ ...result, alt: result.alt ?? imageAlt }))
        throw new Error('上传结果未能插入文档');
    } catch (cause) {
      if (controller.signal.aborted || imageUploadId.current !== requestId) return;
      const message = reportExtensionError('image-upload', cause, '图片上传失败');
      setImageUpload({ status: 'error', file, message });
    } finally {
      if (imageUploadController.current === controller) imageUploadController.current = null;
    }
  }

  function chooseImage(file: File) {
    if (!acceptsFile(file, imageAccept)) {
      setImageError(`${file.name}：文件类型不支持`);
      return;
    }
    if (file.size > imageMaxSize) {
      setImageError(`${file.name}：超过图片大小上限`);
      return;
    }
    void startImageUpload(file);
  }

  function cancelImageUpload() {
    imageUploadController.current?.abort();
    imageUploadController.current = null;
    imageUploadId.current += 1;
    setImageUpload((previous) =>
      previous.status === 'uploading'
        ? { status: 'canceled', file: previous.file, message: '已取消' }
        : previous,
    );
  }

  function retryImageUpload() {
    if (imageUpload.status === 'error' || imageUpload.status === 'canceled')
      void startImageUpload(imageUpload.file);
  }

  async function requestCompletionNow() {
    const current = editorRef.current;
    const provider = requestCompletionRef.current;
    if (!current || !provider || disabled || readOnly) return;
    completionController.current?.abort();
    const controller = new AbortController();
    const requestId = ++completionId.current;
    completionController.current = controller;
    const selection = { from: current.state.selection.from, to: current.state.selection.to };
    const currentSnapshot = snapshot(current);
    completionRequest.current = { selection, documentKey: JSON.stringify(currentSnapshot.json) };
    setCompletion({ status: 'loading' });
    try {
      const text = await provider({
        snapshot: currentSnapshot,
        selection,
        selectedText: current.state.doc.textBetween(selection.from, selection.to, '\n'),
        signal: controller.signal,
      });
      if (controller.signal.aborted || completionId.current !== requestId) return;
      if (!text) throw new Error('补全结果为空');
      setCompletion({ status: 'ready', text });
    } catch (cause) {
      if (controller.signal.aborted || completionId.current !== requestId) return;
      setCompletion({
        status: 'error',
        message: reportExtensionError('completion', cause, '生成补全失败'),
      });
    } finally {
      if (completionController.current === controller) completionController.current = null;
    }
  }

  function dismissCompletion() {
    completionController.current?.abort();
    completionController.current = null;
    completionId.current += 1;
    completionRequest.current = null;
    setCompletion(null);
    requestAnimationFrame(() => editorRef.current?.commands.focus());
  }

  function acceptCompletion() {
    const current = editorRef.current;
    const requested = completionRequest.current;
    if (!current || !requested || completion?.status !== 'ready') return;
    if (JSON.stringify(current.getJSON()) !== requested.documentKey) {
      setCompletion({ status: 'error', message: '文档已更改，请重新生成补全' });
      return;
    }
    const maximum = current.state.doc.content.size;
    const from = Math.min(requested.selection.from, maximum);
    const to = Math.min(requested.selection.to, maximum);
    const text = completion.text;
    completionRequest.current = null;
    setCompletion(null);
    current
      .chain()
      .focus()
      .command(({ tr }) => {
        tr.insertText(text, from, to);
        return true;
      })
      .run();
  }

  function changeBlockMenu(source: 'toolbar' | 'handle', open: boolean) {
    const current = editorRef.current;
    if (source === 'toolbar') {
      setBlockOpen(open);
      if (open) setHandleBlockOpen(false);
    } else {
      setHandleBlockOpen(open);
      if (open) setBlockOpen(false);
    }
    if (current)
      current.view.dispatch(
        current.state.tr.setMeta('lockDragHandle', open).setMeta('addToHistory', false),
      );
  }

  function performBlockAction(
    target: RichTextEditorBlockTarget,
    action: RichTextEditorBlockAction,
  ) {
    const current = editorRef.current;
    if (!current || disabled || readOnly || !blockControls) return;
    setBlockOpen(false);
    setHandleBlockOpen(false);
    current.view.dispatch(
      current.state.tr.setMeta('lockDragHandle', false).setMeta('addToHistory', false),
    );
    runRichTextEditorBlockAction(current, target, action);
  }

  linkShortcutRef.current = openLinkEditor;

  function reportContentError(
    nextFormat: RichTextEditorFormat,
    nextValue: RichTextEditorValue,
    cause: unknown,
  ) {
    const message =
      cause instanceof Error ? cause.message : String(cause || '内容无法按所选格式解析');
    setParseError(message);
    onContentErrorRef.current?.({ format: nextFormat, value: nextValue, message, cause });
  }

  function replaceContent(
    editor: Editor,
    nextFormat: RichTextEditorFormat,
    nextValue: RichTextEditorValue,
  ) {
    if (!validValue(nextFormat, nextValue)) {
      reportContentError(
        nextFormat,
        nextValue,
        new Error(
          nextFormat === 'json'
            ? 'JSON 内容必须是 type 为 doc 的文档对象'
            : `${nextFormat.toUpperCase()} 内容必须是字符串`,
        ),
      );
      return false;
    }
    try {
      const parsed =
        nextFormat === 'markdown'
          ? (editor.markdown?.parse(nextValue as string) ?? emptyDocument)
          : nextValue;
      editor
        .chain()
        .setMeta('addToHistory', false)
        .setContent(parsed, {
          contentType: nextFormat === 'markdown' ? 'json' : nextFormat,
          emitUpdate: false,
          // JSON is the canonical schema document and must be exact. HTML is
          // intentionally normalized to the installed schema like browser paste.
          errorOnInvalidContent: nextFormat === 'json',
        })
        .run();
      setParseError(undefined);
      setIsEmpty(editor.isEmpty);
      return true;
    } catch (cause) {
      reportContentError(nextFormat, nextValue, cause);
      return false;
    }
  }

  const editor = useEditor({
    extensions: [...editorExtensions, ...suggestionExtensionsRef.current.extensions],
    content: emptyDocument,
    editable: false,
    immediatelyRender: false,
    enableContentCheck: true,
    editorProps: {
      handleKeyDown: (_view, event) => {
        const interaction = interactionRef.current;
        if (isComposingKey(event) || interaction.disabled || interaction.readOnly) return false;
        if (
          interaction.blockControls &&
          event.altKey &&
          event.shiftKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          (event.key === 'ArrowUp' || event.key === 'ArrowDown')
        ) {
          const current = editorRef.current;
          const target = current ? getRichTextEditorBlockTarget(current) : null;
          if (!current || !target) return false;
          const moved = runRichTextEditorBlockAction(
            current,
            target,
            event.key === 'ArrowUp' ? 'move-up' : 'move-down',
          );
          if (moved) event.preventDefault();
          return moved;
        }
        if (
          interaction.toolbar &&
          interaction.linkAvailable &&
          (event.ctrlKey || event.metaKey) &&
          !event.altKey &&
          event.key.toLowerCase() === 'k'
        ) {
          event.preventDefault();
          linkShortcutRef.current();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: current }) => {
      const state = snapshot(current);
      const currentFormat = formatRef.current;
      const nextValue = outputFor(currentFormat, state);
      setIsEmpty(state.isEmpty);
      setParseError(undefined);
      pendingHostEchoes.current.push({ format: currentFormat, value: nextValue });
      if (pendingHostEchoes.current.length > 32) pendingHostEchoes.current.shift();
      onValueChangeRef.current?.(nextValue, state);
    },
    onContentError: ({ error: contentError }) => {
      const currentFormat = formatRef.current;
      reportContentError(currentFormat, currentInput.current, contentError);
    },
  });
  editorRef.current = editor;

  useLayoutEffect(() => {
    if (!editor || initialized.current) return;
    initialized.current = true;
    replaceContent(editor, format, controlled ? value! : initialValue.current);
    editor.setEditable(!disabled && !readOnly, false);
    if (autoFocus && !disabled && !readOnly)
      requestAnimationFrame(() => editor.commands.focus('start'));
  }, [autoFocus, controlled, disabled, editor, format, readOnly, value]);

  useEffect(() => {
    if (!editor || !initialized.current || !controlled) return;
    const echoed = pendingHostEchoes.current.findIndex(
      (candidate) => candidate.format === format && sameValue(format, candidate.value, value!),
    );
    if (echoed >= 0) {
      pendingHostEchoes.current.splice(0, echoed + 1);
      return;
    }
    pendingHostEchoes.current = [];
    const current = outputFor(format, snapshot(editor));
    if (!sameValue(format, current, value!)) replaceContent(editor, format, value!);
  }, [controlled, editor, format, value]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled && !readOnly, false);
    editor.setOptions({
      editorProps: {
        attributes: {
          role: 'textbox',
          'aria-label': label,
          'aria-multiline': 'true',
          'aria-readonly': String(readOnly || disabled),
          'aria-disabled': String(disabled),
          'aria-autocomplete': suggestions && !readOnly && !disabled ? 'list' : 'none',
          ...(describedBy ? { 'aria-describedby': describedBy } : {}),
          'data-slot': 'rich-text-editor-content',
          class: cn(
            'rui-editor-document',
            blockControls && 'rui-editor-document-with-block-controls',
            editorClassName,
          ),
        },
      },
    });
  }, [blockControls, describedBy, disabled, editor, editorClassName, label, readOnly, suggestions]);

  useEffect(() => {
    if (disabled || readOnly || !toolbar || !toolbarItems.includes('link')) setLinkOpen(false);
    if (disabled || readOnly || !toolbar || !toolbarItems.includes('emoji')) setEmojiOpen(false);
    if ((disabled || readOnly || !toolbar || !toolbarItems.includes('image')) && imageOpen)
      changeImageOpen(false);
    if ((disabled || readOnly || !requestCompletion) && completion) dismissCompletion();
  }, [completion, disabled, imageOpen, readOnly, requestCompletion, toolbar, toolbarItems]);

  useEffect(
    () => () => {
      imageUploadController.current?.abort();
      completionController.current?.abort();
    },
    [],
  );

  useEffect(() => {
    if (!editor || (blockControls && !disabled && !readOnly)) return;
    setBlockOpen(false);
    setHandleBlockOpen(false);
    setHoveredBlock(null);
    editor.view.dispatch(
      editor.state.tr.setMeta('lockDragHandle', false).setMeta('addToHistory', false),
    );
  }, [blockControls, disabled, editor, readOnly]);

  useEffect(() => {
    if (editor && (!suggestions || disabled || readOnly))
      suggestionExtensionsRef.current?.exit(editor);
  }, [disabled, editor, readOnly, suggestions]);

  return (
    <div
      data-slot="rich-text-editor"
      role="region"
      aria-label={`${label}编辑器`}
      data-format={format}
      data-empty={isEmpty ? 'true' : undefined}
      data-readonly={readOnly ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      className={cn(
        'min-w-0 font-sans text-foreground',
        disabled && 'cursor-not-allowed',
        className,
      )}
    >
      <div className="mb-[var(--rui-space-2)] flex min-w-0 items-end justify-between gap-[var(--rui-content-gap)]">
        <div className="min-w-0 space-y-0.5">
          <span className="block truncate text-sm font-medium">{label}</span>
          {description && (
            <div id={descriptionId} className="text-xs text-muted-foreground">
              {description}
            </div>
          )}
        </div>
        <span className="shrink-0 rounded-full border border-[var(--rui-surface-edge)] bg-muted/50 px-[var(--rui-space-2)] py-0.5 font-mono text-[length:var(--rui-text-2xs)] text-muted-foreground">
          {format.toUpperCase()}
        </span>
      </div>
      <div
        data-slot="rich-text-editor-surface"
        className={cn(
          'rui-editor-surface relative min-w-0 overflow-hidden rounded-[var(--rui-radius-surface)]',
          panelSurfaceClassName,
          surfaceTransitionClassName,
          visibleError && 'border-destructive',
          (readOnly || disabled) && 'bg-muted/30',
        )}
      >
        {toolbar && (
          <RichTextEditorToolbar
            editor={editor}
            items={visibleToolbarItems}
            disabled={disabled || readOnly}
            linkOpen={linkOpen}
            linkHref={linkHref}
            linkError={linkError}
            linkPlaceholder={linkPlaceholder}
            emojiOpen={emojiOpen}
            emojiItems={visibleEmojiItems}
            onLinkOpenChange={closeLinkEditor}
            onLinkHrefChange={(value) => {
              setLinkHref(value);
              setLinkError(undefined);
            }}
            onOpenLink={openLinkEditor}
            onApplyLink={applyLink}
            onEmojiOpenChange={closeEmojiPicker}
            onOpenEmoji={openEmojiPicker}
            onInsertEmoji={insertEmoji}
            blockControls={blockControls}
            blockActions={visibleBlockActions}
            blockOpen={blockOpen}
            onBlockOpenChange={(open) => changeBlockMenu('toolbar', open)}
            onBlockAction={performBlockAction}
            imageOpen={imageOpen}
            imageSrc={imageSrc}
            imageAlt={imageAlt}
            imageError={imageError}
            imageUpload={imageUpload}
            imageAccept={imageAccept}
            canUploadImage={Boolean(uploadImage)}
            onImageOpenChange={changeImageOpen}
            onImageSrcChange={(value) => {
              setImageSrc(value);
              setImageError(undefined);
            }}
            onImageAltChange={setImageAlt}
            onInsertImage={insertImageFromAddress}
            onChooseImage={chooseImage}
            onCancelImageUpload={cancelImageUpload}
            onRetryImageUpload={retryImageUpload}
            completionAvailable={Boolean(requestCompletion)}
            completionLoading={completion?.status === 'loading'}
            onRequestCompletion={() => void requestCompletionNow()}
          />
        )}
        <div className="relative min-w-0">
          {isEmpty && placeholder && (
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute top-[var(--rui-content-padding)] text-sm leading-relaxed text-muted-foreground',
                blockControls
                  ? 'left-[calc(var(--rui-content-padding)+var(--rui-control-height-xs))]'
                  : 'left-[var(--rui-content-padding)]',
              )}
            >
              {placeholder}
            </span>
          )}
          <EditorContent editor={editor} />
          {editor && blockControls && !disabled && !readOnly && (
            <DragHandle
              editor={editor}
              className="rich-text-editor-drag-handle"
              onNodeChange={({ pos }) =>
                setHoveredBlock(pos >= 0 ? getRichTextEditorBlockTargetAt(editor, pos) : null)
              }
              onElementDragStart={() => {
                setBlockOpen(false);
                setHandleBlockOpen(false);
              }}
            >
              {hoveredBlock ? (
                <RichTextEditorBlockMenu
                  open={handleBlockOpen}
                  onOpenChange={(open) => changeBlockMenu('handle', open)}
                  editor={editor}
                  target={hoveredBlock}
                  actions={visibleBlockActions}
                  onAction={(action) => performBlockAction(hoveredBlock, action)}
                  trigger={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      data-slot="rich-text-editor-drag-handle"
                      aria-label={`拖动块：${hoveredBlock.text || hoveredBlock.type}；点击打开块操作`}
                      title="拖动重排；点击打开块操作"
                    >
                      <GripVertical aria-hidden="true" />
                    </Button>
                  }
                />
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <GripVertical aria-hidden="true" />
                </Button>
              )}
            </DragHandle>
          )}
        </div>
        {completion && (
          <section
            data-slot="rich-text-editor-completion"
            data-status={completion.status}
            aria-label="补全建议"
            aria-live="polite"
            className="grid gap-[var(--rui-space-2)] border-t border-border bg-muted/30 p-[var(--rui-content-padding)] text-xs"
          >
            {completion.status === 'loading' ? (
              <>
                <div
                  role="status"
                  className="flex items-center gap-[var(--rui-space-2)] text-muted-foreground"
                >
                  <Spinner />
                  正在生成本地宿主补全…
                </div>
                <div className="flex items-center justify-end">
                  <Button type="button" size="xs" variant="ghost" onClick={dismissCompletion}>
                    <X aria-hidden="true" />
                    取消生成
                  </Button>
                </div>
              </>
            ) : completion.status === 'ready' ? (
              <>
                <p className="whitespace-pre-wrap text-foreground">{completion.text}</p>
                <div className="flex items-center justify-end gap-[var(--rui-space-1)]">
                  <Button type="button" size="xs" variant="ghost" onClick={dismissCompletion}>
                    拒绝
                  </Button>
                  <Button type="button" size="xs" onClick={acceptCompletion}>
                    接受补全
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p role="alert" className="text-destructive">
                  {completion.message}
                </p>
                <div className="flex items-center justify-end gap-[var(--rui-space-1)]">
                  <Button type="button" size="xs" variant="ghost" onClick={dismissCompletion}>
                    关闭
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => void requestCompletionNow()}
                  >
                    <RotateCcw aria-hidden="true" />
                    重试
                  </Button>
                </div>
              </>
            )}
          </section>
        )}
      </div>
      {visibleError && (
        <div id={errorId} role="alert" className="mt-[var(--rui-space-2)] text-xs text-destructive">
          {visibleError}
        </div>
      )}
    </div>
  );
}
