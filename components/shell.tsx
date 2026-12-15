import { Sidebar } from "./sidebar";

export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="panel-shell"><Sidebar/><main className="panel-main">{children}</main></div>;
}
