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
        const filter: { $or?: Array<{ [key: string]: { $regex: string; $options: string } }>; status?: string; archived: true | { $ne: true } } = {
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

        if (status !== 'all') {
            filter.status = status;
        }

        // Kept apart from "filter" because the search already uses $or
        const fullFilter = year ? { $and: [filter, campaignYearFilter(year)] } : filter;

        // Years present in the current list or in the archive, newest first
        const years = await Member.aggregate<{ _id: number }>([
            { $match: { archived: filter.archived } },
            { $group: { _id: { $ifNull: ['$year', { $year: '$createdAt' }] } } },
            { $sort: { _id: -1 } },
        ]);

        const members = await Member.find(fullFilter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Member.countDocuments(fullFilter);

        return NextResponse.json({
            members,
            years: years.map((y) => y._id),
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
