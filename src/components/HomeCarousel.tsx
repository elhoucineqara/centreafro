'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const SLIDES = [
    'قريباً: إعلان عن فتح باب الانخراط في المركز الأفرومتوسطي للموسم العلمي 2027–2028',
    'من نحن؟ مركز بحثي علمي يسعى لتعزيز النقاش الفكري وتعميق البحث الأكاديمي',
    'أهدافنا: إعداد الدراسات، تنظيم الندوات، دعم الباحثين الشباب ونشر المعرفة',
    'رسالتنا: ردم الهوة بين التنظير الأكاديمي وواقع المجتمع',
    'لماذا تنضم إلينا؟ لأننا نؤمن بالشراكة الفاعلة لا بالعضوية الشكلية',
    'للمعرفة امتداد وللريادة آفاق، ومعاً ننسج تفاصيل التميز',
];

export default function HomeCarousel() {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const touchStart = useRef<number | null>(null);

    const go = (step: number) => setIndex((i) => (i + step + SLIDES.length) % SLIDES.length);

    useEffect(() => {
        if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const timer = setTimeout(() => go(1), 6000);
        return () => clearTimeout(timer);
    }, [index, paused]);

    const arrow = 'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl font-bold text-blue-900 shadow-lg hover:bg-white';

    return (
        <section aria-roledescription="carousel" aria-label="التعريف بالمركز" className="py-16 bg-gray-50">
            <div
                className="mx-auto w-full max-w-md px-4"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <div className="relative">
                    <div
                        className="overflow-hidden rounded-3xl shadow-2xl"
                        onTouchStart={(e) => { touchStart.current = e.touches[0].clientX; setPaused(true); }}
                        onTouchEnd={(e) => {
                            const moved = e.changedTouches[0].clientX - (touchStart.current ?? 0);
                            // Right-to-left page: swiping right brings the next slide
                            if (Math.abs(moved) > 40) go(moved > 0 ? 1 : -1);
                            setPaused(false);
                        }}
                    >
                        <div dir="rtl" className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(${index * 100}%)` }}>
                            {SLIDES.map((alt, i) => (
                                <div key={alt} className="w-full shrink-0" aria-hidden={i !== index}>
                                    <Image src={`/carousel/${i + 1}.jpg`} alt={alt} width={1080} height={1350} sizes="(max-width: 448px) 100vw, 448px" className="h-auto w-full" />
                                </div>
                            ))}
                        </div>
                    </div>
                    <button type="button" dir="ltr" onClick={() => go(-1)} aria-label="السابق" className={`${arrow} right-2`}>›</button>
                    <button type="button" dir="ltr" onClick={() => go(1)} aria-label="التالي" className={`${arrow} left-2`}>‹</button>
                </div>

                <div className="mt-5 flex justify-center gap-2">
                    {SLIDES.map((alt, i) => (
                        <button key={alt} type="button" onClick={() => setIndex(i)} aria-label={`الصورة ${i + 1}`} aria-current={i === index} className={`h-2.5 rounded-full transition-all ${i === index ? 'w-8 bg-blue-600' : 'w-2.5 bg-gray-300 hover:bg-gray-400'}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
