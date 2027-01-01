import { randomInt } from 'crypto';

// No 0/O or 1/I/L, so a code copied by hand cannot be misread
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export function generateResultCode() {
    const part = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
    return `AF-${part()}-${part()}`;
}

// Accepts the code typed in lower case, with or without the prefix and dashes
export function normalizeResultCode(input: string) {
    const chars = input.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AF(?=.{8}$)/, '');
    return chars.length === 8 ? `AF-${chars.slice(0, 4)}-${chars.slice(4)}` : null;
}
