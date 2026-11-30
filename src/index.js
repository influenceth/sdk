import Logistics from './lib/logistics.js';
import ColonizationMission from './lib/colonizationMission.js';
import MissionObservation from './lib/missionObservation.js';
import Constants from './constants.js';

import Claim from './lib/claim.js';
import Mining from './lib/mining.js';
import PrivateData from './lib/privateData.js';
import Prospecting from './lib/prospecting.js';
import Assets from './lib/assets.js';
import Authorization from './lib/authorization.js';
import Asteroid from './lib/asteroid.js';
import Building from './lib/building.js';
import BuildingModule from './lib/buildingModule.js';
import Crew from './lib/crew.js';
import Crewmate from './lib/crewmate.js';
import Delivery from './lib/delivery.js';
import Deposit from './lib/deposit.js';
import Dock from './lib/dock.js';
import DryDock from './lib/dryDock.js';
import Entity from './lib/entity.js';
import Exchange from './lib/exchange.js';
import Extractor from './lib/extractor.js';
import Inventory from './lib/inventory.js';
import Lot from './lib/lot.js';
import Mission from './lib/mission.js';
import Name from './lib/name.js';
import Order from './lib/order.js';
import Permission from './lib/permission.js';
import * as Planet from './lib/planet.js';
import Process from './lib/process.js';
import Processor from './lib/processor.js';
import Product from './lib/product.js';
import RandomEvent from './lib/randomEvent.js';
import Ship from './lib/ship.js';
import Station from './lib/station.js';
import StarterMission from './lib/starterMission.js';
import System from './lib/system.js';

import AdalianOrbit from './utils/AdalianOrbit.js';
import Address from './utils/address.js';
import Encryption from './utils/encryption.js';
import Fixed from './utils/fixed.js';
import Merkle from './utils/MerkleTree.js';
import ProductionJSON from './utils/ProductionJSON.js';
import Simplex from './utils/simplex.js';
import Time from './utils/Time.js';

import ethereumAddresses from './contracts/ethereum_addresses.json' with { type: 'json' };
import ethereumContracts from './contracts/ethereum_abis.json' with { type: 'json' };
import starknetAddresses from './contracts/starknet_addresses.json' with { type: 'json' };
import starknetContracts from './contracts/starknet_abis.json' with { type: 'json' };

(async function () {
  const isNode = typeof process !== 'undefined' && !!process?.versions?.node;
  if (isNode && !globalThis.crypto) {
    const { webcrypto } = await import('crypto');
    if (webcrypto) {
      globalThis.crypto = webcrypto;
    }
  }
})();

// Utility libs
export {
  AdalianOrbit,
  Address,
  Encryption,
  Fixed,
  Merkle,
  ProductionJSON,
  Simplex,
  Time
};

// Game asset libs
export {
  Claim,
  Mining,
  PrivateData,
  Prospecting,
  Assets,
  Authorization,
  Asteroid,
  Building,
  BuildingModule,
  Crew,
  Crewmate,
  Delivery,
  Entity,
  Deposit,
  Dock,
  DryDock,
  Exchange,
  Extractor,
  Inventory,
  Logistics,
  Lot,
  Mission,
  MissionObservation,
  ColonizationMission,
  Name,
  Order,
  Permission,
  Planet,
  Process,
  Processor,
  Product,
  RandomEvent,
  Ship,
  Station,
  StarterMission,
  System
};

// Contract ABIs
export { ethereumAddresses, ethereumContracts, starknetAddresses, starknetContracts };

export const ADALIA_MASS = Constants.ADALIA_MASS;
export const GM_ADALIA = Constants.GM_ADALIA;
export const SIMPLEX_POLY_FIT = Constants.SIMPLEX_POLY_FIT;

export { default as SourceAllocation } from './lib/sourceAllocation.js';
