import { EditorialHeader } from "./EditorialHeader";
import { EditorialFooter } from "./EditorialFooter";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-paper font-sans">
      <EditorialHeader />
      <main id="main-content" className="flex flex-1 flex-col">
        {children}
      </main>
      <EditorialFooter />
    </div>
  );
}
