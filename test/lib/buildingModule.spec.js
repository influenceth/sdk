import { expect } from 'chai';
import fs from 'node:fs';
import Building from '../../src/lib/building.js';
import BuildingModule from '../../src/lib/buildingModule.js';
import Inventory from '../../src/lib/inventory.js';
import Process from '../../src/lib/process.js';
import Product from '../../src/lib/product.js';
import Processor from '../../src/lib/processor.js';
import { Fixed64ONE as Q } from '../../src/utils/fixed.js';

const fixture = JSON.parse(fs.readFileSync(new URL('../fixtures/buildingModules.v1.json', import.meta.url)));
const options = (buildingType, legacyEligible = false) => ({ buildingType, legacyEligible });
const paid = (type, slot) => ({ type, slot, virtual: false, materials: { ...BuildingModule.getType(type).inputs } });
const configured = (buildingType, modules) => ({
  buildingType,
  layout: { version: BuildingModule.LAYOUT_VERSION, buildingType, modules }
});
const ceil = (a, b) => (a + b - 1n) / b;

const catalogCases = fixture.catalog.map(baseline => ({ baseline, type: Building.IDS[baseline.key] }));
const invalid = [
  ['duplicate slots', [paid('FACTORY_LINE', 1), paid('FACTORY_EFFICIENCY', 1)]],
  ['out of range', [paid('FACTORY_LINE', 3)]],
  ['zero slot', [paid('FACTORY_LINE', 0)]],
  ['fractional slot', [paid('FACTORY_LINE', 1.5)]],
  ['incompatible equipment', [paid('REFINERY_LINE', 1)]],
  ['too many changeovers', [paid('FACTORY_CHANGEOVER', 1), paid('FACTORY_CHANGEOVER', 2)]],
  ['virtual line', [{ ...paid('FACTORY_LINE', 1), virtual: true }]],
  ['extra virtual efficiency', [1, 2].map(slot => ({ ...paid('FACTORY_EFFICIENCY', slot), virtual: true }))],
  ['missing provenance', [{ type: 'FACTORY_LINE', slot: 1 }]],
];

describe('BuildingModule', function () {
  describe('configurable catalog', function () {
    for (const { baseline, type } of catalogCases) {
      it(`matches the finalized ${baseline.key} recipes through the shared process configuration`, function () {
        const construction = BuildingModule.getConstructionType(type);
        expect(construction.requirements).to.deep.equal(baseline.base);
        expect(construction.constructionTime).to.equal(baseline.baseGameSeconds);
        expect(Building.getConstructionType(type).requirements).to.deep.equal(baseline.base);
        expect(Building.getConstructionType(type).constructionTime).to.equal(baseline.baseGameSeconds);
        const definition = BuildingModule.BUILDINGS[type];
        expect(definition.slots).to.equal(baseline.slots);
        for (const module of baseline.modules) {
          const entry = BuildingModule.getType(`${baseline.key}_${module.key}`);
          expect(entry.inputs).to.deep.equal(module.inputs);
          expect(entry.installationTime).to.equal(module.installationGameSeconds);
          expect(entry.max).to.equal(module.max);
          expect(Object.keys(entry.inputs).length).to.be.at.most(12);
          for (const id of Object.keys(entry.inputs)) expect(Product.TYPES[id]).not.to.equal(undefined);
        }
        const restoration = BuildingModule.getType(definition.restorationModule);
        for (const [id, original] of Object.entries(baseline.original.inputs)) {
          expect(construction.requirements[id] + baseline.restorationCount * (restoration.inputs[id] ?? 0)).to.equal(original);
        }
        expect(construction.constructionTime + baseline.restorationCount * restoration.installationTime).to.equal(baseline.original.setupTime);
      });
    }

    it('does not allow callers to mutate published recipe defaults', function () {
      const recipe = BuildingModule.getType('FACTORY_LINE');
      expect(() => { recipe.inputs[Product.IDS.CEMENT] = 1; }).to.throw(TypeError);
      expect(() => { BuildingModule.BUILDINGS[Building.IDS.FACTORY].rates[0][0] = 100; }).to.throw(TypeError);
    });

    it('rejects unknown module types', function () {
      expect(() => BuildingModule.getType('toString')).to.throw();
      expect(() => BuildingModule.getConstructionType(Building.IDS.EMPTY_LOT)).to.throw();
      expect(() => BuildingModule.getConstructionType(1.5)).to.throw();
    });
  });

  describe('legacy and layout resolution', function () {
    it('requires explicit cutover eligibility only for an uninitialized layout', function () {
      expect(() => BuildingModule.getCapabilities({ buildingType: Building.IDS.FACTORY })).to.throw('eligibility');
      const eligible = BuildingModule.getCapabilities(options(Building.IDS.FACTORY, true));
      expect(eligible.layout.modules).to.have.length(1);
      expect(eligible.layout.modules[0].virtual).to.equal(true);
      expect(eligible.productionRate).to.deep.equal({ numerator: 1, denominator: 1 });
      const emptied = { ...eligible.layout, modules: [] };
      const resolved = BuildingModule.getCapabilities({ buildingType: Building.IDS.FACTORY, layout: emptied, legacyEligible: true });
      expect(resolved.layout.modules).to.have.length(0);
      expect(resolved.productionRate).to.deep.equal({ numerator: 1, denominator: 2 });
    });

    it('keeps equipment slots stable after a lower module slot is removed', function () {
      const module = paid('EXTRACTOR_LINE', 2);
      const cap = BuildingModule.getCapabilities(configured(Building.IDS.EXTRACTOR, [module]));
      expect(cap.extractorSlots).to.deep.equal([1, 3]);
      expect(cap.freeSlots).to.deep.equal([1]);
      const factory = BuildingModule.getCapabilities(configured(Building.IDS.FACTORY, [paid('FACTORY_LINE', 2)]));
      expect(factory.processorSlots[Processor.IDS.FACTORY]).to.deep.equal([1, 3]);
    });

    it('keeps shipyard assembly and dry-dock expansion independent', function () {
      const cap = BuildingModule.getCapabilities(configured(Building.IDS.SHIPYARD, [paid('SHIPYARD_DRY_DOCK', 2), paid('SHIPYARD_ASSEMBLY_LINE', 1)]));
      expect(cap.processorSlots[Processor.IDS.SHIPYARD]).to.deep.equal([1, 2]);
      expect(cap.processorSlots[Processor.IDS.DRY_DOCK]).to.deep.equal([1, 3]);
    });

    it('accepts two additional lines, with no hidden efficiency requirement', function () {
      const cap = BuildingModule.getCapabilities(configured(Building.IDS.FACTORY, [paid('FACTORY_LINE', 1), paid('FACTORY_LINE', 2)]));
      expect(cap.processorSlots[Processor.IDS.FACTORY]).to.deep.equal([1, 2, 3]);
      expect(cap.productionRate).to.deep.equal({ numerator: 1, denominator: 2 });
    });

    for (const [name, modules] of invalid) {
      it(`rejects ${name}`, function () {
        expect(() => BuildingModule.getCapabilities(configured(Building.IDS.FACTORY, modules))).to.throw();
      });
    }
    it('rejects a layout belonging to another building or rules version', function () {
      const layout = BuildingModule.getInitialLayout(Building.IDS.FACTORY, { legacyEligible: false });
      expect(() => BuildingModule.getCapabilities({ buildingType: Building.IDS.HABITAT, layout })).to.throw();
      expect(() => BuildingModule.getCapabilities({ buildingType: Building.IDS.FACTORY, layout: { ...layout, version: 2 } })).to.throw();
    });
  });

  describe('storage and civic capabilities', function () {
    it('restores legacy storage capacities and preserves separate cross-storage restrictions', function () {
      for (const [building, inventory] of [[Building.IDS.WAREHOUSE, Inventory.IDS.WAREHOUSE_PRIMARY], [Building.IDS.TANK_FARM, Inventory.IDS.TANK_FARM_PRIMARY]]) {
        const restored = BuildingModule.getCapabilities(options(building, true)).inventories[inventory];
        expect(restored.massConstraint).to.equal(Inventory.TYPES[inventory].massConstraint);
        expect(restored.volumeConstraint).to.equal(Inventory.TYPES[inventory].volumeConstraint);
        expect(restored.productConstraints).to.deep.equal(Inventory.TYPES[inventory].productConstraints);
      }
      const mixed = BuildingModule.getCapabilities(configured(Building.IDS.WAREHOUSE, [paid('TANK_FARM_CAPACITY', 2)]));
      expect(Object.keys(mixed.inventories)).to.have.length(2);
      expect(mixed.inventories[Inventory.IDS.WAREHOUSE_PRIMARY].productConstraints).to.equal(null);
      const tank = mixed.inventories[Inventory.IDS.TANK_FARM_PRIMARY];
      expect(tank.productConstraints).to.deep.equal(Inventory.TYPES[Inventory.IDS.TANK_FARM_PRIMARY].productConstraints);
      expect(tank.massConstraint).to.equal(Inventory.TYPES[Inventory.IDS.TANK_FARM_PRIMARY].massConstraint / 2);
      tank.productConstraints[Product.IDS.CEMENT] = 0;
      expect(Inventory.TYPES[Inventory.IDS.TANK_FARM_PRIMARY].productConstraints).not.to.have.property(String(Product.IDS.CEMENT));
    });

    it('restores civic capacities and adds specialty effects without extra capacity', function () {
      expect(BuildingModule.getCapabilities(options(Building.IDS.SPACEPORT, true)).dock.capacity).to.equal(50);
      expect(BuildingModule.getCapabilities(options(Building.IDS.MARKETPLACE, true)).exchange.productCapacity).to.equal(20);
      expect(BuildingModule.getCapabilities(options(Building.IDS.HABITAT, true)).station.capacity).to.equal(1000);
      const port = BuildingModule.getCapabilities(configured(Building.IDS.SPACEPORT, [paid('SPACEPORT_TRAFFIC_CONTROL', 1)]));
      expect(port.dock).to.deep.equal({ capacity: 10, delayMultiplier: 0.5 });
      const habitat = BuildingModule.getCapabilities(configured(Building.IDS.HABITAT, [paid('HABITAT_COMMUNAL_FACILITIES', 1)]));
      expect(habitat.station).to.deep.equal({ capacity: 250, crowdingThreshold: 0.75 });
    });
  });

  describe('quotes and fixed-point effects', function () {
    it('applies each production ratio once, with exact legacy restoration for arbitrary bonuses', function () {
      for (const baseline of fixture.catalog.filter(b => b.processorTypes !== null)) {
        const type = Building.IDS[baseline.key];
        for (const bonus of [Q / 2n, Q, Q * 5n / 4n, Q + 7n]) {
          expect(BuildingModule.getEffectiveBonus(options(type, true), bonus)).to.equal(bonus);
          const fraction = baseline.thirds ? [2n, 3n] : [1n, 2n];
          expect(BuildingModule.getEffectiveBonus(options(type), bonus)).to.equal(bonus * fraction[0] / fraction[1]);
          const upgraded = configured(type, [1, 2].map(slot => paid(`${baseline.key}_EFFICIENCY`, slot)));
          const second = baseline.thirds ? [7n, 6n] : [5n, 4n];
          expect(BuildingModule.getEffectiveBonus(upgraded, bonus)).to.equal(bonus * second[0] / second[1]);
        }
      }
    });

    it('restores every existing process timing and halves setup only for changeover', function () {
      for (const baseline of fixture.catalog.filter(b => b.processorTypes?.length)) {
        const buildingType = Building.IDS[baseline.key];
        for (const recipe of Object.values(Process.TYPES).filter(p => baseline.processorTypes.includes(p.processorType))) {
          for (const count of [Q, Q * 3n / 2n, Q * 7n]) {
            const bonus = Q * 5n / 4n;
            const quote = BuildingModule.getProductionTime({ ...options(buildingType, true), processId: recipe.i, recipesFixed64: count, bonusFixed64: bonus });
            const amount = recipe.batched ? ceil(count, Q) * Q : count;
            expect(quote.setup).to.equal(ceil(BigInt(recipe.setupTime) * Q * Q / (24n * bonus), Q));
            expect(quote.processing).to.equal(ceil(amount * BigInt(Math.round(recipe.recipeTime * 1000)), 24n * bonus * 1000n));
            const quick = BuildingModule.getProductionTime({
              ...configured(buildingType, [paid(`${baseline.key}_EFFICIENCY`, 1), paid(`${baseline.key}_CHANGEOVER`, 2)]),
              processId: recipe.i,
              recipesFixed64: count,
              bonusFixed64: bonus
            });
            expect(quick.processing).to.equal(quote.processing);
            expect(quick.setup).to.equal(ceil(BigInt(recipe.setupTime) * Q * Q / (24n * bonus) / 2n, Q));
          }
        }
      }
    });

    it('quotes installation without mutating capabilities or the caller layout', function () {
      const config = configured(Building.IDS.FACTORY, []);
      const quote = BuildingModule.getInstallationQuote({ ...config, moduleType: 'FACTORY_LINE', slot: '2' });
      expect(quote.module.slot).to.equal(2);
      expect(quote.duration).to.equal(36n * 3600n);
      expect(config.layout.modules).to.have.length(0);
      expect(BuildingModule.getCapabilities(config).processorSlots[Processor.IDS.FACTORY]).to.deep.equal([1]);
      expect(() => BuildingModule.getInstallationQuote({ ...configured(Building.IDS.FACTORY, [paid('FACTORY_LINE', 2)]), moduleType: 'FACTORY_LINE', slot: 2 })).to.throw();
    });

    it('recovers only paid materials, rounding the per-product loss up', function () {
      const record = paid('REFINERY_CHANGEOVER', 1);
      const recovered = BuildingModule.getRecovery(record);
      expect(recovered[Product.IDS.COMPUTER]).to.equal(8); // 11 - ceil(11 / 4)
      expect(recovered[Product.IDS.PRESSURE_VESSEL]).to.equal(2); // 3 - ceil(3 / 4)
      expect(BuildingModule.getRecovery({ ...record, virtual: true })).to.deep.equal({});
      for (const bonus of [Q, Q * 5n / 4n, Q * 2n]) {
        const lossFraction = (Q / 4n) * Q / bonus;
        const output = BuildingModule.getRecovery(record, { bonusFixed64: bonus });
        for (const [id, amount] of Object.entries(BuildingModule.getType(record.type).inputs)) {
          expect(output[id]).to.equal(amount - Number(ceil(BigInt(amount) * lossFraction, Q)));
        }
      }
      expect(() => BuildingModule.getRecovery({ type: record.type, virtual: false })).to.throw('Stored module materials');
      expect(BuildingModule.getRecovery({ ...record, materials: { [Product.IDS.COMPUTER]: 7 } })).to.deep.equal({ [Product.IDS.COMPUTER]: 5 });
      expect(() => BuildingModule.getRecovery(record, { bonusFixed64: 0n })).to.throw();
      expect(() => BuildingModule.getRecovery(record, { bonusFixed64: Q / 8n })).to.throw();
    });

    it('rejects incompatible processes and unsafe quote inputs', function () {
      const config = options(Building.IDS.FACTORY);
      expect(() => BuildingModule.getEffectiveBonus(options(Building.IDS.WAREHOUSE))).to.throw();
      expect(() => BuildingModule.getProductionTime({ ...config, processId: Process.IDS.WAREHOUSE_CONSTRUCTION })).to.throw();
      const processId = Object.values(Process.TYPES).find(p => p.processorType === Processor.IDS.FACTORY).i;
      for (const invalid of [{ bonusFixed64: 0n }, { timeAcceleration: 0 }, { recipesFixed64: -1n }, { recipesFixed64: Number.MAX_SAFE_INTEGER + 1 }]) {
        expect(() => BuildingModule.getProductionTime({ ...config, processId, ...invalid })).to.throw();
      }
    });
  });
});

describe('Module material inventories', function () {
  it('uses shared configurable processes for every module, without exposing a production processor', function () {
    for (const type of Object.values(BuildingModule.TYPES)) {
      const recipe = Process.TYPES[type.processType];
      expect(recipe.processorType).to.equal(0);
      expect(recipe.inputs).to.deep.equal(type.inputs);
      expect(recipe.setupTime).to.equal(type.installationTime);
    }
  });

  it('keeps construction-site ceilings sufficient for already supplied legacy buildings', function () {
    for (const baseline of fixture.catalog) {
      const buildingType = Building.TYPES[Building.IDS[baseline.key]];
      expect(Inventory.TYPES[buildingType.siteType].productConstraints).to.deep.equal(baseline.original.inputs);
    }
  });
});
