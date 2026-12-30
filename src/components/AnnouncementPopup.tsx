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
            <div className="relative flex max-h-full w-full max-w-lg flex-col gap-3" onClick={(e) => e.stopPropagation()}>
                <button type="button" autoFocus onClick={() => setOpen(false)} aria-label="إغلاق" className="absolute top-2 left-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-2xl font-bold text-gray-800 shadow-lg hover:bg-gray-100">
                    ×
                </button>
                <div className="min-h-0 overflow-y-auto rounded-2xl shadow-2xl">
                    <Image src="/annonce-2027.jpg" alt="إعلان فتح باب الانتساب للموسم العلمي 2027–2028، التسجيل من 1 يناير إلى 1 فبراير 2027" width={1080} height={1350} priority sizes="(max-width: 640px) 100vw, 512px" className="h-auto w-full" />
                </div>
                <Link href="/register" className="shrink-0 rounded-full bg-white py-3 text-center text-lg font-bold text-blue-900 shadow-xl hover:bg-gray-100">
                    التسجيل
                </Link>
            </div>
        </div>
    );
}
