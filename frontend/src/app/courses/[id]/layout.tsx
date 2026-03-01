import { AuthGuard } from '@/components/AuthGuard';
import { Header } from '@/components/Layout/Header';
import { CourseSidebar } from '@/components/CourseSidebar';

export default function CourseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Header />
        <div className="flex flex-1">
          <CourseSidebar courseId={params.id} />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
