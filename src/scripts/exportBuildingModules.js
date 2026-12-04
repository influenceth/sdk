import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { hash } from 'starknet';

const sdk = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (!process.argv[2]) throw new Error('Pass the compiled influence-starknet checkout');
const source = resolve(process.argv[2]);
const read = async file => JSON.parse(await readFile(file, 'utf8'));
const manifest = await read(resolve(source, 'target/building-modules/manifest.json'));
if (manifest.version !== 2 || manifest.configuration?.moduleType !== 'ModuleType' || manifest.layoutVersion !== 1) throw new Error('Unsupported building module bundle');
const ids = await read(resolve(sdk, 'src/lib/buildingModules/ids.json'));
if (JSON.stringify(ids) !== JSON.stringify(manifest.moduleIds)) throw new Error('Module ID catalog differs from contracts');
const registries = {};
for (const kind of ['abis', 'systems', 'events', 'types', 'components']) registries[kind] = await read(resolve(sdk, `src/contracts/starknet_${kind}.json`));
const abis = {};
for (const [name, descriptor] of Object.entries(manifest.contracts)) {
  const bytes = await readFile(resolve(source, descriptor.artifact));
  const artifact = JSON.parse(bytes);
  if (createHash('sha256').update(bytes).digest('hex') !== descriptor.artifactSha256 || hash.computeContractClassHash(artifact) !== descriptor.classHash) {
    throw new Error(`Rebuild and export current contracts: ${name} changed`);
  }
  abis[name] = artifact.abi;
  const entries = artifact.abi.flatMap(entry => entry.type === 'interface' ? entry.items : [entry]);
  const run = entries.find(entry => entry.type === 'function' && entry.name === 'run');
  if (run) {
    if (run.inputs.at(-1)?.type !== 'influence::common::types::context::Context') throw new Error(`Unexpected Dispatcher interface in ${name}`);
    registries.systems[name] = { ...run, name, inputs: run.inputs.slice(0, -1) };
  } else registries.abis[name] = artifact.abi;
  for (const entry of entries) {
    if (entry.type === 'struct' || entry.type === 'enum') {
      registries.types[entry.name] = entry;
      if (entry.name.startsWith('influence::components::')) registries.components[entry.name] = entry;
    }
    if (entry.type === 'event' && entry.kind === 'struct') {
      const eventName = entry.name.split('::').at(-1);
      registries.events[eventName] = { ...entry, name: eventName };
    }
  }
}
// All three features share gameplay classes. Publishing different hashes for the
// same system would let a later feature rollout silently replace an earlier one.
const sharedBundles = [];
for (const [manifestFile, abiFile] of [
  ['inventory/manifest.json', 'inventory/contracts.json'],
  ['prospecting/gameplay-manifest.json', 'prospecting/gameplay.json']
]) {
  const sharedManifest = await read(resolve(sdk, 'src/contracts', manifestFile));
  const sharedAbis = await read(resolve(sdk, 'src/contracts', abiFile));
  for (const name of Object.keys(sharedManifest.contracts)) {
    // The verifier is built by the separate proof package.
    if (name === 'ProspectingVerifier') continue;
    const current = manifest.contracts[name];
    if (!current) throw new Error(`Incomplete coordinated gameplay bundle: ${name}`);
    sharedManifest.contracts[name] = {
      ...sharedManifest.contracts[name],
      classHash: current.classHash,
      artifactSha256: current.artifactSha256
    };
    sharedAbis[name] = abis[name];
  }
  sharedBundles.push([manifestFile, sharedManifest], [abiFile, sharedAbis]);
}
// All hashes and schemas are checked before updating shared registries.
await mkdir(resolve(sdk, 'src/contracts/buildingModules'), { recursive: true });
for (const [kind, registry] of Object.entries(registries)) await writeFile(resolve(sdk, `src/contracts/starknet_${kind}.json`), `${JSON.stringify(registry, null, 2)}\n`);
await writeFile(resolve(sdk, 'src/contracts/buildingModules/manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(resolve(sdk, 'src/contracts/buildingModules/contracts.json'), `${JSON.stringify(abis, null, 2)}\n`);
for (const [file, data] of sharedBundles) await writeFile(resolve(sdk, 'src/contracts', file), `${JSON.stringify(data, null, 2)}\n`);
console.log(`Imported ${Object.keys(abis).length} verified gameplay bindings; activation remains disabled`);
