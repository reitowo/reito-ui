import { Checkbox } from '../primitives/checkbox.js';
import {
  Children,
  isValidElement,
  useMemo,
  type HTMLAttributes,
  type Key,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import ReactMarkdown, {
  defaultUrlTransform,
  type AllowElement,
  type Components,
  type Options as ReactMarkdownOptions,
  type UrlTransform,
} from 'react-markdown';
import remend, { type RemendOptions } from 'remend';
import remarkGfm from 'remark-gfm';
import { CodeBlock, type CodeBlockProps } from './code-block.js';
import { remarkFenceMetadata } from './markdown-fences.js';
import { cn } from '../lib/utils.js';

export type MarkdownContentComponents = Components;
export type MarkdownContentUrlTransform = UrlTransform;
export type MarkdownContentElementFilter = AllowElement;
export type MarkdownStreamingOptions = RemendOptions;

export interface MarkdownCodeBlock {
  code: string;
  language: string;
  filename?: string;
  highlightLines?: readonly number[];
}

export interface MarkdownReference {
  id: string;
  title: string;
  href: string;
}

export interface MarkdownContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  value: string;
  empty?: ReactNode;
  htmlPolicy?: 'escape' | 'remove';
  streaming?: boolean;
  streamKey?: Key;
  completeIncompleteMarkdown?: boolean;
  streamingOptions?: MarkdownStreamingOptions;
  externalLinkTarget?: '_blank' | '_self';
  onLinkClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Resolves Markdown links such as [1](#cite-report). */
  references?: readonly MarkdownReference[];
  codeCopyable?: boolean;
  codeBlockOptions?: Pick<CodeBlockProps, 'lineNumbers' | 'wrap' | 'maxHeight'>;
  onCodeCopy?: (code: string, language: string) => void | Promise<void>;
  renderCodeBlock?: (block: MarkdownCodeBlock) => ReactNode;
  components?: MarkdownContentComponents;
  allowedElements?: ReactMarkdownOptions['allowedElements'];
  disallowedElements?: ReactMarkdownOptions['disallowedElements'];
  allowElement?: MarkdownContentElementFilter;
  unwrapDisallowed?: boolean;
  urlTransform?: MarkdownContentUrlTransform;
  remarkPlugins?: ReactMarkdownOptions['remarkPlugins'];
  rehypePlugins?: ReactMarkdownOptions['rehypePlugins'];
}

function fencedCode(children: ReactNode): MarkdownCodeBlock | undefined {
  const items = Children.toArray(children);
  if (items.length !== 1 || !isValidElement(items[0])) return undefined;
  const props = items[0].props as {
    children?: ReactNode;
    className?: string;
    'data-code-filename'?: string;
    'data-code-highlight'?: string;
  };
  const source = typeof props.children === 'string' ? props.children : undefined;
  if (source === undefined) return undefined;
  const language = /(?:^|\s)language-([^\s]+)/.exec(props.className ?? '')?.[1] ?? 'text';
  return {
    code: source.endsWith('\n') ? source.slice(0, -1) : source,
    language,
    filename: props['data-code-filename'],
    highlightLines: props['data-code-highlight']?.split(',').map(Number),
  };
}

function isExternalHref(href: string | undefined) {
  return href ? /^(?:https?:|mailto:)/i.test(href) : false;
}

/** Safe-by-default CommonMark and GFM rendering for desktop content surfaces. */
export function MarkdownContent({
  value,
  empty,
  htmlPolicy = 'escape',
  streaming = false,
  streamKey,
  completeIncompleteMarkdown = true,
  streamingOptions,
  externalLinkTarget = '_blank',
  onLinkClick,
  references,
  codeCopyable = true,
  codeBlockOptions,
  onCodeCopy,
  renderCodeBlock,
  components,
  allowedElements,
  disallowedElements,
  allowElement,
  unwrapDisallowed = false,
  urlTransform,
  remarkPlugins,
  rehypePlugins,
  className,
  'aria-busy': ariaBusy,
  ...props
}: MarkdownContentProps) {
  const referenceByHref = useMemo(
    () => new Map(references?.map((reference) => [`#cite-${reference.id}`, reference])),
    [references],
  );
  const renderer = useMemo<MarkdownContentComponents>(
    () => ({
      a: ({ node: _node, href, children, ...anchorProps }) => {
        const reference = href ? referenceByHref.get(href) : undefined;
        const destination = reference ? defaultUrlTransform(reference.href) || undefined : href;
        const external = isExternalHref(destination);
        const target = external ? externalLinkTarget : undefined;
        return (
          <a
            {...anchorProps}
            href={destination}
            data-slot={reference ? 'markdown-citation' : undefined}
            title={reference?.title ?? anchorProps.title}
            target={target}
            rel={target === '_blank' ? 'noopener noreferrer' : undefined}
            onClick={onLinkClick}
          >
            {children}
          </a>
        );
      },
      img: ({ node: _node, alt = '', ...imageProps }) => (
        <img {...imageProps} alt={alt} loading="lazy" />
      ),
      input: ({ node: _node, ...inputProps }) => (
        <Checkbox
          checked={Boolean(inputProps.checked)}
          disabled={inputProps.disabled}
          id={inputProps.id}
          className={inputProps.className}
          aria-label={
            inputProps['aria-label'] ?? (inputProps.checked ? '已完成任务' : '未完成任务')
          }
        />
      ),
      code: ({ node: _node, className: codeClassName, ...codeProps }) => (
        <code
          data-slot={codeClassName ? 'markdown-code-source' : 'markdown-inline-code'}
          className={codeClassName}
          {...codeProps}
        />
      ),
      table: ({ node: _node, children, ...tableProps }) => (
        <div
          data-slot="markdown-table-scroll"
          className="rui-markdown-table-scroll"
          tabIndex={0}
          aria-label="Markdown 表格"
        >
          <table {...tableProps}>{children}</table>
        </div>
      ),
      pre: ({ node: _node, children, ...preProps }) => {
        const block = fencedCode(children);
        if (!block)
          return (
            <pre data-slot="markdown-plain-pre" {...preProps}>
              {children}
            </pre>
          );
        if (renderCodeBlock) return renderCodeBlock(block);
        return (
          <CodeBlock
            {...codeBlockOptions}
            code={block.code}
            language={block.language}
            filename={block.filename}
            highlightLines={block.highlightLines}
            copyable={codeCopyable}
            onCopy={onCodeCopy ? (code) => onCodeCopy(code, block.language) : undefined}
            className="rui-markdown-code-block"
          />
        );
      },
      ...components,
    }),
    [
      codeBlockOptions,
      codeCopyable,
      components,
      externalLinkTarget,
      onCodeCopy,
      onLinkClick,
      referenceByHref,
      renderCodeBlock,
    ],
  );
  const plugins = useMemo(
    () => [remarkGfm, remarkFenceMetadata, ...(remarkPlugins ?? [])],
    [remarkPlugins],
  );
  const isEmpty = value.trim().length === 0;
  const renderedValue = useMemo(
    () =>
      streaming && completeIncompleteMarkdown
        ? remend(value, { linkMode: 'text-only', ...streamingOptions })
        : value,
    [completeIncompleteMarkdown, streaming, streamingOptions, value],
  );

  return (
    <div
      data-slot="markdown-content"
      data-empty={isEmpty ? 'true' : undefined}
      data-streaming={streaming ? 'true' : undefined}
      data-stream-completed-syntax={renderedValue !== value ? 'true' : undefined}
      aria-busy={(ariaBusy ?? streaming) || undefined}
      className={cn('rui-markdown-content', className)}
      {...props}
    >
      {isEmpty ? (
        empty
      ) : (
        <ReactMarkdown
          key={streamKey}
          components={renderer}
          remarkPlugins={plugins}
          rehypePlugins={rehypePlugins}
          skipHtml={htmlPolicy === 'remove'}
          allowedElements={allowedElements}
          disallowedElements={disallowedElements}
          allowElement={allowElement}
          unwrapDisallowed={unwrapDisallowed}
          urlTransform={urlTransform}
        >
          {renderedValue}
        </ReactMarkdown>
      )}
    </div>
  );
}
