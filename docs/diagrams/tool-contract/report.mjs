import { readFileSync } from 'node:fs';

const [beforePath, afterPath] = process.argv.slice(2);
if (!beforePath || !afterPath) throw new Error('Usage: node report.mjs <before.json> <after.json>');

const before = JSON.parse(readFileSync(beforePath, 'utf8'));
const after = JSON.parse(readFileSync(afterPath, 'utf8'));
if (before.metadata.profile !== after.metadata.profile) throw new Error('Compare the same Adobe app profile');

function accessCounts(entities) {
    const counts = { total: entities.length, declaredReadOnly: 0, declaredNotReadOnly: 0, unspecified: 0 };
    for (const { data } of entities) {
        const hint = data.annotations?.readOnlyHint;
        if (hint === true) counts.declaredReadOnly++;
        else if (hint === false) counts.declaredNotReadOnly++;
        else counts.unspecified++;
    }
    return counts;
}

function contracts(entities) {
    return new Map(entities.map(({ label, data: { signature, ...contract } }) => [label, contract]));
}

const oldTools = contracts(before.entities);
const newTools = contracts(after.entities);
const added = [];
const removed = [];
const modified = [];
for (const name of [...new Set([...oldTools.keys(), ...newTools.keys()])].sort()) {
    const old = oldTools.get(name);
    const next = newTools.get(name);
    if (!old) {
        added.push({ name, contract: next });
    } else if (!next) {
        removed.push({ name, contract: old });
    } else {
        const keys = [...new Set([...Object.keys(old), ...Object.keys(next)])].sort();
        const fields = keys.filter(key => JSON.stringify(old[key]) !== JSON.stringify(next[key]));
        if (!fields.length) continue;
        modified.push({
            name,
            fields,
            before: Object.fromEntries(fields.map(key => [key, old[key] ?? null])),
            after: Object.fromEntries(fields.map(key => [key, next[key] ?? null])),
        });
    }
}

process.stdout.write(`${JSON.stringify({
    profile: before.metadata.profile,
    before: { revision: before.metadata.revision, ...accessCounts(before.entities) },
    after: { revision: after.metadata.revision, ...accessCounts(after.entities) },
    added,
    removed,
    modified,
}, null, 2)}\n`);
