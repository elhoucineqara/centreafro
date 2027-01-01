'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { IMember } from '@/models/Member';
import { TEAMS } from '@/lib/registration';

const TEXT_FIELDS = [
    { key: 'fullNameArabic', label: 'الاسم الكامل بالعربية' },
    { key: 'fullNameFrench', label: 'الاسم الكامل بالفرنسية' },
    { key: 'cni', label: 'رقم البطاقة الوطنية' },
    { key: 'phone', label: 'الهاتف' },
    { key: 'email', label: 'البريد الإلكتروني' },
    { key: 'birthDate', label: 'تاريخ الازدياد' },
    { key: 'city', label: 'المدينة' },
    { key: 'address', label: 'العنوان' },
    { key: 'specialization', label: 'التخصص' },
] as const;

const input = 'w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none';

export default function EditMemberModal({ member, onClose, onSaved }: { member: IMember; onClose: () => void; onSaved: () => void }) {
    const [form, setForm] = useState({
        fullNameArabic: member.fullNameArabic || '',
        fullNameFrench: member.fullNameFrench || '',
        cni: member.cni || '',
        phone: member.phone || '',
        email: member.email || '',
        birthDate: member.birthDate ? String(member.birthDate).slice(0, 10) : '',
        city: member.city || '',
        address: member.address || '',
        specialization: member.specialization || '',
        educationLevel: member.educationLevel || '',
        employed: !!member.employed,
        sector: member.sector || '',
        team: member.team || '',
        status: member.status,
        archived: !!member.archived,
    });
    const [saving, setSaving] = useState(false);
    const set = (key: keyof typeof form, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

    const save = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/members/${member._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'فشل حفظ التعديلات');
            toast.success('تم حفظ التعديلات');
            onSaved();
        } catch (error: unknown) {
            if (error instanceof Error) toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    // Older records may hold a value that is no longer in the list: keep it selectable
    const select = (key: 'educationLevel' | 'sector' | 'team', label: string, options: string[]) => (
        <label className="block text-xs font-black text-slate-500">
            {label}
            <select value={form[key]} onChange={(e) => set(key, e.target.value)} className={`${input} mt-1`}>
                <option value="">—</option>
                {(form[key] && !options.includes(form[key]) ? [form[key], ...options] : options).map((o) => (
                    <option key={o} value={o}>{o}</option>
                ))}
            </select>
        </label>
    );

    return (
        <div role="dialog" aria-modal="true" aria-label="تعديل بيانات المترشح" className="!mt-0 fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <form onSubmit={save} className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4">
                <h3 className="text-lg font-black text-slate-900">تعديل بيانات المترشح</h3>
                <div className="grid sm:grid-cols-2 gap-3">
                    {TEXT_FIELDS.map(({ key, label }) => (
                        <label key={key} className="block text-xs font-black text-slate-500">
                            {label}
                            <input type={key === 'birthDate' ? 'date' : 'text'} required value={form[key]} onChange={(e) => set(key, e.target.value)} className={`${input} mt-1`} />
                        </label>
                    ))}
                    {select('educationLevel', 'المستوى الدراسي', ['حاصل على شهادة جامعية', 'في طور الدراسة الجامعية'])}
                    {select('team', 'الفريق البحثي', TEAMS)}
                    <label className="block text-xs font-black text-slate-500">
                        الوضعية المهنية
                        <select value={form.employed ? 'yes' : 'no'} onChange={(e) => set('employed', e.target.value === 'yes')} className={`${input} mt-1`}>
                            <option value="yes">موظف</option>
                            <option value="no">غير موظف</option>
                        </select>
                    </label>
                    {form.employed && select('sector', 'القطاع', ['القطاع العام', 'القطاع الخاص'])}
                    <label className="block text-xs font-black text-slate-500">
                        الحالة
                        <select value={form.status} onChange={(e) => set('status', e.target.value)} className={`${input} mt-1`}>
                            <option value="pending">في الانتظار</option>
                            <option value="approved">مقبول</option>
                            <option value="rejected">مرفوض</option>
                        </select>
                    </label>
                </div>
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
                    <input type="checkbox" checked={form.archived} onChange={(e) => set('archived', e.target.checked)} className="w-4 h-4" />
                    ملف مؤرشف
                </label>
                <div className="flex gap-3 justify-end">
                    <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-black">إلغاء</button>
                    <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-black disabled:opacity-50">{saving ? 'جاري الحفظ…' : 'حفظ'}</button>
                </div>
            </form>
        </div>
    );
}
