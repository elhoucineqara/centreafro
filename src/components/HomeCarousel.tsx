'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const SLIDES = [
    'من نحن؟ مركز بحثي علمي يسعى لتعزيز النقاش الفكري وتعميق البحث الأكاديمي',
    'أهدافنا: إعداد الدراسات، تنظيم الندوات، دعم الباحثين الشباب ونشر المعرفة',
    'رسالتنا: ردم الهوة بين التنظير الأكاديمي وواقع المجتمع',
    'لماذا تنضم إلينا؟ لأننا نؤمن بالشراكة الفاعلة لا بالعضوية الشكلية',
    'فريق الدراسات القانونية والسياسية والدولية',
    'فريق الدراسات الاقتصادية والتدبيرية',
    'فريق الدراسات الاجتماعية والنفسية',
    'فريق الدراسات التاريخية والمجالية',
    'فريق الدراسات البيئية والتنمية المستدامة',
    'فريق الدراسات الاستراتيجية والرقمية',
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
    const arrow = 'flex h-20 w-6 sm:h-56 sm:w-14 shrink-0 items-center justify-center rounded-full bg-transparent text-4xl sm:text-6xl font-light text-white transition hover:bg-white/10';

    return (
        <section aria-roledescription="carousel" aria-label="التعريف بالمركز" className="relative overflow-hidden py-16">
            {/* Soft colour halos behind the poster */}
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-cyan-300/30 blur-3xl" />

            <div className="relative text-center mb-10 px-4">
                <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">تعرّف على مركزنا</h2>
                <div className="mx-auto h-1.5 w-28 rounded-full bg-white" />
            </div>

            <div
                className="relative mx-auto w-full max-w-6xl px-1 sm:px-4"
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                onFocus={() => setPaused(true)}
                onBlur={() => setPaused(false)}
            >
                <div className="flex items-center gap-1 sm:gap-4">
                    <button type="button" dir="ltr" onClick={() => go(-1)} aria-label="السابق" className={arrow}>›</button>
                    <div className="relative min-w-0 flex-1 rounded-xl sm:rounded-[2rem] shadow-2xl shadow-blue-950/40">
                        <div
                            className="overflow-hidden rounded-xl sm:rounded-[2rem]"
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
                                        <Image src={`/carousel/slide-${i + 1}.jpg`} alt={alt} width={1920} height={1080} sizes="(max-width: 1152px) 100vw, 1024px" className="h-auto w-full" />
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
                        <div key={index} className="carousel-progress h-full rounded-full bg-white" style={{ animationDuration: `${SLIDE_MS}ms` }} />
                    )}
                </div>

                <div className="mt-4 flex flex-wrap justify-center gap-2 sm:gap-2.5">
                    {SLIDES.map((alt, i) => (
                        <button key={alt} type="button" onClick={() => setIndex(i)} aria-label={`الصورة ${i + 1}`} aria-current={i === index} className={`h-2.5 rounded-full transition-all ${i === index ? 'w-9 bg-white' : 'w-2.5 bg-white/40 hover:bg-white/70'}`} />
                    ))}
                </div>
            </div>
        </section>
    );
}
