import React from "react";

interface Props {
  children: React.ReactNode;
  /** Rendered instead of `children` when a descendant throws. */
  fallback?: React.ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Keeps one failing component from blanking the whole site.
 * React unmounts the entire tree on an uncaught render error, which is how a
 * single bad index turned into an empty page.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[Wingman Studio] Render error contained by ErrorBoundary:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        this.props.fallback ?? (
          <div className="editorial-gutter flex min-h-[40svh] items-center">
            <p className="type-small text-[#6E6B64]">
              Something in this section failed to render. Reload the page to try again.
            </p>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
