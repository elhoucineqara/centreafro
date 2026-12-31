'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { registrationState } from '@/lib/registration';

// Shown each time the home page is opened, until registration closes
export default function AnnouncementPopup() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (registrationState() !== 'closed') setOpen(true);
    }, []);

    useEffect(() => {
        if (!open) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    if (!open) return null;

    return (
        <div role="dialog" aria-modal="true" aria-label="إعلان فتح باب الانتساب" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setOpen(false)}>
            <div className="flex max-w-full flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
                <div className="relative">
                    <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="إغلاق" className="absolute top-2 left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-bold text-gray-800 shadow-lg hover:bg-gray-100">
                        ×
                    </button>
                    {/* Sized by the screen so the whole poster shows without scrolling */}
                    <Image src="/annonce-2027-2028.jpg" alt="إعلان فتح باب الانتساب للموسم العلمي 2027–2028، التسجيل من 1 يناير إلى 1 فبراير 2027" width={1080} height={1350} priority sizes="(max-width: 640px) 100vw, 640px" className="block h-auto w-auto max-h-[calc(100dvh-6.5rem)] max-w-[calc(100vw-2rem)] rounded-2xl shadow-2xl" />
                </div>
                <Link href="/register" className="shrink-0 rounded-full bg-white px-16 py-2.5 text-center text-lg font-bold text-blue-900 shadow-xl hover:bg-gray-100">
                    التسجيل
                </Link>
            </div>
        </div>
    );
}
