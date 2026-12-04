import { expect } from 'chai';
import { CallData } from 'starknet';
import BuildingModule from '../../src/lib/buildingModule.js';
import SourceAllocation from '../../src/lib/sourceAllocation.js';
import System from '../../src/lib/system.js';
import MODULE_MANIFEST from '../../src/contracts/buildingModules/manifest.json' with { type: 'json' };
import INVENTORY_MANIFEST from '../../src/contracts/inventory/manifest.json' with { type: 'json' };
import PROSPECTING_MANIFEST from '../../src/contracts/prospecting/gameplay-manifest.json' with { type: 'json' };
import ABIS from '../../src/contracts/buildingModules/contracts.json' with { type: 'json' };

const source = (id, amount) => ({ inventory: { label: 5, id }, slot: 2, items: [{ product: 1, amount }] });
const crew = { label: 1, id: 1 };
const building = { label: 5, id: 6 };
const context = { caller: '0x123', now: 100, payment_to: '0x0', payment_amount: 0 };
const decimal = values => values.map(value => BigInt(value).toString());

describe('Building module and multi-source contract bindings', () => {
  it('coordinates shared class hashes across all three feature bundles', () => {
    for (const bundle of [INVENTORY_MANIFEST, PROSPECTING_MANIFEST]) {
      for (const [name, descriptor] of Object.entries(bundle.contracts)) {
        if (name === 'ProspectingVerifier') continue;
        expect(descriptor.classHash, name).to.equal(MODULE_MANIFEST.contracts[name].classHash);
        expect(descriptor.artifactSha256, name).to.equal(MODULE_MANIFEST.contracts[name].artifactSha256);
      }
    }
  });
  it('serializes every source through the generated ABI, including a single source', () => {
    for (const sources of [[source(3, 10)], [source(3, 4), source(4, 6)]]) {
      const input = { building, slot: 2, module_type: 306, sources, caller_crew: crew };
      const expected = new CallData(ABIS.ModuleInstallStart).compile('run', { ...input, context });
      expect(decimal(System.formatSystemCalldata('ModuleInstallStart', input))).to.deep.equal(decimal(expected.slice(0, -4)));
      const process = { processor: building, processor_slot: 1, process: 23, target_output: 2, recipes: 1,
        sources, destination: building, destination_slot: 2, caller_crew: crew };
      const abiProcess = new CallData(ABIS.ProcessProductsStart).compile('run', { ...process, recipes: { mag: 2n ** 32n, sign: false }, context });
      expect(decimal(System.formatSystemCalldata('ProcessProductsStart', process))).to.deep.equal(decimal(abiProcess.slice(0, -4)));
    }
  });
  it('rejects duplicate sources and incorrect totals before a call is signed', () => {
    expect(() => SourceAllocation.validate([source(3, 4), source(3, 6)])).to.throw('Duplicate source');
    expect(() => SourceAllocation.validate([source(3, 9)], [{ product: 1, amount: 10 }])).to.throw('totals');
    expect(() => SourceAllocation.validate([source(3, 0)])).to.throw();
    expect(() => SourceAllocation.validate([source(3, Number.MAX_SAFE_INTEGER + 1)])).to.throw();
    expect(SourceAllocation.validate([source(3, 4), source(4, 6)], [{ product: 1, amount: 10 }])).to.have.length(2);
    expect(() => System.formatSystemCalldata('ModuleInstallStart', { building, slot: 2, module_type: 306,
      sources: [source(3, 4), source(3, 6)], caller_crew: crew })).to.throw('Duplicate source');
  });
  it('keeps parallel readiness separate from summed approval and crew scheduling', () => {
    const result = SourceAllocation.getTiming({ now: 100, crewReadyAt: 150, crewTravel: 70,
      sources: [{ handlingDelay: 50, travel: 10 }, { handlingDelay: 20, travel: 30 }] });
    expect(result).to.deep.equal({ actionStart: 150n, lastArrival: 210n, workStart: 220n, travelDelay: 70n, approvalDelay: 70n });
  });
  it('decodes effective virtual slots and pending installation without inventing paid credit', () => {
    const state = BuildingModule.decodeState([18, 1, 2, 302, 1, 0, 0, 0, 1, 213, 11, 0, 7, 2, 306, 1000, 500, 250000, 1], 3);
    expect(state.enabled).to.equal(true);
    expect(state.layout.modules[0]).to.include({ type: 'REFINERY_EFFICIENCY', virtual: true, slot: 1 });
    expect(BuildingModule.getRecovery(state.layout.modules[0])).to.deep.equal({});
    expect(state.pending).to.include({ operationId: 7n, type: 'REFINERY_CHANGEOVER', arrivalTime: 500n });
    expect(state.pending.materials).to.deep.equal({ 213: 11 });
    expect(BuildingModule.getRecovery({ ...state.pending, virtual: false })).to.deep.equal({ 213: 8 });
    expect(BuildingModule.getMaterialsSlot(2)).to.equal(18);
    expect(BuildingModule.getCapabilities({ buildingType: 3, layout: state.layout }).setupDivisor).to.equal(1);
    expect(BuildingModule.decodeState([9, 1, 2, 0, 0, 0, 0, 0, 0, 1], 3).layout.modules).to.have.length(0);
  });
  it('rejects unsupported module IDs and invalid material inventories', () => {
    expect(() => BuildingModule.decodeState([9, 1, 2, 9999, 0, 0, 0, 0, 0, 1], 3)).to.throw('Unsupported');
    expect(() => BuildingModule.decodeState([9, 1, 2, 302, 2, 0, 0, 0, 0, 1], 3)).to.throw('provenance');
    expect(Object.keys(BuildingModule.IDS)).to.have.length(22);
    for (const key of Object.keys(BuildingModule.TYPES)) expect(BuildingModule.getTypeId(key)).to.be.a('number');
  });
});
