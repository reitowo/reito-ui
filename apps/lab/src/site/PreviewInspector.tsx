import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@ringkits/ui/basic';

async function loadTokenIndex() {
  const { tokenCatalog } = await import('@ringkits/tokens/catalog');
  return {
    tokenTypes: new Map(tokenCatalog.map((token) => [token.cssVariable, token.type])),
    variablesByPath: new Map(tokenCatalog.map((token) => [token.path, token.cssVariable])),
  };
}
type TokenIndex = Awaited<ReturnType<typeof loadTokenIndex>>;
const round = (value: number) => Math.round(value * 100) / 100;
const px = (value: string) => Number.parseFloat(value) || 0;

/** Read references actually present on the selected element; never infer a token from a matching value. */
function references(element: Element, { tokenTypes, variablesByPath }: TokenIndex) {
  const names = new Set(
    [
      ...`${element.getAttribute('class')} ${element.getAttribute('style')}`.matchAll(
        /var\((--rui-[\w-]+)\)/g,
      ),
    ].map((match) => match[1]),
  );
  for (const name of element.classList) {
    const spacing = /^(?:p[trblxy]?|m[trblxy]?|gap(?:-[xy])?|[wh]|leading)-(\d+)$/.exec(name);
    const spacingVariable = spacing && variablesByPath.get(`foundation.space-${spacing[1]}`);
    if (spacingVariable) names.add(spacingVariable);
    const radius = /^rounded(?:-(sm|md|lg|xl|2xl|full))?$/.exec(name);
    const radiusVariable =
      radius && variablesByPath.get(`foundation.radius${radius[1] ? '-' + radius[1] : ''}`);
    if (radiusVariable) names.add(radiusVariable);
    if (name === 'text-sm') names.add('--rui-font-interface');
    if (name === 'text-xs') names.add('--rui-font-caption');
  }
  const style = getComputedStyle(element);
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;';
  document.body.append(probe);
  try {
    return [...names]
      .filter((name) => tokenTypes.get(name) === 'dimension')
      .map((name) => {
        const raw = style.getPropertyValue(name).trim();
        // Resolve signed lengths without layout's 1/64px width rounding.
        probe.style.fontSize = style.fontSize;
        probe.style.letterSpacing = raw;
        return { name, raw, value: raw ? getComputedStyle(probe).letterSpacing : '未定义' };
      });
  } finally {
    probe.remove();
  }
}

function measure(element: Element, frame: HTMLElement, index?: TokenIndex) {
  const rect = element.getBoundingClientRect(),
    outer = frame.getBoundingClientRect();
  const style = getComputedStyle(element);
  return {
    x: rect.left - outer.left,
    y: rect.top - outer.top,
    width: rect.width,
    height: rect.height,
    rootFontSize: px(getComputedStyle(document.documentElement).fontSize),
    padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
    margin: [style.marginTop, style.marginRight, style.marginBottom, style.marginLeft],
    gap: [style.rowGap, style.columnGap],
    radius: style.borderTopLeftRadius,
    font: [style.fontSize, style.lineHeight],
    slot: element.getAttribute('data-slot') ?? element.tagName.toLowerCase(),
    tokens: index ? references(element, index) : [],
  };
}
type Measurement = ReturnType<typeof measure>;

/** Documentation-only box-model overlay. Hover and normal keyboard focus keep the demo operable. */
export function PreviewInspector({ active, children }: { active: boolean; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState<Element | null>(null);
  const [measurement, setMeasurement] = useState<Measurement | null>(null);
  const [unit, setUnit] = useState<'px' | 'rem'>('px');
  const [tokenIndex, setTokenIndex] = useState<TokenIndex>();
  useLayoutEffect(() => {
    if (!active || tokenIndex) return;
    let activeRequest = true;
    void loadTokenIndex().then(
      (index) => {
        if (activeRequest) setTokenIndex(index);
      },
      () => {},
    );
    return () => {
      activeRequest = false;
    };
  }, [active, tokenIndex]);
  const amount = (value: number) => {
    const converted = unit === 'rem' ? value / (measurement?.rootFontSize || 16) : value;
    return unit === 'rem' ? Math.round(converted * 1000) / 1000 : round(converted);
  };
  const length = (value: string | number) => {
    if (typeof value === 'string' && !/^-?[\d.]+px$/.test(value)) return value;
    return `${amount(typeof value === 'number' ? value : px(value))}${unit}`;
  };
  useLayoutEffect(() => {
    if (!active || !target || !frame.current) {
      setMeasurement(null);
      return;
    }
    let request = 0;
    const update = () => {
      cancelAnimationFrame(request);
      request = requestAnimationFrame(() => {
        if (!target.isConnected || !frame.current) {
          setMeasurement(null);
          return;
        }
        const next = measure(target, frame.current, tokenIndex);
        setMeasurement((previous) =>
          JSON.stringify(previous) === JSON.stringify(next) ? previous : next,
        );
      });
    };
    const resize = new ResizeObserver(update);
    resize.observe(target);
    resize.observe(frame.current);
    const theme = new MutationObserver(update);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'data-density', 'data-theme'],
    });
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    update();
    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      theme.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [active, target, tokenIndex]);

  function select(element: EventTarget | null) {
    if (!active || !(element instanceof Element)) return;
    const content = frame.current?.querySelector('.site-preview-content');
    const candidate =
      element.closest('[data-slot], button, input, textarea, select, a, p, li') ?? element;
    if (content?.contains(candidate)) setTarget(candidate);
  }
  return (
    <div className="preview-inspector" data-inspecting={active || undefined}>
      <div
        ref={frame}
        className="preview-inspector-frame"
        onPointerMove={(event) => select(event.target)}
        onFocusCapture={(event) => select(event.target)}
      >
        {children}
        {active && measurement && (
          <div className="preview-inspector-overlay" aria-hidden="true">
            <div
              className="preview-inspector-box"
              style={{
                left: measurement.x,
                top: measurement.y,
                width: measurement.width,
                height: measurement.height,
              }}
            >
              <span className="preview-inspector-width">{length(measurement.width)}</span>
              <span className="preview-inspector-height">{length(measurement.height)}</span>
              <div
                className="preview-inspector-padding"
                style={{
                  top: px(measurement.padding[0]),
                  right: px(measurement.padding[1]),
                  bottom: px(measurement.padding[2]),
                  left: px(measurement.padding[3]),
                }}
              />
            </div>
          </div>
        )}
      </div>
      {active && (
        <aside className="preview-inspector-readout" aria-label="设计尺寸">
          <div className="preview-inspector-heading">
            <strong>{measurement?.slot ?? '尺寸'}</strong>
            <div className="flex gap-1" role="group" aria-label="尺寸单位">
              {(['px', 'rem'] as const).map((value) => (
                <Button
                  key={value}
                  size="xs"
                  variant={unit === value ? 'secondary' : 'ghost'}
                  aria-pressed={unit === value}
                  title={value === 'rem' ? '按当前根字号换算' : '浏览器实际计算尺寸'}
                  onClick={() => setUnit(value)}
                >
                  {value}
                </Button>
              ))}
            </div>
          </div>
          {measurement ? (
            <>
              <div className="preview-inspector-metrics">
                <span>
                  {amount(measurement.width)} × {amount(measurement.height)} {unit}
                </span>
                <span title="上 / 右 / 下 / 左">
                  内距 {measurement.padding.map((value) => amount(px(value))).join(' / ')} {unit}
                </span>
                <span title="上 / 右 / 下 / 左">
                  外距 {measurement.margin.map((value) => amount(px(value))).join(' / ')} {unit}
                </span>
                <span>间隔 {measurement.gap.map(length).join(' / ')}</span>
                <span>圆角 {length(measurement.radius)}</span>
                <span>字号 / 行高 {measurement.font.map(length).join(' / ')}</span>
              </div>
              {measurement.tokens.length > 0 && (
                <dl className="preview-inspector-tokens">
                  {measurement.tokens.map((token) => (
                    <div key={token.name}>
                      <dt>
                        <code>{token.name}</code>
                      </dt>
                      <dd title={`作用域值：${token.raw}`}>{length(token.value)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </>
          ) : (
            <p>悬停或用 Tab 聚焦组件，查看实际尺寸与直接引用的 token。</p>
          )}
        </aside>
      )}
    </div>
  );
}
