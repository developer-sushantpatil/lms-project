'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { tokenStorage } from '@/lib/api';

export function Header() {
  const router = useRouter();

  function handleLogout() {
    tokenStorage.clear();
    router.push('/');
    router.refresh();
  }

  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-4">
      <Link href="/dashboard" className="font-semibold text-slate-800">
        LMS
      </Link>
      <nav className="flex items-center gap-4">
        <Link href="/dashboard" className="text-slate-600 hover:text-slate-900 text-sm">
          Dashboard
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="text-slate-600 hover:text-slate-900 text-sm"
        >
          Log out
        </button>
      </nav>
    </header>
  );
}
