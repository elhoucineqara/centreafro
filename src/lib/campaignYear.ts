// Registrations made in December belong to the following year's campaign
export function campaignYearOf(date: Date) {
    return date.getUTCMonth() === 11 ? date.getUTCFullYear() + 1 : date.getUTCFullYear();
}

// Records saved before the "year" field existed are filed under their registration year
export function campaignYearFilter(year: number) {
    return {
        $or: [
            { year },
            { year: null, createdAt: { $gte: new Date(Date.UTC(year, 0, 1)), $lt: new Date(Date.UTC(year + 1, 0, 1)) } },
        ],
    };
}
