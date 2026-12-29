import React from 'react';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import type { Lang } from '../i18n/translations';

interface ViewportErrorBoundaryProps {
  lang: Lang;
  resetKey: string;
  children: React.ReactNode;
}

interface ViewportErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ViewportErrorBoundary extends React.Component<
  ViewportErrorBoundaryProps,
  ViewportErrorBoundaryState
> {
  constructor(props: ViewportErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ViewportErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidUpdate(prevProps: ViewportErrorBoundaryProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error: unknown) {
    console.error('[ViewportErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      const isZh = this.props.lang === 'zh';
      return (
        <section className="viewport-column lazy-stage-fallback" role="alert">
          <div className="viewport-error-card">
            <div className="viewport-error-head">
              <ShieldAlert size={16} style={{ color: 'var(--arterial)' }} />
              <span>
                {isZh ? '3D 解剖视口暂不可用' : '3D Anatomical Viewport Unavailable'}
              </span>
            </div>
            <p className="viewport-error-desc">
              {isZh
                ? '当前浏览器 WebGL 上下文受限或资源加载中断。右侧 5 步生理仿真、曲线图表、情境自测与生活速查仍可完整使用。'
                : 'WebGL context or asset loading failed. The 5-step physiology sandbox, charts, and practical workbench remain fully usable.'}
            </p>
            <button
              type="button"
              className="icon-btn"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            >
              <RotateCcw size={13} />
              <span>{isZh ? '重试加载 3D 视口' : 'Retry 3D Viewport'}</span>
            </button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
