import System from './system.js';
import IDS from './buildingModules/ids.json' with { type: 'json' };
import Building from './building.js';
import Inventory from './inventory.js';
import Process from './process.js';
import Processor from './processor.js';
import { Fixed64ONE as Q } from '../utils/fixed.js';
import { toUnsignedBigInt } from '../utils/integer.js';
import { buildings, modules } from './buildingModules/config.js';

const LAYOUT_VERSION = 1;
const KINDS = Object.freeze({ CAPACITY: 1, EFFICIENCY: 2, LINE: 3, ASSEMBLY_LINE: 4, DRY_DOCK: 5, CHANGEOVER: 6, TRAFFIC_CONTROL: 7, COMMUNAL_FACILITIES: 8 });
const DECONSTRUCTION_PENALTY_FIXED64 = Q / 4n;
const ceilDiv = (a, b) => (a + b - 1n) / b;
const positive = (value, bits = 64) => {
  const n = toUnsignedBigInt(value, bits);
  if (n === 0n) throw new RangeError('Expected a positive integer');
  return n;
};
const freeze = (value) => {
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') freeze(child);
  }
  return Object.freeze(value);
};
const BUILDINGS = freeze(buildings);
const TYPES = freeze(Object.fromEntries(Object.entries(modules).map(([name, type]) => [name, {
  ...type,
  get inputs () { return Process.TYPES[type.processType].inputs; },
  get installationTime () { return Process.TYPES[type.processType].setupTime; }
}])));
const MATERIALS_SLOT_OFFSET = 16;
const isMaterialsSlot = slot => Number.isInteger(slot) && slot > MATERIALS_SLOT_OFFSET && slot <= MATERIALS_SLOT_OFFSET + 5;
const getMaterialsSlot = slot => {
  const value = Number(positive(slot, 32));
  if (value > 5) throw new RangeError('Invalid module slot');
  return MATERIALS_SLOT_OFFSET + value;
};

const getBuilding = (buildingType) => {
  const type = Number(toUnsignedBigInt(buildingType, 32));
  if (!BUILDINGS[type]) throw new RangeError('Invalid modular building type');
  return BUILDINGS[type];
};
const getType = (type) => {
  if (!Object.hasOwn(TYPES, type)) throw new RangeError('Invalid building module type');
  return TYPES[type];
};
const getConstructionType = (buildingType) => {
  getBuilding(buildingType);
  return Building.getConstructionType(buildingType);
};

// Eligibility comes from cutover provenance, not the building's current status.
const getInitialLayout = (buildingType, { legacyEligible } = {}) => {
  const building = getBuilding(buildingType);
  if (typeof legacyEligible !== 'boolean') throw new TypeError('Explicit legacy eligibility is required');
  return {
    version: LAYOUT_VERSION,
    buildingType: Number(buildingType),
    modules: legacyEligible
      ? Array.from({ length: building.restorationCount }, (_, i) => ({
        slot: i + 1, type: building.restorationModule, virtual: true
      }))
      : []
  };
};

const getLayout = ({ buildingType, layout, legacyEligible }) => {
  const building = getBuilding(buildingType);
  const current = layout ?? getInitialLayout(buildingType, { legacyEligible });
  if (current.version !== LAYOUT_VERSION || current.buildingType !== Number(buildingType)) {
    throw new RangeError('Layout version or building type mismatch');
  }
  if (!Array.isArray(current.modules) || current.modules.length > building.slots) {
    throw new RangeError('Invalid module layout');
  }
  const slots = new Set();
  const counts = new Map();
  let virtualCount = 0;
  const installed = current.modules.map(module => {
    const slot = Number(positive(module.slot, 32));
    if (slot > building.slots || slots.has(slot)) throw new RangeError('Invalid or duplicate module slot');
    slots.add(slot);
    const type = getType(module.type);
    if (!type.buildingTypes.includes(Number(buildingType))) throw new RangeError('Module is incompatible with this building');
    const count = (counts.get(module.type) ?? 0) + 1;
    if (count > type.max) throw new RangeError('Module copy limit exceeded');
    counts.set(module.type, count);
    if (typeof module.virtual !== 'boolean') throw new TypeError('Module provenance is required');
    if (module.virtual) {
      virtualCount++;
      if (module.type !== building.restorationModule || virtualCount > building.restorationCount) {
        throw new RangeError('Invalid virtual restoration module');
      }
    }
    return { slot, type: module.type, virtual: module.virtual, ...(module.materials && { materials: { ...module.materials } }) };
  });
  return { version: LAYOUT_VERSION, buildingType: Number(buildingType), modules: installed.sort((a, b) => a.slot - b.slot) };
};

const storageTypes = {
  [Building.IDS.WAREHOUSE]: Inventory.IDS.WAREHOUSE_PRIMARY,
  [Building.IDS.TANK_FARM]: Inventory.IDS.TANK_FARM_PRIMARY
};

/** Resolve installed equipment only. Pending installations confer no capability. */
const getCapabilities = (options) => {
  const layout = getLayout(options);
  const building = getBuilding(layout.buildingType);
  const counts = {};
  for (const module of layout.modules) {
    const { kind } = getType(module.type);
    counts[kind] = (counts[kind] ?? 0) + 1;
  }
  const rate = building.rates[counts.EFFICIENCY ?? 0];
  const result = {
    layout,
    moduleSlots: building.slots,
    freeSlots: Array.from({ length: building.slots }, (_, i) => i + 1).filter(slot => !layout.modules.some(m => m.slot === slot)),
    productionRate: { numerator: rate[0], denominator: rate[1] },
    setupDivisor: counts.CHANGEOVER ? 2 : 1,
    processorSlots: Object.fromEntries(building.processorTypes.map(type => [type, [1]])),
    extractorSlots: layout.buildingType === Building.IDS.EXTRACTOR ? [1] : [],
    inventories: {}
  };
  for (const module of layout.modules) {
    const { kind } = getType(module.type);
    // Slot-derived equipment IDs preserve gaps when another module is removed.
    const equipmentSlot = module.slot + 1;
    if (kind === 'LINE') {
      if (layout.buildingType === Building.IDS.EXTRACTOR) result.extractorSlots.push(equipmentSlot);
      else result.processorSlots[building.processorTypes[0]].push(equipmentSlot);
    }
    if (kind === 'ASSEMBLY_LINE') result.processorSlots[Processor.IDS.SHIPYARD].push(equipmentSlot);
    if (kind === 'DRY_DOCK') result.processorSlots[Processor.IDS.DRY_DOCK].push(equipmentSlot);
  }
  if (storageTypes[layout.buildingType]) {
    const increments = { [layout.buildingType]: 1 };
    for (const module of layout.modules) {
      const { hostType } = getType(module.type);
      increments[hostType] = (increments[hostType] ?? 0) + 1;
    }
    for (const [host, count] of Object.entries(increments)) {
      const inventoryType = storageTypes[host];
      const original = Inventory.TYPES[inventoryType];
      // Key by inventory type, not array position; cross-storage never merges masks.
      result.inventories[inventoryType] = {
        inventoryType,
        massConstraint: original.massConstraint / 2 * count,
        volumeConstraint: original.volumeConstraint / 2 * count,
        productConstraints: original.productConstraints === null ? null : { ...original.productConstraints }
      };
    }
  }
  if (layout.buildingType === Building.IDS.SPACEPORT) {
    result.dock = { capacity: 10 * (1 + (counts.CAPACITY ?? 0)), delayMultiplier: counts.TRAFFIC_CONTROL ? 0.5 : 1 };
  }
  if (layout.buildingType === Building.IDS.MARKETPLACE) result.exchange = { productCapacity: 5 * (1 + (counts.CAPACITY ?? 0)) };
  if (layout.buildingType === Building.IDS.HABITAT) {
    result.station = { capacity: 250 * (1 + (counts.CAPACITY ?? 0)), crowdingThreshold: counts.COMMUNAL_FACILITIES ? 0.75 : 0.5 };
  }
  return result;
};

/** Apply the ratio once to the combined crew/resource Q32 bonus, including mining. */
const getEffectiveBonus = (options, bonusFixed64 = Q) => {
  const capabilities = getCapabilities(options);
  if (!capabilities.extractorSlots.length && !Object.keys(capabilities.processorSlots).length) {
    throw new RangeError('Building has no production capability');
  }
  const { numerator, denominator } = capabilities.productionRate;
  const result = positive(bonusFixed64) * BigInt(numerator) / BigInt(denominator);
  return positive(result);
};

const getProductionTime = ({ processId, recipesFixed64 = Q, bonusFixed64 = Q, timeAcceleration = 24, ...options }) => {
  const capabilities = getCapabilities(options);
  const recipe = Process.TYPES[Number(toUnsignedBigInt(processId, 32))];
  if (!recipe || !capabilities.processorSlots[recipe.processorType]) throw new RangeError('Process is incompatible with this building');
  const bonus = getEffectiveBonus(options, bonusFixed64);
  const acceleration = positive(timeAcceleration, 32);
  const count = positive(recipesFixed64);
  const quantity = recipe.batched ? ceilDiv(count, Q) * Q : count;
  const denominator = acceleration * bonus;
  const setupQ = BigInt(recipe.setupTime) * Q * Q / denominator / BigInt(capabilities.setupDivisor);
  const setup = ceilDiv(setupQ, Q);
  const processing = ceilDiv(quantity * BigInt(Math.round(recipe.recipeTime * 1000)), denominator * 1000n);
  return { setup, processing, total: setup + processing };
};

const getInstallationQuote = ({ moduleType, slot, bonusFixed64 = Q, timeAcceleration = 24, ...options }) => {
  const layout = getLayout(options);
  const module = { type: moduleType, slot: Number(positive(slot, 32)), virtual: false };
  getLayout({ buildingType: layout.buildingType, layout: { ...layout, modules: [...layout.modules, module] } });
  const recipe = getType(moduleType);
  const duration = ceilDiv(BigInt(recipe.installationTime) * Q, positive(bonusFixed64) * positive(timeAcceleration, 32));
  return { module: { ...module, materials: { ...recipe.inputs } }, requirements: recipe.inputs, duration };
};

/** Recovery uses the actual contents of the locked material inventory, never the current recipe. */
const getRecovery = (module, { bonusFixed64 = Q } = {}) => {
  if (typeof module.virtual !== 'boolean') throw new TypeError('Installed module provenance is required');
  if (module.virtual) return {};
  if (!module.materials || typeof module.materials !== 'object') throw new TypeError('Stored module materials are required');
  const lossFraction = DECONSTRUCTION_PENALTY_FIXED64 * Q / positive(bonusFixed64);
  if (lossFraction > Q) throw new RangeError('Recovery penalty exceeds paid materials');
  return Object.fromEntries(Object.entries(module.materials).map(([id, amount]) => {
    positive(id, 32);
    const paid = positive(amount, 32);
    return [id, Number(paid - ceilDiv(paid * lossFraction, Q))];
  }));
};

const getTypeId = type => { getType(type); return IDS[type]; };
const getReadCall = ({ dispatcher, building }) => System.getRunSystemCall('ReadBuildingModules', { building }, dispatcher);

function decodeState (response, buildingType) {
  const values = response.map(value => toUnsignedBigInt(value, 252));
  let cursor = 0;
  const take = () => {
    if (cursor >= values.length) throw new RangeError('Truncated building module state');
    return values[cursor++];
  };
  if (take() !== BigInt(values.length - 1)) throw new RangeError('Invalid module response frame');
  const flag = take();
  if (flag > 1n) throw new RangeError('Invalid module enabled flag');
  const count = Number(take());
  if (count !== getBuilding(buildingType).slots) throw new RangeError('Invalid module slot count');
  const modules = [];
  const materialSlots = {};
  for (let slot = 1; slot <= count; slot++) {
    const id = take(); const virtual = take();
    const itemCount = Number(take());
    const materials = {};
    if (itemCount > 12) throw new RangeError('Invalid module material count');
    for (let i = 0; i < itemCount; i++) {
      const product = Number(positive(take(), 32));
      const amount = Number(positive(take(), 32));
      if (Object.hasOwn(materials, product)) throw new RangeError('Duplicate module material');
      materials[product] = amount;
    }
    materialSlots[slot] = materials;
    if (virtual > 1n) throw new RangeError('Invalid module provenance');
    if (id === 0n) {
      if (virtual !== 0n) throw new RangeError('Invalid empty module');
      continue;
    }
    const type = Object.keys(IDS).find(key => BigInt(IDS[key]) === id);
    if (!type) throw new RangeError('Unsupported module type');
    modules.push({ slot, type, virtual: virtual === 1n, materials });
  }
  const option = take();
  let pending = null;
  if (option === 0n) {
    const operationId = take(); const slot = take(); const id = take();
    const type = Object.keys(IDS).find(key => BigInt(IDS[key]) === id);
    if (!type || operationId === 0n || slot === 0n || slot > BigInt(count)) throw new RangeError('Invalid pending module');
    pending = {
      operationId,
      slot: Number(slot),
      type,
      materials: materialSlots[Number(slot)],
      finishTime: take(),
      arrivalTime: take(),
      asteroid: take(),
      lot: take()
    };
  } else if (option !== 1n) throw new RangeError('Invalid pending option');
  if (cursor !== values.length) throw new RangeError('Trailing module state');
  return { enabled: flag === 1n, layout: getLayout({ buildingType, layout: { version: LAYOUT_VERSION, buildingType: Number(buildingType), modules } }), pending };
}

export default {
  IDS: Object.freeze(IDS),
  KINDS,
  getTypeId,
  getReadCall,
  decodeState,
  LAYOUT_VERSION,
  getMaterialsSlot,
  isMaterialsSlot,
  DECONSTRUCTION_PENALTY_FIXED64,
  BUILDINGS,
  TYPES,
  getType,
  getConstructionType,
  getInitialLayout,
  getLayout,
  getCapabilities,
  getEffectiveBonus,
  getProductionTime,
  getInstallationQuote,
  getRecovery
};
