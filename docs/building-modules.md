# Modular buildings: SDK foundation

`BuildingModule` provides the finalized first-release catalog and pure calculation helpers. It is an explicit, versioned API: existing `Building`, `Process`, `Inventory`, `Dock`, and `Station` defaults continue to describe the current rules. Importing this SDK does not activate smaller buildings or reinterpret an in-flight job.

The catalog includes all ten smaller building recipes, their ten restoration modules, and the twelve calibrated optional modules. Warehouse and tank expansions can also be used on the other storage building. Each installed module consumes one expansion slot.

```js
import { Building, BuildingModule } from '@influenceth/sdk';

const buildingType = Building.IDS.FACTORY;
const layout = BuildingModule.getInitialLayout(buildingType, {
  legacyEligible: false
});
const capabilities = BuildingModule.getCapabilities({ buildingType, layout });
const construction = BuildingModule.getConstructionType(buildingType);
const installation = BuildingModule.getInstallationQuote({
  buildingType,
  layout,
  moduleType: 'FACTORY_LINE',
  slot: 2
});
```

`construction.requirements` and `installation.requirements` use existing product IDs and native units: kg for bulk goods, whole units for atomic equipment. Construction and catalog installation times are game seconds; quoted durations and production phases are whole real seconds as `bigint`, with 24× acceleration by default.

## Catalog and provenance

- `LAYOUT_VERSION` is the SDK layout schema version, currently `1`.
- `RECIPE_VERSION` is `modules-v1-calibrated-2026-11-26`.
- `BUILDINGS` contains slot limits, restoration counts, rate ratios, processor types, and reduced construction recipes.
- `TYPES` contains the module recipes, installation times, compatible hosts, copy limits, and effects identified by `kind`.
- `getType(moduleType, recipeVersion)` rejects unknown recipes and versions. Catalog values are deeply frozen.

Module keys such as `FACTORY_LINE` are SDK identifiers, not assigned Cairo enum values or transaction selectors. The normalized layout is likewise not a claim about the eventual component ABI. Bindings must be added from the implemented contract artifacts.

Never edit version 1 recipes to reprice already-installed equipment. A future recipe version must preserve lookup of the paid version recorded on each module. Cancellation and recovery must use recorded paid provenance.

## Legacy layouts

An installed module is represented by:

```js
{
  slot: 1,
  type: 'FACTORY_EFFICIENCY',
  recipeVersion: BuildingModule.RECIPE_VERSION,
  virtual: true
}
```

Before initialization, pass an explicit `legacyEligible` flag derived from authoritative cutover provenance. Current operational or construction status alone cannot determine eligibility: a building constructed after cutover can also be operational. Eligible layouts contain the required virtual restoration modules; new layouts contain no modules.

Once a layout exists, pass it explicitly. An initialized empty layout remains empty even if `legacyEligible: true` is also supplied. Transfer, demolition/rebuild eligibility, and the persisted initialized marker must be enforced by contracts and reflected by the indexer; the SDK does not infer them.

`getLayout` validates versions, host compatibility, slots, copy limits, and virtual provenance. It returns a sorted copy, without mutating the caller's state.

## Effective capabilities

`getCapabilities` resolves installed equipment only. Installation quotes do not add capacity or speed before completion.

- `productionRate` is an exact numerator/denominator ratio relative to current production. First efficiency restoration is exactly 1/1; a second efficiency module yields 7/6 or 5/4.
- `setupDivisor` is 2 with changeover equipment and 1 otherwise. Changeover affects both shipyard functions.
- `processorSlots` and `extractorSlots` include built-in equipment at slot 1. Additional equipment uses its expansion slot plus one. Removing module slot 1 does not renumber equipment supplied by module slot 2.
- `inventories` is keyed by inventory type, preserving separate warehouse/tank capacities and product restrictions. Capacities are base limits in grams and millilitres, before acting-crew capacity bonuses. These keys are not assigned on-chain inventory slot numbers.
- `dock.capacity` and `dock.delayMultiplier` describe future docking quotes; traffic control does not change already-booked delays.
- `exchange.productCapacity` describes the permitted product count.
- `station.capacity` and `station.crowdingThreshold` describe habitat occupancy and the crowding threshold. The existing maximum productivity bonus is unchanged.

Consumers must use these capabilities when constructing new quotes and validation. They must not recompute committed jobs or reduce construction-site ceilings underneath existing deliveries.

## Production, installation, and recovery

`getEffectiveBonus(options, bonusFixed64)` multiplies the combined crew/resource Q32 bonus by the building ratio once. It can feed both mining calculation branches without changing a claim's identity or rate parameters.

`getProductionTime({ ...options, processId, recipesFixed64, bonusFixed64, timeAcceleration })` returns `{ setup, processing, total }`. It validates the process's host, rounds batched recipe counts up, and follows the finalized reference arithmetic. Durations exclude travel and handling. Job-duration limits and action permissions remain caller/contract responsibilities.

`getInstallationQuote` checks host compatibility, slot availability, and copy limits. It returns the proposed paid module record, requirements, and duration without changing the layout. It does not authorize installation: production settlement, current controller permission, material availability, and pending-installation locks require live state.

`getRecovery(installedModule, { bonusFixed64 })` uses a 25% base loss divided by the acting crew's deconstruction-yield bonus. It truncates the Q32 loss fraction, then rounds each ingredient's loss up. Virtual modules return no materials. Unknown versions or missing provenance are rejected. The existing whole-building 10% base loss is unchanged.

## Activation and remaining integration

This change supplies the SDK catalog and calculation layer. It does not introduce guessed system calldata or change legacy helper defaults. Before activation:

1. Implement and export authoritative layout, eligibility, recipe-version and equipment-slot contract data.
2. Bind effective capabilities into SDK/client production, mining, inventory, docking, stationing and exchange consumers.
3. Implement the single source-array entry point and shared multi-source validation/timing, then generate SDK bindings from its ABI. Eight sources remains provisional pending gas measurement.
4. Implement installation, cancellation, dismantling and independent recovery lifecycles, including permission/commitment checks and demolition gates.
5. Verify Cairo parity, lifecycle transitions, cutover protection and worst-case gas before enabling the reduced defaults.

No building levels, module tiers, adjacency effects, new building types, or temporary module inventories are introduced.

## Validation

`test/lib/buildingModule.spec.js` checks the finalized independent recipe fixture, exact restoration, legacy initialization, invalid layouts, stable equipment slots, cross-storage restrictions, civic capacities, production phase arithmetic across compatible processes, installation quotes, and recovery rounding. Existing building/process/inventory tests verify that live defaults remain unchanged. SDK builds expose `BuildingModule` in both ESM and CommonJS packages.
