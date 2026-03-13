"use client";

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Sidebar from './components/sidebar';
import Header from './components/header';

const ClientLayout = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const hideLayoutPaths = [/^\/login$/i, /^\/signup$/i];
  const isAuthPage = hideLayoutPaths.some((regex) => regex.test(pathname));

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const role = localStorage.getItem('userRole');

    if (!isAuthPage && !token) {
      router.push('/login');
      return;
    }

    // Redirect from root path if not authenticated
    if (pathname === '/' && !token) {
      router.push('/login');
      return;
    }

    // Redirect from root path based on role
    if (pathname === '/' && token && role) {
      switch (role.toLowerCase()) {
        case 'customer':
          router.push('/customer');
          break;
        case 'agent':
          router.push('/agent');
          break;
        case 'associate':
          router.push('/associate');
          break;
        case 'tracking':
          router.push('/tracking');
          break;
        default:
          router.push('/login');
      }
      return;
    }

    setIsLoading(false);
  }, [pathname, isAuthPage, router]);

  if (isLoading && !isAuthPage) {
    return <div className="w-full h-screen flex items-center justify-center">Loading...</div>;
  }

  if (isAuthPage) {
    return <main className="w-full h-screen bg-[#f3f3f3]">{children}</main>;
  }

  return (
    <div className="relative flex w-full h-screen p-4 bg-[#f3f3f3] overflow-hidden no-scrollbar overflow-y-auto">
      <Sidebar />
      <div className="w-full">
        <Header />
        <main className="flex h-[90%] w-full bg-[#f3f3f3]">{children}</main>
      </div>
    </div>
  );
};

export default ClientLayout;