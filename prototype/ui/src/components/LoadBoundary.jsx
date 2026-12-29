import { Component, Suspense, useEffect, useRef, useState } from "react";
import { ErrorBox, Loading } from "./ui.jsx";

// A stale tab can request a chunk that disappeared during a new deployment.
// Keep navigation available, and reload the current URL only on request.
export class LoadBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <ErrorBox
          error="This view could not open. Retry to reload the dashboard."
          onRetry={() => window.location.reload()}
        />
      );
    }
    return <Suspense fallback={<Loading what={this.props.label} />}>{this.props.children}</Suspense>;
  }
}

// Keep a loaded chart mounted when it scrolls away so its controls retain state.
export function NearViewport({ height, children }) {
  const target = useRef(null);
  const [ready, setReady] = useState(() => !("IntersectionObserver" in window));
  useEffect(() => {
    if (ready) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setReady(true);
    }, { rootMargin: "100px" });
    observer.observe(target.current);
    return () => observer.disconnect();
  }, [ready]);
  return (
    <div ref={target} style={{ minHeight: height }}>
      {ready && <LoadBoundary label="Loading chart">{children}</LoadBoundary>}
    </div>
  );
}
