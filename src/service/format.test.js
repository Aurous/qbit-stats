import { objectToMap } from './format';

test('turns a keyed object into a list with ids', () => {
    expect(objectToMap({ a: { name: 'one' }, b: { name: 'two' } })).toEqual([
        { id: 'a', name: 'one' },
        { id: 'b', name: 'two' },
    ]);
});

test('the key wins over an id already on the value', () => {
    expect(objectToMap({ a: { id: 'other' } })).toEqual([{ id: 'a' }]);
});

test.each([undefined, null, {}])('%p gives an empty list', (value) => {
    expect(objectToMap(value)).toEqual([]);
});
