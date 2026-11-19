import type { ReactNode } from "react";

// The launch page's serif voice (--font-maison) is declared in the root layout,
// because the homepage ticker speaks in it too.
export default function LaunchLayout({ children }: { children: ReactNode }) {
  return <div className="drop-root">{children}</div>;
}
