import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';

const NAV_LINKS = [
  { href: '/',              label: 'Public Site',   icon: '🌐' },
  { href: '/dashboard',     label: 'Dashboard',     icon: '📊' },
  { href: '/profile',       label: 'My Profile',    icon: '👤' },
  { href: '/tenders',       label: 'Tenders',       icon: '📄' },
  { href: '/upload-tender', label: 'Upload Tender', icon: '📤' },
  { href: '/evaluation',    label: 'Evaluate',      icon: '⚡' },
];




export default function Layout({ children, title = 'Tender Intelligence Platform' }) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>{title} | Tender Intelligence</title>
        <meta name="description" content="AI-powered tender discovery, OCR analysis, and eligibility evaluation platform for Indian businesses." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      </Head>

      <div className="min-h-screen bg-gray-950 text-gray-100 flex">
        {/* Sidebar */}
        <aside className="fixed left-0 top-0 h-screen w-64 bg-gray-900 border-r border-gray-800 flex flex-col z-50">
          {/* Logo */}
          <div className="px-6 py-6 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-lg font-bold shadow-lg">
                T
              </div>
              <div>
                <div className="font-bold text-white text-sm leading-tight">Tender Intelligence</div>
                <div className="text-xs text-gray-400">Platform</div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-6 space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = router.pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <span className="text-base">{link.icon}</span>
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-800">
            <div className="text-xs text-gray-500">
              <div className="font-medium text-gray-400 mb-1">Tender Intelligence</div>
              <div>v1.0.0 • Production Ready</div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="ml-64 flex-1 min-h-screen">
          <div className="p-8">{children}</div>
        </main>
      </div>
    </>
  );
}
