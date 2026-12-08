import { Component, createRef, type ReactNode } from 'react';

interface TreeTableViewportProps {
  children: ReactNode;
  animate: boolean;
  pageKey: string;
  rowsKey: string;
}

interface RowSnapshot {
  height: number;
  rowTops: Map<string, number>;
}

/** Reads the previous layout before React updates the table's real rows. */
export class TreeTableViewport extends Component<
  TreeTableViewportProps,
  object,
  RowSnapshot | null
> {
  private viewport = createRef<HTMLDivElement>();
  private animations = new Set<Animation>();

  getSnapshotBeforeUpdate(previous: TreeTableViewportProps): RowSnapshot | null {
    const element = this.viewport.current;
    if (
      !element ||
      !previous.animate ||
      !this.props.animate ||
      previous.pageKey !== this.props.pageKey ||
      previous.rowsKey === this.props.rowsKey ||
      element.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return null;

    const bounds = element.getBoundingClientRect();
    const rowTops = new Map<string, number>();
    for (const row of element.querySelectorAll<HTMLTableRowElement>(
      ':scope > table > tbody > [data-row-id]',
    )) {
      rowTops.set(row.dataset.rowId!, row.getBoundingClientRect().top - bounds.top);
    }
    return { height: bounds.height, rowTops };
  }

  componentDidUpdate(
    previous: TreeTableViewportProps,
    _state: object,
    snapshot: RowSnapshot | null,
  ) {
    if (previous.rowsKey === this.props.rowsKey && previous.animate === this.props.animate) return;
    for (const animation of this.animations) animation.cancel();
    this.animations.clear();
    const element = this.viewport.current;
    if (!element || !snapshot || typeof element.animate !== 'function') return;

    const styles = getComputedStyle(element);
    const time = styles.transitionDuration;
    const duration = Number.parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
    if (!duration) return;

    const bounds = element.getBoundingClientRect();
    const play = (target: HTMLElement, keyframes: Keyframe[]) => {
      const animation = target.animate(keyframes, {
        duration,
        easing: styles.transitionTimingFunction,
      });
      this.animations.add(animation);
      void animation.finished.then(
        () => this.animations.delete(animation),
        () => this.animations.delete(animation),
      );
    };
    const rows = [
      ...element.querySelectorAll<HTMLTableRowElement>(':scope > table > tbody > [data-row-id]'),
    ];
    const deltas = rows.map((row) => {
      const before = snapshot.rowTops.get(row.dataset.rowId!);
      return before === undefined
        ? undefined
        : before - (row.getBoundingClientRect().top - bounds.top);
    });
    rows.forEach((row, index) => {
      const offset = deltas[index];
      if (offset === undefined) play(row, [{ opacity: 0 }, { opacity: 1 }]);
      else if (Math.abs(offset) > 0.5)
        play(row, [{ translate: `0 ${offset}px` }, { translate: 'none' }]);
    });
    if (Math.abs(bounds.height - snapshot.height) > 0.5) {
      play(element, [{ height: `${snapshot.height}px` }, { height: `${bounds.height}px` }]);
    }
  }

  componentWillUnmount() {
    for (const animation of this.animations) animation.cancel();
  }

  render() {
    return (
      <div
        ref={this.viewport}
        data-slot="tree-table-viewport"
        className="overflow-x-auto overflow-y-hidden duration-[var(--rui-motion-duration)] ease-[var(--rui-motion-easing)]"
      >
        {this.props.children}
      </div>
    );
  }
}
