# Inventory logistics v2

The SDK exposes `Logistics` with exact BigInt quotes for the quantity-integrated,
240-hour quadratic overload curve. Below-capacity operations create no new work;
an existing queue can still delay them. Existing capacity bonuses apply; hopper
travel bonuses are not additionally applied to handling.

`getCapacity` accepts an inventory type ID and the existing `{mass, volume}`
capacity bonuses. `getQuote` accepts actual inventory totals, InventoryLogistics
summaries, contents totals, effective capacities, direction and chain time. It
returns before/after projected totals, own work, queued wait, delay and virtual
handling timestamps. It does not authorize product availability or permissions.
All times are seconds and quantities use grams / cubic centimetres.

`getCalls` wraps native, payment or mission-observed calls with BeginLogistics and
EndLogistics. Supply the player's confirmed maximum added delay. A queue increase
beyond that signed limit reverts the entire transaction. `requiresConfirmation`
marks at least one hour of added logistics delay. Actual application UI integration
is intentionally separate from this contracts/SDK release.

`getEffectiveLastFed` selects the old food timestamp until PendingFood.effectiveAt,
then the new Crew.lastFed. Use it before computing existing food/ability bonuses;
food benefit is available on storage arrival plus handling, while crew readiness
includes return travel. Crew exchanges wait until the food benefit arrives; they
do not wait for the return journey.

## Version boundaries

`getDeliveryAccountingVersion` requires the live activation flag and scoped Delivery
cutoff. IDs <= cutoff remain legacy; strictly greater IDs are v2. This includes an
old packaged delivery accepted after activation. Do not compare order keys, crew
IDs, deposit IDs or production slots to this cutoff.

Existing orders and jobs without Delivery IDs use a spare accounting bit in the
existing first packed word. There is no extra version field or storage slot.
A legacy order fill may create a new-ID v2 delivery;
that delivery books its own incoming contribution after the corresponding old
reservation is released. An unset bit on an old active production slot means
legacy settlement, not an invitation to synthesize an incoming balance. Delivery lifecycle status already
enforces exactly-once settlement without a separate receipt record.

`Delivery.STATUSES.RETURNING` is 5. `getDeliveryDestination` resolves the actual
receiving inventory/slot for normal versus returning deliveries. `getReturnCompletion`
retains the outward finish, adds newly quoted return travel and origin handling,
and checks the existing finish-time bound. It never refunds queue work.

The published inventory manifest and contract ABIs are hash-verified exports of
the compiled contracts. They include the exact ordered atomic-activation system
list and new accounting component definitions. Publishing artifacts does not
activate any network. Orbital caches and production-job cancellation are deferred.

`Logistics.createClient({ dispatcher, provider })` exposes `configuration()` for
the activation/cutoff settings and `accounting(component, path)` for Order,
Processor or Extractor accounting modes (1 or 2). Indexers can follow
`InventoryAccountingMarked` events; the read helper also supports existing state
without interpreting raw storage bits or inferring a version from finish times.

## Overloaded ship recovery

Forced unpowered eviction remains available for unauthorized ships, including
ships above capacity. All subsequent voluntary movement, including powered and
unpowered landing/docking, requires flight-ready inventories and completed
handling. The existing `Logistics.isFlightReady` checks these conditions.

`DumpDelivery` also supports a crew aboard a stationary ship in orbit, with
REMOVE_PRODUCTS permission on that ship.
It permanently destroys only the selected inventory goods, charges normal source
handling, and creates no delivery or recoverable storage. Use the existing System
binding, wrapped with `Logistics.getCalls` when approving handling. The existing
`DeliveryDumped` event identifies the destroyed goods. Orbital storage is deferred
and would use a separate transfer action, rather than changing jettison semantics.

Open v2 buy orders count as inventory obligations without reserving mass, volume, or handling. Partial fills retain the restriction; cancellation or final fill releases it. Resulting deliveries retain their own incoming-operation restriction until received. Legacy buy orders continue to use their original reservations.
