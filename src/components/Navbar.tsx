"use client";

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [
    { href: '/#about', id: 'about', label: 'من نحن' },
    { href: '/#objectives', id: 'objectives', label: 'أهدافنا' },
    { href: '/#contact-form', id: 'contact-form', label: 'اتصل بنا' },
    { href: '/result', id: 'result', label: 'النتيجة' },
];

// The page being viewed, or on the home page the section being read
function useCurrentLink() {
    const pathname = usePathname();
    const [section, setSection] = useState('');

    useEffect(() => {
        if (pathname !== '/') return;
        const update = () => {
            const line = window.innerHeight / 2;
            const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
            const found = LINKS.find(({ id }) => {
                const box = document.getElementById(id)?.getBoundingClientRect();
                return box && box.top <= line && box.bottom > line;
            });
            setSection(atBottom ? 'contact-form' : found?.id ?? '');
        };
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [pathname]);

    return pathname === '/' ? section : pathname.slice(1);
}

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const current = useCurrentLink();

    return (
        <nav className="bg-white shadow-sm fixed top-0 left-0 right-0 z-50 h-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    {/* Logo in Navbar */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link href="/">
                            <div className="relative w-48 h-16">
                                <Image
                                    src="/logoecrit.png"
                                    alt="Logo المركز"
                                    fill
                                    className="object-contain"
                                    priority
                                />
                            </div>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex gap-2 items-center">
                        {LINKS.map(({ href, id, label }) => (
                            <Link
                                key={id}
                                href={href}
                                aria-current={current === id ? 'true' : undefined}
                                className={`px-4 py-2 rounded-full transition-colors ${current === id ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:text-blue-600 font-medium'}`}
                            >
                                {label}
                            </Link>
                        ))}
                        <Link
                            href="/register"
                            aria-current={current === 'register' ? 'page' : undefined}
                            className={`ms-4 bg-blue-600 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700 transition-colors shadow-sm ${current === 'register' ? 'ring-4 ring-blue-200' : ''}`}
                        >
                            بوابة التسجيل
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="text-gray-600 hover:text-blue-600 focus:outline-none"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                {isMobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-2 pb-4 space-y-1 shadow-lg absolute inset-x-0 top-20">
                    {LINKS.map(({ href, id, label }) => (
                        <Link
                            key={id}
                            href={href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            aria-current={current === id ? 'true' : undefined}
                            className={`block px-3 py-2 rounded-md text-base text-right ${current === id ? 'bg-blue-50 text-blue-700 font-bold border-r-4 border-blue-600' : 'font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50'}`}
                        >
                            {label}
                        </Link>
                    ))}
                    <Link href="/register" onClick={() => setIsMobileMenuOpen(false)} className="block w-full text-center mt-4 bg-blue-600 text-white px-6 py-3 rounded-full font-bold hover:bg-blue-700 transition-colors">
                        بوابة التسجيل
                    </Link>
                </div>
            )}
        </nav>
    );
}
