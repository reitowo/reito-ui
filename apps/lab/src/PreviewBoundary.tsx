import { Component, type ReactNode } from 'react';

export class PreviewBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <p role="alert" className="site-preview-error">预览未能显示，请重置后重试。</p> : this.props.children;
  }
}
