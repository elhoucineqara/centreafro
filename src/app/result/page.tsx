'use client';

import { useEffect, useState } from 'react';
import { RESULTS_LATER_MESSAGE } from '@/lib/registration';

const RESULTS = {
    pending: { title: 'ملفك قيد الدراسة', text: 'لم يتم البت في طلبك بعد، يرجى العودة لاحقاً.', style: 'bg-amber-50 border-amber-200 text-amber-800' },
    approved: { title: 'تهانينا، تم قبول طلبك', text: 'سيتواصل معك المركز بشأن الخطوات الموالية.', style: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
    rejected: { title: 'لم يتم قبول طلبك', text: 'نشكرك على اهتمامك بالمركز ونتمنى لك التوفيق.', style: 'bg-rose-50 border-rose-200 text-rose-800' },
};

type Result = { name: string; status: keyof typeof RESULTS; team: string | null };

export default function ResultPage() {
    const [code, setCode] = useState('');
    // The server decides, not the visitor's clock
    const [open, setOpen] = useState<boolean | null>(null);
    useEffect(() => {
        fetch('/api/result', { cache: 'no-store' })
            .then((res) => res.json())
            .then((data) => setOpen(data.open))
            .catch(() => setOpen(true));
    }, []);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<Result | null>(null);
    const [error, setError] = useState('');

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setResult(null);
        setError('');
        try {
            const res = await fetch('/api/result', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setResult(data);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'حدث خطأ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col justify-center bg-gray-50 px-4 py-8 font-sans">
            <div className="w-full max-w-xl mx-auto bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-center text-gray-900 mb-2">نتيجة طلب الانتساب</h1>
                {!open ? (
                    <p className="mt-6 text-center text-lg font-bold text-gray-700">{open === null ? '...' : RESULTS_LATER_MESSAGE}</p>
                ) : (
                <>
                <p className="text-center text-gray-500 mb-8">أدخل الرمز الذي حصلت عليه بعد التسجيل</p>
                <form onSubmit={submit} className="space-y-4">
                    <input
                        aria-label="رمز النتيجة"
                        dir="ltr"
                        required
                        autoComplete="off"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="AF-XXXX-XXXX"
                        className="w-full px-5 py-4 text-center text-xl font-bold tracking-widest uppercase bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white text-lg font-bold py-4 rounded-xl hover:bg-blue-700 disabled:opacity-50">
                        {loading ? '...' : 'عرض النتيجة'}
                    </button>
                </form>
                <div aria-live="polite">
                    {error && <p className="mt-6 text-center font-bold text-rose-600">{error}</p>}
                    {result && (
                        <div className={`mt-6 rounded-2xl border p-6 text-center ${RESULTS[result.status].style}`}>
                            <p className="font-bold">{result.name}</p>
                            {result.team && <p className="text-sm opacity-80">{result.team}</p>}
                            <p className="mt-3 text-xl font-extrabold">{RESULTS[result.status].title}</p>
                            <p className="mt-1 text-sm">{RESULTS[result.status].text}</p>
                        </div>
                    )}
                </div>
                </>
                )}
            </div>
        </div>
    );
}
