import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';
import { campaignYearFilter } from '@/lib/campaignYear';

// Archives the current candidates, or restores the archived ones, optionally for one year only. Nothing is deleted.
export async function POST(req: NextRequest) {
    try {
        const { archived, year } = await req.json();
        if (typeof archived !== 'boolean' || (year != null && !Number.isInteger(year))) {
            return NextResponse.json({ error: 'طلب غير صالح' }, { status: 400 });
        }

        await dbConnect();
        const result = await Member.updateMany(
            {
                archived: archived ? { $ne: true } : true,
                ...(year != null ? campaignYearFilter(year) : {}),
            },
            { $set: { archived } }
        );

        return NextResponse.json({ success: true, count: result.modifiedCount }, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ أثناء الأرشفة' }, { status: 500 });
    }
}
