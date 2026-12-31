// { hash: { name } } -> [{ name, id: hash }]
const objectToMap = (object) =>
  Object.entries(object || {}).map(([id, value]) => ({ ...value, id }));

export { objectToMap };
