import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';

// The only fields the dashboard may change
const TEXT_FIELDS = ['fullNameArabic', 'fullNameFrench', 'cni', 'phone', 'email', 'birthDate', 'city', 'address', 'specialization', 'educationLevel'];
const OPTIONAL_FIELDS = ['sector', 'team'];
const BOOLEAN_FIELDS = ['employed', 'archived'];

export async function DELETE(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();
        const { id } = params;

        const deletedMember = await Member.findByIdAndDelete(id);

        if (!deletedMember) {
            return NextResponse.json({ error: 'لم يتم العثور على العضو' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'تم حذف العضو بنجاح' }, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ أثناء الحذف' }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();
        const { id } = params;
        const body = await req.json();
        const changes: Record<string, string | boolean> = {};

        for (const key of [...TEXT_FIELDS, ...OPTIONAL_FIELDS]) {
            if (body[key] === undefined) continue;
            const value = typeof body[key] === 'string' ? body[key].trim() : null;
            if (value === null || (!value && TEXT_FIELDS.includes(key))) {
                return NextResponse.json({ error: 'الرجاء التأكد من صحة البيانات المدخلة' }, { status: 400 });
            }
            changes[key] = key === 'cni' ? value.toUpperCase() : value;
        }
        for (const key of BOOLEAN_FIELDS) {
            if (typeof body[key] === 'boolean') changes[key] = body[key];
        }
        if (body.status !== undefined) {
            if (!['approved', 'rejected', 'pending'].includes(body.status)) {
                return NextResponse.json({ error: 'حالة غير صالحة' }, { status: 400 });
            }
            changes.status = body.status;
        }
        if (Object.keys(changes).length === 0) {
            return NextResponse.json({ error: 'لا توجد تعديلات' }, { status: 400 });
        }

        const updatedMember = await Member.findByIdAndUpdate(
            id,
            changes,
            { returnDocument: 'after', runValidators: true }
        );

        if (!updatedMember) {
            return NextResponse.json({ error: 'لم يتم العثور على العضو' }, { status: 404 });
        }

        return NextResponse.json({ success: true, member: updatedMember }, { status: 200 });
    } catch (err: unknown) {
        const error = err as { code?: number; name?: string };
        if (error.code === 11000) {
            return NextResponse.json({ error: 'رقم بطاقة التعريف الوطنية مسجل مسبقاً' }, { status: 400 });
        }
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return NextResponse.json({ error: 'الرجاء التأكد من صحة البيانات المدخلة' }, { status: 400 });
        }
        return NextResponse.json({ error: 'حدث خطأ أثناء تحديث الحالة' }, { status: 500 });
    }
}
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await dbConnect();
        const { id } = params;

        const member = await Member.findById(id);

        if (!member) {
            return NextResponse.json({ error: 'لم يتم العثور على العضو' }, { status: 404 });
        }

        return NextResponse.json(member, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ أثناء جلب البيانات' }, { status: 500 });
    }
}
