import { readFileSync } from 'node:fs';
import { expect } from 'chai';
import Logistics from '../../src/lib/logistics.js';
import System from '../../src/lib/system.js';
import { shortString } from 'starknet';

describe('Inventory logistics', function () {
  it('matches the agreed calibration and is bidirectional', function () {
    for (const [before, after, expected] of [[900,1000,0],[1150,1250,3528],[1400,1500,17568],[2000,1000,288000]]) {
      for (const [a,b] of [[before,after],[after,before]]) {
        expect(Logistics.getDimensionWork({ before:a, after:b, capacity:1000 })).to.equal(BigInt(expected));
      }
    }
  });
  it('uses the bottleneck and keeps already booked waits below capacity', function () {
    const quote = Logistics.getQuote({ inventory: {mass:100,volume:1400}, contents:{mass:100,volume:100},
      capacity:{mass:1000,volume:1000}, now:1000, direction:'incoming' });
    expect(quote.delay).to.equal(17568n);
    const healthy = Logistics.getQuote({inventory:{mass:0,volume:0},logistics:{handlingReadyAt:2000},
      contents:{mass:1,volume:1},capacity:{mass:1000,volume:1000},now:1000,direction:'incoming'});
    expect(healthy.work).to.equal(0n);
    expect(healthy.delay).to.equal(1000n);
  });
  it('counts committed output and escrow independently of ownership', function () {
    const state = {inventory:{mass:100,volume:100},logistics:{incomingMass:1000,incomingVolume:1000,escrowMass:300,escrowVolume:300}};
    expect(Logistics.getProjectedOccupancy(state)).to.deep.equal({mass:1400n,volume:1400n});
    expect(Logistics.getQuote({...state,contents:{mass:100,volume:100},capacity:{mass:1000,volume:1000},direction:'incoming',now:0}).work).to.equal(17568n);
  });
  it('does not discount work by partitioning and rejects integer/packing overflow', function () {
    let split = 0n;
    for(let before=1000;before<1500;before++) split += Logistics.getDimensionWork({before,after:before+1,capacity:1000});
    const batch=Logistics.getDimensionWork({before:1000,after:1500,capacity:1000});
    expect(split>=batch && split<batch+500n).to.equal(true);
    expect(()=>Logistics.getDimensionWork({before:0,after:Number.MAX_SAFE_INTEGER+1,capacity:1})).to.throw(RangeError);
    expect(()=>Logistics.getDimensionWork({before:0,after:2n**50n,capacity:1})).to.throw(RangeError);
    expect(()=>Logistics.getDimensionWork({before:0,after:1,capacity:0})).to.throw(RangeError);
  });
  it('keeps an entire outward commitment before the return and unloading', function () {
    expect(Logistics.getReturnCompletion({now:100,outwardCompletion:1000,returnTravel:100,originDelay:200})).to.equal(1300n);
    expect(Logistics.getReturnCompletion({now:2000,outwardCompletion:1000,returnTravel:100,originDelay:200})).to.equal(2300n);
  });
  it('permits stationary overfill but blocks flight, pending work and legacy obligations', function () {
    const base={inventory:{mass:100,volume:100},capacity:{mass:100,volume:100},now:1000};
    expect(Logistics.isFlightReady(base)).to.equal(true);
    for (const patch of [{inventory:{mass:101,volume:100}},{logistics:{incomingOperations:1}},{logistics:{openBuyOrders:1}},
      {logistics:{escrowMass:1}},{logistics:{handlingReadyAt:1001}},{inventory:{mass:100,volume:100,reservedMass:1}}]) {
      expect(Logistics.isFlightReady({...base,...patch})).to.equal(false);
    }
  });
  it('keeps buy-order restrictions out of projected occupancy and handling', function () {
    const inventory = { mass: 0, volume: 0 };
    const logistics = { openBuyOrders: 3 };
    expect(Logistics.getProjectedOccupancy({ inventory, logistics })).to.deep.equal({ mass: 0n, volume: 0n });
    const quote = Logistics.getQuote({ inventory, logistics, capacity: { mass: 100, volume: 100 },
      contents: { mass: 100, volume: 100 }, direction: 'incoming', now: 1000 });
    expect(quote.work).to.equal(0n);
    expect(quote.delay).to.equal(0n);
  });
  it('uses existing capacity modifiers and finite technical bounds for construction sites', function () {
    const capacity = Logistics.getCapacity({inventoryType: 15, bonuses: {mass:1.25, volume:1}});
    expect(capacity).to.deep.equal({mass:62500000n, volume:125000000n});
    expect(Logistics.getCapacity({inventoryType:1})).to.deep.equal({mass:Logistics.MAX_TOTAL,volume:Logistics.MAX_TOTAL});
  });
  it('wraps native or mission-observed calls with a signed cumulative delay limit', function () {
    const native = {contractAddress:'0x123', entrypoint:'run_system', calldata:['1','0']};
    const calls = Logistics.getCalls({dispatcher:'0x123',calls:[native],maxDelay:3600});
    expect(calls[0].calldata.slice(1)).to.deep.equal(['1','3600']);
    expect(calls[1]).to.equal(native);
    expect(calls[2].calldata.slice(1)).to.deep.equal(['0']);
    expect(Logistics.requiresConfirmation(3599)).to.equal(false);
    expect(Logistics.requiresConfirmation(3600)).to.equal(true);
  });
  it('withholds food benefit until arrival without waiting for the return journey', function () {
    const pendingFood={effectiveAt:1000,previousLastFed:100};
    expect(Logistics.getEffectiveLastFed({lastFed:900,pendingFood,now:999})).to.equal(100n);
    expect(Logistics.getEffectiveLastFed({lastFed:900,pendingFood,now:1000})).to.equal(900n);
  });

  it('keeps the cutover delivery itself legacy and uses only later IDs for v2', function () {
    expect(Logistics.getDeliveryAccountingVersion({deliveryId:100,cutoverDeliveryId:100,enabled:true})).to.equal(1);
    expect(Logistics.getDeliveryAccountingVersion({deliveryId:101,cutoverDeliveryId:100,enabled:true})).to.equal(2);
    expect(Logistics.getDeliveryAccountingVersion({deliveryId:101,cutoverDeliveryId:100,enabled:false})).to.equal(1);
    expect(()=>Logistics.getDeliveryAccountingVersion({deliveryId:0,cutoverDeliveryId:100,enabled:true})).to.throw(RangeError);
  });

  it('reads explicit global and packed accounting modes without guessing from finish times', function () {
    expect(Logistics.decodeConfiguration(['4','1','100','864000','101']))
      .to.deep.equal({enabled:true,cutoverDeliveryId:100n,coefficient:864000n,latestDeliveryId:101n});
    expect(Logistics.decodeAccounting(['1','0'])).to.equal(1);
    expect(Logistics.decodeAccounting(['1','1'])).to.equal(2);
    expect(()=>Logistics.decodeAccounting(['1','2'])).to.throw(RangeError);
    expect(()=>Logistics.getDeliveryAccountingVersion({deliveryId:101,cutoverDeliveryId:100,enabled:'0x0'})).to.throw(TypeError);
  });

  it('encodes the generated activation updates through the normal System API', function () {
    const call = System.getRunSystemCall('ConfigureInventory', {
      expected_delivery_id: 100,
      updates: [{ name: 'BeginLogistics', class_hash: '0x123' }]
    }, '0x456');
    expect(call.calldata.map(BigInt)).to.deep.equal([
      BigInt(shortString.encodeShortString('ConfigureInventory')), 4n,
      100n, 1n, BigInt(shortString.encodeShortString('BeginLogistics')), 0x123n
    ]);
  });
  it('uses neutral modifiers for omitted and partially supplied capacity bonuses', function () {
    expect(Logistics.getCapacity({ inventoryType: 15 })).to.deep.equal({ mass: 50000000n, volume: 125000000n });
    expect(Logistics.getCapacity({ inventoryType: 15, bonuses: { mass: 1.25 } }))
      .to.deep.equal({ mass: 62500000n, volume: 125000000n });
    expect(Logistics.getCapacity({ inventoryType: 15, bonuses: { volume: 1.5 } }))
      .to.deep.equal({ mass: 50000000n, volume: 187500000n });
  });

  it('retains both volume and legacy-volume reservations as independent movement limits', function () {
    const base = { inventory: { mass: 1, volume: 2 }, capacity: { mass: 10, volume: 1 }, now: 100 };
    expect(Logistics.isFlightReady(base)).to.equal(false);
    expect(Logistics.isFlightReady({ ...base, inventory: { mass: 1, volume: 1, reservedVolume: 1 } })).to.equal(false);
    expect(Logistics.isFlightReady({ ...base, inventory: { mass: 1, volume: 1 },
      logistics: { handlingReadyAt: 100 } })).to.equal(true);
  });

  it('enforces the finish bound on accumulated waiting and return journeys', function () {
    expect(() => Logistics.getSchedule({ now: 1, readyAt: Logistics.MAX_FINISH, work: 1 })).to.throw('logistics finish exceeded');
    expect(() => Logistics.getReturnCompletion({ now: 0, outwardCompletion: Logistics.MAX_FINISH,
      returnTravel: 1, originDelay: 0 })).to.throw('logistics finish exceeded');
    expect(Logistics.getReturnCompletion({ now: 0, outwardCompletion: Logistics.MAX_FINISH,
      returnTravel: 0, originDelay: 0 })).to.equal(Logistics.MAX_FINISH);
  });

  it('keeps shared contract hashes identical in inventory and prospecting deployment manifests', function () {
    const inventory = JSON.parse(readFileSync(new URL('../../src/contracts/inventory/manifest.json', import.meta.url)));
    const prospecting = JSON.parse(readFileSync(new URL('../../src/contracts/prospecting/gameplay-manifest.json', import.meta.url)));
    for (const [name, contract] of Object.entries(prospecting.contracts)) {
      if (!inventory.contracts[name]) continue;
      expect(inventory.contracts[name].classHash, name).to.equal(contract.classHash);
      expect(inventory.contracts[name].artifactSha256, name).to.equal(contract.artifactSha256);
    }
  });

});
