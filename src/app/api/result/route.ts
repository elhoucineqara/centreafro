import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';
import { normalizeResultCode } from '@/lib/resultCode';
import { RESULTS_LATER_MESSAGE, resultsOpen } from '@/lib/registration';

export const dynamic = 'force-dynamic';

export async function GET() {
    return NextResponse.json({ open: resultsOpen() });
}

export async function POST(req: NextRequest) {
    try {
        if (!resultsOpen()) {
            return NextResponse.json({ error: RESULTS_LATER_MESSAGE }, { status: 403 });
        }

        const body = await req.json().catch(() => null);
        const code = typeof body?.code === 'string' ? normalizeResultCode(body.code) : null;
        if (!code) {
            return NextResponse.json({ error: 'الرمز غير صحيح' }, { status: 400 });
        }

        await dbConnect();
        // Only what the candidate needs: never documents or contact details
        const member = await Member.findOne({ resultCode: code }).select('fullNameArabic status team');
        if (!member) {
            return NextResponse.json({ error: 'لا يوجد ملف بهذا الرمز' }, { status: 404 });
        }

        return NextResponse.json(
            { name: member.fullNameArabic, status: member.status, team: member.team || null },
            { headers: { 'Cache-Control': 'private, no-store' } }
        );
    } catch {
        return NextResponse.json({ error: 'حدث خطأ، يرجى المحاولة لاحقاً' }, { status: 500 });
    }
}
