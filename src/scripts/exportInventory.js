import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { hash } from 'starknet';

const sdk = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (!process.argv[2]) throw new Error('Pass the compiled influence-starknet checkout');
const source = resolve(process.argv[2]);
const readJSON = async file => JSON.parse(await readFile(file, 'utf8'));
const manifest = await readJSON(resolve(source, 'target/inventory/manifest.json'));
if (manifest.version !== 1 || manifest.protocol !== 2 || manifest.rules !== 'inventory-v2-quadratic240-v1') {
  throw new Error('Unsupported inventory artifact manifest');
}
const registries = {};
for (const kind of ['abis', 'systems', 'events', 'types', 'components']) {
  registries[kind] = await readJSON(resolve(sdk, `src/contracts/starknet_${kind}.json`));
}
const abis = {};
for (const [name, descriptor] of Object.entries(manifest.contracts)) {
  const bytes = await readFile(resolve(source, descriptor.artifact));
  const artifact = JSON.parse(bytes);
  if (createHash('sha256').update(bytes).digest('hex') !== descriptor.artifactSha256 ||
      hash.computeContractClassHash(artifact) !== descriptor.classHash) {
    throw new Error(`Rebuild and export current inventory artifacts: ${name} changed`);
  }
  abis[name] = artifact.abi;
  const entries = artifact.abi.flatMap(entry => entry.type === 'interface' ? entry.items : [entry]);
  const run = entries.find(entry => entry.type === 'function' && entry.name === 'run');
  if (run) {
    if (run.inputs.at(-1)?.type !== 'influence::common::types::context::Context') {
      throw new Error(`Unexpected Dispatcher interface in ${name}`);
    }
    registries.systems[name] = { ...run, name, inputs: run.inputs.slice(0, -1) };
  } else if (name === 'TypeComponent') {
    registries.abis[name] = artifact.abi;
  } else {
    throw new Error(`Missing Dispatcher run interface in ${name}`);
  }
  for (const entry of entries) {
    if (entry.type === 'struct') {
      registries.types[entry.name] = entry;
      if (entry.name.startsWith('influence::components::')) registries.components[entry.name] = entry;
    }
    if (entry.type === 'event' && entry.kind === 'struct') {
      const eventName = entry.name.split('::').at(-1);
      registries.events[eventName] = { ...entry, name: eventName };
    }
  }
}
// Validate everything before replacing any shared binding registry.
await mkdir(resolve(sdk, 'src/contracts/inventory'), { recursive: true });
for (const [kind, data] of Object.entries(registries)) {
  await writeFile(resolve(sdk, `src/contracts/starknet_${kind}.json`), `${JSON.stringify(data, null, 2)}\n`);
}
await writeFile(resolve(sdk, 'src/contracts/inventory/manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
await writeFile(resolve(sdk, 'src/contracts/inventory/contracts.json'), `${JSON.stringify(abis, null, 2)}\n`);
console.log(`Exported ${Object.keys(abis).length} hash-verified inventory contract bindings`);
