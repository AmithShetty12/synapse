import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout({ title }) {
  return (
    <div className="min-h-[100dvh] bg-ink">
      <div className="flex min-h-[100dvh]">
      <Sidebar />
      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar title={title} />
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1480px] animate-rise">
            <Outlet />
          </div>
        </main>
      </div>
      </div>
    </div>
  );
}
