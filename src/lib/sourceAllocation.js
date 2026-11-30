import { toUnsignedBigInt } from '../utils/integer.js';

const MAX_SOURCES = 8;
const MAX_INPUTS = 12;
const positive = (value, bits) => {
  const number = toUnsignedBigInt(value, bits);
  if (number === 0n) throw new RangeError('Expected a positive allocation value');
  return number;
};
const items = (entries) => {
  if (!Array.isArray(entries) || !entries.length || entries.length > MAX_INPUTS) throw new RangeError('Invalid allocation products');
  const products = new Set();
  return entries.map(item => {
    const product = positive(item.product, 32);
    if (products.has(product)) throw new RangeError('Duplicate allocation product');
    products.add(product);
    return { product, amount: positive(item.amount, 32) };
  });
};

function validate (sources, requirements) {
  if (!Array.isArray(sources) || !sources.length || sources.length > MAX_SOURCES) throw new RangeError('Invalid source count');
  const keys = new Set();
  const totals = new Map();
  const result = sources.map(source => {
    const label = Number(positive(source.inventory.label, 16));
    if (![5, 6].includes(label)) throw new RangeError('Source must be a building or ship');
    const id = positive(source.inventory.id, 64);
    const slot = positive(source.slot, 8);
    const key = `${label}:${id}:${slot}`;
    if (keys.has(key)) throw new RangeError('Duplicate source inventory');
    keys.add(key);
    const contents = items(source.items);
    for (const item of contents) totals.set(item.product, (totals.get(item.product) ?? 0n) + item.amount);
    return { inventory: { label, id }, slot, items: contents };
  });
  if (requirements !== undefined) {
    const expected = items(requirements);
    if (totals.size !== expected.length || expected.some(item => totals.get(item.product) !== item.amount)) {
      throw new RangeError('Source totals do not match recipe requirements');
    }
  }
  return result;
}

function format (source) {
  const normalized = validate([source])[0];
  return [normalized.inventory.label, normalized.inventory.id, normalized.slot, normalized.items.length,
    ...normalized.items.flatMap(item => [item.product, item.amount])];
}

// Handling is booked at submission under the existing inventory convention.
// Parallel elapsed time and the aggregate transaction approval are distinct.
function getTiming ({ now, crewReadyAt, crewTravel, sources }) {
  if (!Array.isArray(sources) || !sources.length || sources.length > MAX_SOURCES) throw new RangeError('Invalid source count');
  const uint = value => toUnsignedBigInt(value, 64);
  const maximum = (a, b) => a > b ? a : b;
  const start = maximum(uint(now), uint(crewReadyAt));
  let lastArrival = start;
  let travelDelay = uint(crewTravel);
  let approvalDelay = 0n;
  for (const source of sources) {
    const handling = uint(source.handlingDelay);
    const travel = uint(source.travel);
    lastArrival = maximum(lastArrival, start + handling + travel);
    travelDelay = maximum(travelDelay, travel);
    approvalDelay += handling;
  }
  return { actionStart: start, lastArrival, workStart: maximum(start + uint(crewTravel), lastArrival), travelDelay, approvalDelay };
}

export default { MAX_SOURCES, MAX_INPUTS, validate, format, getTiming };
