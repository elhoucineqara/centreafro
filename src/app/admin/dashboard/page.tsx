'use client';

import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { IMember } from '@/models/Member';
import CandidateCard from '@/components/CandidateCard';
import EditMemberModal from '@/components/EditMemberModal';
import { campaignYearOf } from '@/lib/campaignYear';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function AdminDashboardPage() {
    const [members, setMembers] = useState<IMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
    const [showArchived, setShowArchived] = useState(false);
    // The dashboard opens on the campaign in progress (2027 for now)
    const [year, setYear] = useState(() => String(campaignYearOf(new Date())));
    const [todayOnly, setTodayOnly] = useState(false);
    const [years, setYears] = useState<number[]>([]);
    const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0, today: 0 });
    const [selectedMember, setSelectedMember] = useState<IMember | null>(null);
    const [editing, setEditing] = useState<IMember | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewType, setPreviewType] = useState<'image' | 'pdf' | null>(null);

    const router = useRouter();

    const fetchMembers = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/members?q=${search}&status=${statusFilter}&page=${page}&limit=10&archived=${showArchived}&year=${year}&today=${todayOnly}`);
            if (!res.ok) {
                if (res.status === 401) {
                    router.push('/admin/login');
                    return;
                }
                throw new Error('فشل جلب البيانات');
            }
            const data = await res.json();
            setMembers(data.members);
            setYears(data.years);
            setCounts(data.counts);
            setTotalPages(data.pagination.pages);
        } catch (error: unknown) {
            if (error instanceof Error) toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, page, statusFilter, showArchived, year, todayOnly]);

    const handleDelete = async (id: string, name: string) => {
        const result = await MySwal.fire({
            title: 'هل أنت متأكد؟',
            text: `تريد حذف العضو ${name}؟`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#e11d48',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذفه!',
            cancelButtonText: 'إلغاء',
            reverseButtons: true,
            customClass: {
                popup: 'rounded-[2rem] font-tajawal',
                confirmButton: 'rounded-xl px-6 py-2.5 font-bold',
                cancelButton: 'rounded-xl px-6 py-2.5 font-bold'
            }
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch(`/api/admin/members/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('فشل الحذف');

            toast.success('تم الحذف بنجاح');
            fetchMembers();
        } catch (error: unknown) {
            if (error instanceof Error) toast.error(error.message);
        }
    };

    const handleArchiveAll = async () => {
        const archived = !showArchived;
        const result = await MySwal.fire({
            title: archived ? 'أرشفة جميع الترشيحات الحالية؟' : 'استرجاع جميع الترشيحات المؤرشفة؟',
            text: archived ? 'لن يتم حذف أي ملف، ويمكنك استرجاعها من الأرشيف.' : 'ستعود هذه الملفات إلى القائمة الحالية.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: archived ? 'نعم، أرشفها' : 'نعم، استرجعها',
            cancelButtonText: 'إلغاء',
            reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        try {
            const res = await fetch('/api/admin/members/archive', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ archived }),
            });
            if (!res.ok) throw new Error('حدث خطأ أثناء الأرشفة');
            const { count } = await res.json();

            toast.success(`${archived ? 'تمت أرشفة' : 'تم استرجاع'} ${count} ملف`);
            setPage(1);
            fetchMembers();
        } catch (error: unknown) {
            if (error instanceof Error) toast.error(error.message);
        }
    };

    const handleStatusUpdate = async (id: string, newStatus: 'approved' | 'rejected') => {
        try {
            const res = await fetch(`/api/admin/members/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            if (!res.ok) throw new Error('فشل تحديث الحالة');

            toast.success(newStatus === 'approved' ? 'تمت الموافقة بنجاح' : 'تم الرفض بنجاح');
            fetchMembers();
        } catch (error: unknown) {
            if (error instanceof Error) toast.error(error.message);
        }
    };

    const handlePrintView = (member: IMember) => {
        setSelectedMember(member);
    };

    const openPreview = (url: string, type: 'image' | 'pdf') => {
        setPreviewUrl(url);
        setPreviewType(type);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Professional Greeting & Date */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mb-1">مرحباً بك مجدداً، أيها المشرف</h2>
                    <p className="text-slate-500 font-bold text-xs sm:text-sm active:text-blue-600 transition-colors cursor-default">
                        إليك نظرة شاملة على نشاط المركز.
                    </p>
                </div>
                <div className="flex items-center gap-2.5 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 self-start">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">التاريخ الحالي</span>
                        <span className="text-[10px] sm:text-xs font-black text-slate-900">{new Date().toLocaleDateString('ar-MA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                </div>
            </div>

            {/* Stats Overview Engine */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'إجمالي الأعضاء', value: counts.all, color: 'blue', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
                    { label: 'طلب قيد الانتظار', value: counts.pending, color: 'amber', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
                    { label: 'عضو مقبول', value: counts.approved, color: 'emerald', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
                    { label: 'طلب مرفوض', value: counts.rejected, color: 'rose', icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' },
                    { label: 'تسجيلات اليوم', value: counts.today, color: 'indigo', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' }
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        // The last card filters the list to today's registrations
                        {...(i === 4 && { role: 'button', tabIndex: 0, 'aria-pressed': todayOnly, onClick: () => { setTodayOnly(!todayOnly); setPage(1); }, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') { setTodayOnly(!todayOnly); setPage(1); } } })}
                        className={`${i === 4 ? 'cursor-pointer' : ''} ${i === 4 && todayOnly ? 'ring-4 ring-indigo-400' : ''} bg-white p-4 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-lg transition-all duration-500`}
                    >
                        <div className={`absolute top-0 left-0 w-1.5 h-full bg-${stat.color}-500 opacity-20 group-hover:opacity-100 transition-opacity`} />
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 group-hover:scale-110 transition-transform duration-500`}>
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                                </svg>
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">{stat.label}</span>
                            <span className="text-2xl font-black text-slate-900">{stat.value}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Members List Section */}
            <div className="bg-white rounded-[1.5rem] sm:rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                {/* Header / Search & Filter */}
                <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-slate-50 flex flex-col xl:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-3 w-full xl:w-auto">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse hidden sm:block"></div>
                        <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">قائمة الأعضاء</h3>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-4 w-full xl:w-auto">
                        {/* Current / Archived */}
                        <div className="flex bg-slate-100 p-1 rounded-2xl w-full md:w-auto">
                            {[
                                { archived: false, label: 'الحالية' },
                                { archived: true, label: 'الأرشيف' }
                            ].map((tab) => (
                                <button
                                    key={tab.label}
                                    onClick={() => { setShowArchived(tab.archived); setYear(''); setPage(1); }}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black whitespace-nowrap flex-1 md:flex-initial transition-all ${!year && showArchived === tab.archived
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <select
                            aria-label="السنة"
                            value={year}
                            onChange={(e) => { setYear(e.target.value); setPage(1); }}
                            className="w-full md:w-auto px-4 py-2 rounded-xl text-xs font-black bg-slate-100 text-slate-700 cursor-pointer focus:ring-2 focus:ring-blue-500/30 outline-none"
                        >
                            <option value="">كل السنوات</option>
                            {years.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        {!year && (
                            <button
                                onClick={handleArchiveAll}
                                className="w-full md:w-auto px-4 py-2 rounded-xl text-[10px] font-black whitespace-nowrap bg-slate-900 text-white hover:bg-black transition-all"
                            >
                                {showArchived ? 'استرجاع الكل' : 'أرشفة الكل'}
                            </button>
                        )}

                        {/* Status Filter Tabs */}
                        <div className="flex bg-slate-100 p-1 rounded-2xl w-full md:w-auto overflow-x-auto no-scrollbar">
                            {[
                                { id: 'all', label: 'الكل' },
                                { id: 'pending', label: 'في الانتظار' },
                                { id: 'approved', label: 'مقبول' },
                                { id: 'rejected', label: 'مرفوض' }
                            ].map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => { setStatusFilter(tab.id as 'all' | 'pending' | 'approved' | 'rejected'); setPage(1); }}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap flex-1 md:flex-initial ${statusFilter === tab.id
                                        ? 'bg-white text-blue-600 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-900'
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        <div className="relative w-full md:w-72 lg:w-80 group">
                            <input
                                type="text"
                                placeholder="ابحث عن عضو..."
                                className="w-full pr-10 pl-3 py-2 bg-slate-50 border-2 border-transparent rounded-xl focus:bg-white focus:border-blue-500/20 focus:ring-4 focus:ring-blue-500/5 transition-all text-sm font-bold text-slate-900 placeholder-slate-400 shadow-inner"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            />
                            <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="w-full">
                    {loading ? (
                        <div className="min-h-[400px] flex flex-col items-center justify-center py-20 sm:py-32 text-center">
                            <div className="inline-block relative">
                                <div className="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-[6px] border-blue-600/10 border-t-blue-600"></div>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-2 h-2 bg-blue-600 rounded-full animate-ping"></div>
                                </div>
                            </div>
                            <p className="mt-6 text-slate-400 font-black uppercase tracking-widest text-[10px]">جاري جلب البيانات</p>
                        </div>
                    ) : members.length === 0 ? (
                        <div className="min-h-[400px] flex flex-col items-center justify-center py-20 sm:py-32 text-center px-6">
                            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                                <svg className="w-10 h-10 sm:w-12 sm:h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                            </div>
                            <p className="text-slate-500 font-black text-lg sm:text-xl mb-4">لا توجد نتائج مطابقة</p>
                            <button onClick={() => setSearch('')} className="px-6 py-2 bg-blue-50 text-blue-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all">إعادة تعيين البحث</button>
                        </div>
                    ) : (
                        <>
                            {/* Desktop View Table */}
                            <div className="hidden lg:block overflow-x-auto">
                                <table className="w-full text-right border-collapse">
                                    <thead>
                                        <tr className="bg-slate-50/30 border-b border-slate-100">
                                            <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">المعلومات الشخصية</th>
                                            <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">المؤهلات</th>
                                            <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">الوضع المهني</th>
                                            <th className="px-6 py-4 text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">الوثائق</th>
                                            <th className="px-6 py-4 text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">الحالة</th>
                                            <th className="px-6 py-4 text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">الإجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-50">
                                        {members.map((member, i) => (
                                            <motion.tr
                                                key={member._id as unknown as string}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className="group hover:bg-blue-50/40 transition-all duration-300 cursor-default"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-4">
                                                        <div className="relative shrink-0">
                                                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 group-hover:scale-110 transition-transform duration-500 shadow-inner overflow-hidden relative border-2 border-transparent group-hover:border-blue-500/20">
                                                                {member.photoUrl ? (
                                                                    <Image src={member.photoUrl} alt="" fill className="object-cover" unoptimized />
                                                                ) : (
                                                                    member.fullNameFrench.charAt(0)
                                                                )}
                                                            </div>
                                                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-[2px] border-white shadow-sm ${member.status === 'approved' ? 'bg-emerald-500' :
                                                                member.status === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
                                                                }`} />
                                                        </div>
                                                        <div>
                                                            <div className="text-base font-black text-slate-900 mb-0.5 tracking-tight group-hover:text-blue-600 transition-colors uppercase">{member.fullNameArabic}</div>
                                                            <div className="text-[9px] text-slate-400 font-black flex items-center gap-1.5 uppercase tracking-widest leading-none mb-1 mt-1">
                                                                <span>{member.fullNameFrench}</span>
                                                                <span className="w-1 h-1 rounded-full bg-slate-200" />
                                                                <span className="text-slate-500">{member.cni}</span>
                                                            </div>
                                                            <div dir="ltr" className="text-[10px] font-black text-indigo-600 tracking-widest text-right select-all">{member.resultCode}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-black text-slate-900 mb-1">{member.educationLevel}</div>
                                                    {member.team && <div className="text-[10px] font-bold text-slate-500 mb-1">{member.team}</div>}
                                                    <div className="inline-flex px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-black uppercase tracking-widest">{member.specialization}</div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {member.employed ? (
                                                        <div className="flex flex-col">
                                                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
                                                                <span className="w-1 h-1 rounded-full bg-emerald-500" />
                                                                موظف
                                                            </span>
                                                            <span className="text-[9px] px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-lg font-black border border-emerald-100 self-start uppercase">{member.sector}</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-300 italic font-bold uppercase tracking-widest">غير موظف</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-2">
                                                        {member.photoUrl && (
                                                            <button onClick={() => openPreview(member.photoUrl, 'image')} className="p-2.5 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm" title="الصورة">
                                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                                </svg>
                                                            </button>
                                                        )}
                                                        {member.cinPdfUrl && (
                                                            <button onClick={() => openPreview(member.cinPdfUrl, 'pdf')} className="p-2.5 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-600 hover:text-white transition-all shadow-sm" title="البطاقة (PDF)">
                                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                                </svg>
                                                            </button>
                                                        )}
                                                        {[
                                                            { title: 'طلب الانتساب', short: 'طلب', url: member.requestLetterUrl },
                                                            { title: 'السيرة الذاتية', short: 'CV', url: member.cvUrl },
                                                            { title: 'الدبلوم أو شهادة متابعة الدراسة', short: 'دبلوم', url: member.diplomaUrl },
                                                        ].map((doc) => doc.url && (
                                                            <button key={doc.title} onClick={() => openPreview(doc.url as string, 'pdf')} className="px-2.5 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black hover:bg-indigo-600 hover:text-white transition-all shadow-sm" title={doc.title}>
                                                                {doc.short}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <div className={`inline-flex px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter border
                                                        ${member.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                            member.status === 'rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                                'bg-amber-50 text-amber-600 border-amber-100'}`}
                                                    >
                                                        {member.status === 'approved' ? 'مقبول' :
                                                            member.status === 'rejected' ? 'مرفوض' : 'في الانتظار'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {member.status === 'pending' && (
                                                            <div className="flex gap-1.5 ml-2 pl-2 border-r border-slate-100">
                                                                <button onClick={() => handleStatusUpdate(member._id as unknown as string, 'approved')} className="p-2 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all" title="قبول">
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                                    </svg>
                                                                </button>
                                                                <button onClick={() => handleStatusUpdate(member._id as unknown as string, 'rejected')} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all" title="رفض">
                                                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        )}
                                                        <button onClick={() => handlePrintView(member)} className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-900 hover:text-white transition-all" title="مشاهدة">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                            </svg>
                                                        </button>
                                                        <button onClick={() => setEditing(member)} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all" title="تعديل" aria-label="تعديل">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                        </button>
                                                        <button onClick={() => handleDelete(member._id as unknown as string, member.fullNameArabic)} className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all" title="حذف">
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Mobile View Cards */}
                            <div className="lg:hidden divide-y divide-slate-100">
                                {members.map((member, i) => (
                                    <motion.div
                                        key={member._id as unknown as string}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: i * 0.05 }}
                                        className="p-5 flex flex-col gap-4"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="relative shrink-0">
                                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 shadow-inner overflow-hidden relative">
                                                    {member.photoUrl ? (
                                                        <Image src={member.photoUrl} alt="" fill className="object-cover" unoptimized />
                                                    ) : (
                                                        member.fullNameFrench.charAt(0)
                                                    )}
                                                </div>
                                                <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-[3px] border-white shadow-sm ${member.status === 'approved' ? 'bg-emerald-500' :
                                                    member.status === 'rejected' ? 'bg-rose-500' : 'bg-amber-500'
                                                    }`} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="text-lg font-black text-slate-900 mb-0.5 tracking-tight truncate uppercase leading-tight">{member.fullNameArabic}</div>
                                                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none mb-1">{member.fullNameFrench}</div>
                                                <div dir="ltr" className="text-[10px] font-black text-indigo-600 tracking-widest text-right select-all mb-1">{member.resultCode}</div>
                                                <div className="text-[10px] text-blue-500/70 font-black lowercase tracking-wider leading-none truncate">{member.email}</div>
                                            </div>
                                            <div className={`shrink-0 px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-tighter border
                                                ${member.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    member.status === 'rejected' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                                        'bg-amber-50 text-amber-600 border-amber-100'}`}
                                            >
                                                {member.status === 'approved' ? 'مقبول' :
                                                    member.status === 'rejected' ? 'مرفوض' : 'متظر'}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/50">
                                                <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1">المؤهل</p>
                                                <p className="text-[10px] font-black text-slate-800 line-clamp-1">{member.educationLevel}</p>
                                            </div>
                                            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/50">
                                                <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1">التخصص</p>
                                                <p className="text-[10px] font-black text-slate-800 line-clamp-1">{member.specialization}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-4 mt-1">
                                            <div className="flex gap-2">
                                                {member.photoUrl && (
                                                    <button onClick={() => openPreview(member.photoUrl, 'image')} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100">
                                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                    </button>
                                                )}
                                                {member.cinPdfUrl && (
                                                    <button onClick={() => openPreview(member.cinPdfUrl, 'pdf')} className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center border border-rose-100">
                                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handlePrintView(member)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">التفاصيل</button>
                                                {member.status === 'pending' && (
                                                    <>
                                                        <button onClick={() => handleStatusUpdate(member._id as unknown as string, 'approved')} className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200">
                                                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                            </svg>
                                                        </button>
                                                    </>
                                                )}
                                                <button onClick={() => setEditing(member)} className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center border border-blue-100" aria-label="تعديل">
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                </button>
                                                <button onClick={() => handleDelete(member._id as unknown as string, member.fullNameArabic)} className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center border border-rose-100">
                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Pagination UI */}
                {!loading && totalPages > 1 && (
                    <div className="px-5 sm:px-6 py-4 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">الصفحة</span>
                            <div className="px-2 py-0.5 bg-white rounded-md border border-slate-200 shadow-sm text-xs font-black text-blue-600">
                                {page} <span className="text-slate-300 mx-0.5">/</span> {totalPages}
                            </div>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <button
                                disabled={page === 1}
                                onClick={() => setPage(p => p - 1)}
                                className="flex-1 sm:flex-initial px-6 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-all font-tajawal"
                            >
                                السابق
                            </button>
                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage(p => p + 1)}
                                className="flex-1 sm:flex-initial px-8 py-2 bg-slate-900 border border-transparent rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-white hover:bg-black disabled:opacity-40 transition-all shadow-lg font-tajawal"
                            >
                                التالي
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Preview Modal */}
            <AnimatePresence>
                {selectedMember && (
                    <CandidateCard
                        member={selectedMember}
                        onClose={() => setSelectedMember(null)}
                        onStatusUpdate={(id, newStatus) => {
                            handleStatusUpdate(id, newStatus);
                            setSelectedMember(prev => prev ? ({ ...prev, status: newStatus } as IMember) : null);
                        }}
                    />
                )}
            </AnimatePresence>

            {editing && (
                <EditMemberModal member={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); fetchMembers(); }} />
            )}

            {/* Document Preview Modal */}
            <AnimatePresence>
                {previewUrl && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 sm:p-6 lg:p-12"
                        onClick={() => setPreviewUrl(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-5xl h-[85vh] flex flex-col"
                        >
                            <div className="flex items-center justify-between p-4 border-b border-slate-100 shrink-0">
                                <h3 className="font-bold text-slate-800 text-lg">معاينة الوثيقة</h3>
                                <div className="flex items-center gap-2">
                                    <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors" title="فتح في علامة تبويب جديدة">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </a>
                                    <button onClick={() => setPreviewUrl(null)} className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-colors">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <div className="flex-1 overflow-auto bg-slate-50/50 p-4 flex items-center justify-center relative">
                                {previewType === 'image' ? (
                                    <Image src={previewUrl} alt="Document Preview" fill className="object-contain" unoptimized />
                                ) : (
                                    <iframe src={`${previewUrl}#view=FitH`} className="w-full h-full rounded-xl border border-slate-200 bg-white" title="PDF Preview" />
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
