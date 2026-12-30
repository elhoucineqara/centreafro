import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';

// Archives every current candidate, or restores every archived one. Nothing is deleted.
export async function POST(req: NextRequest) {
    try {
        const { archived } = await req.json();
        if (typeof archived !== 'boolean') {
            return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
        }

        await dbConnect();
        const result = await Member.updateMany(
            { archived: archived ? { $ne: true } : true },
            { $set: { archived } }
        );

        return NextResponse.json({ success: true, count: result.modifiedCount }, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ أثناء الأرشفة' }, { status: 500 });
    }
}
