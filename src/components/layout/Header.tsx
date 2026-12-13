'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calculator, BarChart3, FileText, Menu, X } from 'lucide-react';
import { useState } from 'react';

const navigation = [
  { name: 'Home', href: '/', icon: null },
  {
    name: 'Calculators',
    href: '#',
    icon: Calculator,
    children: [
      { name: 'SGPA Calculator', href: '/sgpa' },
      { name: 'CGPA Calculator', href: '/cgpa' },
      { name: 'IA Predictor', href: '/ia-predictor' },
      { name: 'SEE Predictor', href: '/see-predictor' },
      { name: 'Target Planner', href: '/target-planner' },
      { name: 'Backlog Tracker', href: '/backlog' },
    ],
  },
  { name: 'Dashboard', href: '/dashboard', icon: BarChart3 },
  { name: 'Reports', href: '/report', icon: FileText },
];

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calculatorsOpen, setCalculatorsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <nav className="mx-auto flex max-w-7xl items-center justify-between p-4 lg:px-8">
        {/* Logo */}
        <div className="flex lg:flex-1">
          <Link href="/" className="-m-1.5 p-1.5">
            <span className="text-2xl font-bold">
              Grade<span className="text-blue-600">Point</span>
            </span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden">
          <button
            type="button"
            className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-gray-700"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span className="sr-only">Toggle menu</span>
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Desktop navigation */}
        <div className="hidden lg:flex lg:gap-x-8">
          {navigation.map((item) => {
            if (item.children) {
              return (
                <div key={item.name} className="relative">
                  <button
                    type="button"
                    className="flex items-center gap-x-1 text-sm font-semibold leading-6 text-gray-900 hover:text-blue-600"
                    onClick={() => setCalculatorsOpen(!calculatorsOpen)}
                  >
                    {item.icon && <item.icon className="h-4 w-4" />}
                    {item.name}
                  </button>
                  {calculatorsOpen && (
                    <div className="absolute left-0 top-full z-10 mt-3 w-56 rounded-lg bg-white shadow-lg ring-1 ring-gray-900/5">
                      <div className="p-2">
                        {item.children.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href}
                            className="block rounded-md px-3 py-2 text-sm leading-6 text-gray-900 hover:bg-gray-50"
                            onClick={() => setCalculatorsOpen(false)}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-x-1 text-sm font-semibold leading-6 ${
                  isActive ? 'text-blue-600' : 'text-gray-900 hover:text-blue-600'
                }`}
              >
                {item.icon && <item.icon className="h-4 w-4" />}
                {item.name}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden">
          <div className="space-y-1 px-4 pb-3 pt-2">
            {navigation.map((item) => {
              if (item.children) {
                return (
                  <div key={item.name}>
                    <button
                      type="button"
                      className="flex w-full items-center gap-x-2 rounded-md px-3 py-2 text-base font-semibold text-gray-900 hover:bg-gray-50"
                      onClick={() => setCalculatorsOpen(!calculatorsOpen)}
                    >
                      {item.icon && <item.icon className="h-5 w-5" />}
                      {item.name}
                    </button>
                    {calculatorsOpen && (
                      <div className="ml-4 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.name}
                            href={child.href}
                            className="block rounded-md px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => {
                              setMobileMenuOpen(false);
                              setCalculatorsOpen(false);
                            }}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-x-2 rounded-md px-3 py-2 text-base font-semibold ${
                    isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-900 hover:bg-gray-50'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.icon && <item.icon className="h-5 w-5" />}
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
