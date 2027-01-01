export const TEAMS = [
    'الدراسات القانونية والسياسية والدولية',
    'الدراسات الاقتصادية والتدبيرية',
    'الدراسات الاجتماعية والنفسية',
    'الدراسات التاريخية والمجالية',
    'الدراسات البيئية والتنمية المستدامة',
    'الدراسات الاستراتيجية والرقمية',
];

// 1 January to 1 February 2027 inclusive, Morocco time (UTC+1)
const OPENS_AT = Date.parse('2027-01-01T00:00:00+01:00');
const CLOSES_AT = Date.parse('2027-02-02T00:00:00+01:00');

export function registrationState(now = Date.now()): 'before' | 'open' | 'closed' {
    if (now < OPENS_AT) return 'before';
    return now < CLOSES_AT ? 'open' : 'closed';
}

export const CLOSED_MESSAGES = {
    before: 'يفتح باب التسجيل يوم 1 يناير 2027',
    closed: 'انتهت فترة التسجيل يوم 1 فبراير 2027',
};

// The hosting platform refuses requests above 4.5 MB
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const TOO_LARGE_MESSAGE = 'مجموع حجم الملفات يجب ألا يتجاوز 4 ميغابايت';

export const PHOTO_TYPES: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

// Results can be looked up only once the registration period is over
export const RESULTS_LATER_MESSAGE = 'تظهر النتائج بعد انتهاء فترة التسجيل، ابتداءً من 2 فبراير 2027';

export function resultsOpen(now = Date.now()) {
    return registrationState(now) === 'closed';
}
