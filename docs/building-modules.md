# Configurable building modules

`BuildingModule` provides current module defaults and capability calculations. `ModuleType` components point to ordinary configurable `ProcessType` recipes. All installation materials and times come from `Process.TYPES`; building construction uses those same process defaults. Publish changes through the normal configuration updater rather than recompiling recipes into contracts.

The calibrated recipes are in `src/lib/buildingModules/recipes.js`; type metadata and capability defaults are in `config.js`. There is no historical recipe catalog or paid recipe version.

## Installation and recovery

```js
const layout = BuildingModule.getInitialLayout(Building.IDS.WAREHOUSE, { legacyEligible: false });
const quote = BuildingModule.getInstallationQuote({ buildingType: layout.buildingType, layout,
  moduleType: 'WAREHOUSE_CAPACITY', slot: 1 });
```

Installation consumes the exact source allocations and records those materials in an unavailable inventory at `BuildingModule.getMaterialsSlot(slot)` (reserved slots 17–21). Inventory type `Inventory.IDS.MODULE_MATERIALS` is dedicated to these locked inventories. Materials remain stored while pending and installed; normal transfers and production cannot access them. Clearing a module clears its paid inventory exactly once.

`decodeState` reads each slot's stored materials from `ReadBuildingModules` and attaches them to installed modules and the pending installation. `getRecovery(module, { bonusFixed64 })` requires these actual `module.materials` for paid recovery; it never consults today's recipe. Free restoration modules recover nothing. Recovery applies the existing 25% base loss divided by the acting crew's deconstruction bonus, with the per-product loss rounded up. Cancellation and dismantling send the recovered goods through ordinary deliveries.

Recipe edits affect new installations and construction. They do not change materials already paid, recorded installation finish times or in-flight recovery deliveries. Construction-site product ceilings retain their existing limits to preserve previously supplied materials and deliveries.

## Capabilities

Every installed module consumes one expansion slot. New buildings start with an empty layout; eligible existing buildings receive virtual restoration modules. `getCapabilities` preserves equipment slot numbering, separate storage product masks, production ratios, changeover, docking and civic limits. Pending modules have no capability effects.

`getConstructionType` reads the configured building process. `getInstallationQuote` resolves the current installation process; returned durations are whole real seconds, with 24× acceleration by default. `getProductionTime` retains per-phase rounding and building-wide speed bonuses.

## Coordinated release

Artifact bundle version 2 removes recipe versions from module and installation components and changes the reader response to include paid materials. Import all coordinated gameplay bindings from the same final contract build with `npm run export-building-modules -- /path/to/influence-starknet`, then run SDK tests, the production build and ESM/CommonJS smoke checks.

Use the updated server schemas and client reader together. Before activation, publish `ModuleType`, module/construction `ProcessType`, and `MODULE_MATERIALS` inventory configuration. The replacement assumes building modules have not been activated and no paid installations exist. The SDK does not activate or deploy contracts.
