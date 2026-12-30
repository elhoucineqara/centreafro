import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Member from '@/models/Member';
import { campaignYearFilter } from '@/lib/campaignYear';

export async function GET(req: NextRequest) {
    try {
        await dbConnect();

        const searchParams = req.nextUrl.searchParams;
        const query = searchParams.get('q') || '';
        const status = searchParams.get('status') || 'all';
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');

        const archived = searchParams.get('archived') === 'true';

        // Records created before archiving existed have no "archived" field
        const filter: { $or?: Array<{ [key: string]: { $regex: string; $options: string } }>; archived: true | { $ne: true } } = {
            archived: archived ? true : { $ne: true },
        };
        if (query) {
            filter.$or = [
                { fullNameArabic: { $regex: query, $options: 'i' } },
                { fullNameFrench: { $regex: query, $options: 'i' } },
                { cni: { $regex: query, $options: 'i' } },
            ];
        }

        const year = parseInt(searchParams.get('year') || '');

        // A selected year shows all of its records, archived or not
        const scope = year
            ? { $and: [filter.$or ? { $or: filter.$or } : {}, campaignYearFilter(year)] }
            : { ...filter };
        const fullFilter = status !== 'all' ? { ...scope, status } : scope;

        // 2026 and 2027 are always offered, plus any other year found in the records
        const found = await Member.aggregate<{ _id: number }>([
            { $group: { _id: { $ifNull: ['$year', { $year: '$createdAt' }] } } },
        ]);
        const years = Array.from(new Set([2026, 2027, ...found.map((y) => y._id)])).sort((a, b) => b - a);

        // Totals for the cards, over every page
        const [all, pending, approved, rejected] = await Promise.all([
            Member.countDocuments(scope),
            Member.countDocuments({ ...scope, status: 'pending' }),
            Member.countDocuments({ ...scope, status: 'approved' }),
            Member.countDocuments({ ...scope, status: 'rejected' }),
        ]);

        const members = await Member.find(fullFilter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Member.countDocuments(fullFilter);

        return NextResponse.json({
            members,
            years,
            counts: { all, pending, approved, rejected },
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit),
            },
        }, { status: 200 });
    } catch {
        return NextResponse.json({ error: 'حدث خطأ في جلب البيانات' }, { status: 500 });
    }
}
