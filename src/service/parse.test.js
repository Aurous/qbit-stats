import parse from './parse';

describe('convert', () => {
    test.each([
        [0, '0 B'],
        [0.5, '0.5 B'],
        [1, '1 B'],
        [1023, '1023 B'],
        [1024, '1 KB'],
        [1536, '1.5 KB'],
        [1024 ** 2 - 1, '1 MB'],
        [5.25 * 1024 ** 3, '5.25 GB'],
        [1024 ** 4, '1 TB'],
        [1024 ** 9, '1024 YB'],
        ['2048', '2 KB'],
    ])('%p bytes -> %p', (value, expected) => {
        expect(parse(value).convert()).toBe(expected);
    });

    test.each([undefined, null, NaN, Infinity, 'abc', -5])('%p -> 0 B', (value) => {
        expect(parse(value).convert()).toBe('0 B');
    });
});

test('live adds a per-second suffix', () => {
    expect(parse(1536).live()).toBe('1.5 KB/s');
    expect(parse(undefined).live()).toBe('0 B/s');
});

test('round uses fixed decimals and treats bad ratios as zero', () => {
    expect(parse(1.236).round()).toBe('1.24');
    expect(parse(2).round(1)).toBe('2.0');
    expect(parse(0 / 0).round()).toBe('0.00');
    expect(parse(5 / 0).round()).toBe('0.00');
});

test('toMB keeps fractions so slow transfers are not shown as 1 MB', () => {
    expect(parse(1024 * 1024).toMB()).toBe(1);
    expect(parse(512 * 1024).toMB()).toBe(0.5);
    expect(parse(undefined).toMB()).toBe(0);
});
