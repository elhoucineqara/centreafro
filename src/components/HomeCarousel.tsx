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

const SLIDE_MS = 20000;

export default function HomeCarousel() {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const touchStart = useRef<number | null>(null);
    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);

    const go = (step: number) => setIndex((i) => (i + step + SLIDES.length) % SLIDES.length);

    useEffect(() => {
        if (paused || reducedMotion) return;
        const timer = setTimeout(() => go(1), SLIDE_MS);
        return () => clearTimeout(timer);
    }, [index, paused, reducedMotion]);

    // Tall buttons standing beside the picture, never on top of it
    const arrow = 'flex h-32 w-9 sm:h-56 sm:w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-3xl sm:text-5xl font-bold text-blue-950 shadow-lg ring-2 ring-white transition-transform hover:scale-105';

    return (
        <section aria-roledescription="carousel" aria-label="التعريف بالمركز" className="relative overflow-hidden py-16">
            {/* Soft colour halos behind the poster */}
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-cyan-300/30 blur-3xl" />

            <div className="relative text-center mb-10 px-4">
                <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">تعرّف على مركزنا</h2>
                <div className="mx-auto h-1.5 w-28 rounded-full bg-gradient-to-l from-amber-300 to-amber-500" />
            </div>

            <div
                className="relative mx-auto w-full max-w-2xl px-2 sm:px-4"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <div className="flex items-center gap-2 sm:gap-4">
                    <button type="button" dir="ltr" onClick={() => go(-1)} aria-label="السابق" className={arrow}>›</button>
                    <div className="relative min-w-0 flex-1 rounded-[2rem] bg-gradient-to-br from-amber-300 via-amber-500 to-sky-300 p-1.5 shadow-2xl shadow-blue-950/60">
                        <div
                            className="overflow-hidden rounded-[1.7rem]"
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
                    </div>
                    <button type="button" dir="ltr" onClick={() => go(1)} aria-label="التالي" className={arrow}>‹</button>
                </div>

                {/* Time left before the next picture */}
                <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/20">
                    {!paused && !reducedMotion && (
                        <div key={index} className="carousel-progress h-full rounded-full bg-gradient-to-l from-amber-300 to-amber-500" style={{ animationDuration: `${SLIDE_MS}ms` }} />
                    )}
                </div>

                <div className="mt-4 flex justify-center gap-2.5">
                    {SLIDES.map((alt, i) => (
                        <button key={alt} type="button" onClick={() => setIndex(i)} aria-label={`الصورة ${i + 1}`} aria-current={i === index} className={`h-2.5 rounded-full transition-all ${i === index ? 'w-9 bg-amber-400' : 'w-2.5 bg-white/50 hover:bg-white'}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
