import { shortString } from 'starknet';
import Inventory from './inventory.js';

const COEFFICIENT = 240n * 60n * 60n;
const MAX_TOTAL = 2n ** 50n - 1n;
const MAX_FINISH = 2n ** 36n - 1n;

const integer = (value, name) => {
  if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new RangeError(`${name} must be a safe integer or bigint`);
  const result = BigInt(value);
  if (result < 0n) throw new RangeError(`${name} must be nonnegative`);
  return result;
};
const max = (a, b) => a > b ? a : b;
const excess = (amount, capacity) => max(0n, amount - capacity);
const ceilDiv = (value, divisor) => value / divisor + (value % divisor === 0n ? 0n : 1n);

function getDimensionWork ({ before, after, capacity, coefficient = COEFFICIENT }) {
  const a = integer(before, 'before');
  const b = integer(after, 'after');
  const c = integer(capacity, 'capacity');
  const k = integer(coefficient, 'coefficient');
  if (c > 2n ** 64n - 1n || k > 2n ** 64n - 1n) throw new RangeError('logistics parameter exceeded');
  if (c === 0n) throw new RangeError('zero logistics capacity');
  if (a > MAX_TOTAL || b > MAX_TOTAL) throw new RangeError('logistics total exceeded');
  const x = excess(a, c) ** 3n;
  const y = excess(b, c) ** 3n;
  const work = ceilDiv((x > y ? x - y : y - x) * k, 3n * c ** 3n);
  if (work > MAX_FINISH) throw new RangeError('handling duration exceeded');
  return work;
}

function getHandlingWork ({ before, after, capacity, coefficient = COEFFICIENT }) {
  return max(
    getDimensionWork({ before: before.mass, after: after.mass, capacity: capacity.mass, coefficient }),
    getDimensionWork({ before: before.volume, after: after.volume, capacity: capacity.volume, coefficient })
  );
}

function getSchedule ({ now, readyAt = 0n, work }) {
  const committedAt = integer(now, 'now');
  const handlingStart = max(committedAt, integer(readyAt, 'readyAt'));
  const ownWork = integer(work, 'work');
  const handlingReadyAt = handlingStart + ownWork;
  if (handlingReadyAt > MAX_FINISH) throw new RangeError('logistics finish exceeded');
  return {
    handlingStart,
    handlingReadyAt,
    work: ownWork,
    queuedWait: handlingStart - committedAt,
    delay: handlingReadyAt - committedAt
  };
}

function getProjectedOccupancy ({ inventory, logistics = {} }) {
  return {
    mass: integer(inventory.mass ?? 0, 'mass') + integer(logistics.incomingMass ?? 0, 'incomingMass') +
      integer(logistics.escrowMass ?? 0, 'escrowMass'),
    volume: integer(inventory.volume ?? 0, 'volume') + integer(logistics.incomingVolume ?? 0, 'incomingVolume') +
      integer(logistics.escrowVolume ?? 0, 'escrowVolume')
  };
}

function getQuote ({ inventory, logistics = {}, capacity, contents, direction, now, coefficient = COEFFICIENT }) {
  if (!['incoming', 'outgoing'].includes(direction)) throw new RangeError('invalid logistics direction');
  const before = getProjectedOccupancy({ inventory, logistics });
  const sign = direction === 'incoming' ? 1n : -1n;
  const after = {
    mass: before.mass + sign * integer(contents.mass, 'contents.mass'),
    volume: before.volume + sign * integer(contents.volume, 'contents.volume')
  };
  const work = getHandlingWork({ before, after, capacity, coefficient });
  return { ...getSchedule({ now, readyAt: logistics.handlingReadyAt ?? 0n, work }), before, after };
}

function getReturnCompletion ({ now, outwardCompletion, returnTravel, originDelay }) {
  const finish = max(integer(now, 'now'), integer(outwardCompletion, 'outwardCompletion')) +
    integer(returnTravel, 'returnTravel') + integer(originDelay, 'originDelay');
  if (finish > MAX_FINISH) throw new RangeError('logistics finish exceeded');
  return finish;
}

function isFlightReady ({ inventory, logistics = {}, capacity, now }) {
  return integer(inventory.mass, 'mass') <= integer(capacity.mass, 'capacity.mass') &&
    integer(inventory.volume, 'volume') <= integer(capacity.volume, 'capacity.volume') &&
    integer(inventory.reservedMass ?? 0, 'reservedMass') === 0n &&
    integer(inventory.reservedVolume ?? 0, 'reservedVolume') === 0n &&
    integer(logistics.openBuyOrders ?? 0, 'openBuyOrders') === 0n &&
    integer(logistics.incomingOperations ?? 0, 'incomingOperations') === 0n &&
    integer(logistics.escrowMass ?? 0, 'escrowMass') === 0n &&
    integer(logistics.escrowVolume ?? 0, 'escrowVolume') === 0n &&
    integer(logistics.handlingReadyAt ?? 0, 'handlingReadyAt') <= integer(now, 'now');
}

function getCapacity ({ inventoryType, bonuses }) {
  const type = Inventory.getType(inventoryType, { mass: bonuses?.mass ?? 1, volume: bonuses?.volume ?? 1 });
  if (!type) throw new RangeError('invalid inventory type');
  return {
    mass: type.massConstraint === Infinity ? MAX_TOTAL : integer(type.massConstraint, 'mass capacity'),
    volume: type.volumeConstraint === Infinity ? MAX_TOTAL : integer(type.volumeConstraint, 'volume capacity')
  };
}

function getCalls ({ dispatcher, calls, maxDelay }) {
  if (!Array.isArray(calls) || calls.length === 0) throw new TypeError('logistics calls required');
  const contractAddress = integer(dispatcher, 'dispatcher');
  if (contractAddress === 0n || contractAddress >= 2n ** 251n) throw new RangeError('invalid dispatcher');
  const limit = integer(maxDelay, 'maxDelay');
  if (limit > MAX_FINISH) throw new RangeError('logistics limit exceeded');
  const call = (name, data) => ({
    contractAddress: `0x${contractAddress.toString(16)}`,
    entrypoint: 'run_system',
    calldata: [shortString.encodeShortString(name), String(data.length), ...data.map(String)]
  });
  return [call('BeginLogistics', [limit]), ...calls, call('EndLogistics', [])];
}

function getEffectiveLastFed ({ lastFed, pendingFood, now }) {
  if (pendingFood && integer(now, 'now') < integer(pendingFood.effectiveAt, 'effectiveAt')) {
    return integer(pendingFood.previousLastFed, 'previousLastFed');
  }
  return integer(lastFed, 'lastFed');
}

function requiresConfirmation (delay) {
  return integer(delay, 'delay') >= 3600n;
}

function getDeliveryAccountingVersion ({ deliveryId, cutoverDeliveryId, enabled }) {
  if (typeof enabled !== 'boolean') throw new TypeError('enabled must be boolean');
  const id = integer(deliveryId, 'deliveryId');
  const cutover = integer(cutoverDeliveryId, 'cutoverDeliveryId');
  if (id === 0n) throw new RangeError('invalid delivery ID');
  return enabled && id > cutover ? 2 : 1;
}

function getDeliveryDestination (delivery) {
  return Number(delivery.status) === 5
    ? { entity: delivery.origin, slot: delivery.originSlot }
    : { entity: delivery.dest, slot: delivery.destSlot };
}

function getConfigurationCall ({ dispatcher }) {
  return {
    contractAddress: dispatcher,
    entrypoint: 'run_system',
    calldata: [shortString.encodeShortString('ReadInventoryConfiguration'), '0']
  };
}

function getAccountingCall ({ dispatcher, component, path }) {
  if (!['Order', 'Processor', 'Extractor'].includes(component)) throw new RangeError('unsupported accounting scope');
  const data = [shortString.encodeShortString(component), String(path.length), ...path.map(value => integer(value, 'path').toString())];
  return {
    contractAddress: dispatcher,
    entrypoint: 'run_system',
    calldata: [shortString.encodeShortString('ReadLogisticsAccounting'), String(data.length), ...data]
  };
}

function decodeConfiguration (result) {
  if (!Array.isArray(result) || result.length !== 5 || integer(result[0], 'frame') !== 4n) {
    throw new RangeError('invalid inventory configuration response');
  }
  const flag = integer(result[1], 'enabled');
  if (flag > 1n) throw new RangeError('invalid inventory activation flag');
  return {
    enabled: flag === 1n,
    cutoverDeliveryId: integer(result[2], 'cutoverDeliveryId'),
    coefficient: integer(result[3], 'coefficient'),
    latestDeliveryId: integer(result[4], 'latestDeliveryId')
  };
}

function decodeAccounting (result) {
  if (!Array.isArray(result) || result.length !== 2 || integer(result[0], 'frame') !== 1n) {
    throw new RangeError('invalid inventory accounting response');
  }
  const flag = integer(result[1], 'accounting flag');
  if (flag > 1n) throw new RangeError('invalid inventory accounting flag');
  return flag === 1n ? 2 : 1;
}

function createClient ({ dispatcher, provider }) {
  return {
    configuration: async () => decodeConfiguration(await provider.callContract(getConfigurationCall({ dispatcher }))),
    accounting: async (component, path) => decodeAccounting(await provider.callContract(getAccountingCall({ dispatcher, component, path })))
  };
}

export default {
  COEFFICIENT,
  MAX_TOTAL,
  MAX_FINISH,
  getDimensionWork,
  getHandlingWork,
  getSchedule,
  getProjectedOccupancy,
  getQuote,
  getReturnCompletion,
  isFlightReady,
  getCapacity,
  getCalls,
  getEffectiveLastFed,
  requiresConfirmation,
  getDeliveryAccountingVersion,
  getDeliveryDestination,
  getConfigurationCall,
  getAccountingCall,
  decodeConfiguration,
  decodeAccounting,
  createClient
};
