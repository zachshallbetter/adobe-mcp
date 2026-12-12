import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [checkout, profile] = process.argv.slice(2);
if (!checkout || !profile?.trim()) {
    throw new Error('Usage: node capture.mjs <checkout> <comma-separated app profile>');
}

const root = resolve(checkout);
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const requireInCheckout = createRequire(resolve(root, 'packages/suite/package.json'));
const { Client } = requireInCheckout('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = requireInCheckout('@modelcontextprotocol/sdk/client/stdio.js');
const client = new Client({ name: 'adobe-mcp-contract-capture', version: '1.0.0' });
const transport = new StdioClientTransport({
    command: process.execPath,
    args: [resolve(root, 'packages/suite/src/index.js'), '--apps', profile],
    cwd: root,
});

function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value === null || typeof value !== 'object') return value;
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
}

function signature(name, schema) {
    const required = new Set(schema.required ?? []);
    const parameters = Object.keys(schema.properties ?? {}).sort().map(key => `${key}${required.has(key) ? '' : '?'}`);
    return `${name}(${parameters.join(', ')})`;
}

try {
    await client.connect(transport);
    const byName = new Map();
    const cursors = new Set();
    let cursor;
    do {
        const page = await client.listTools(cursor === undefined ? undefined : { cursor });
        for (const { name, title, description, inputSchema, outputSchema, annotations } of page.tools) {
            if (byName.has(name)) throw new Error(`Duplicate tool name: ${name}`);
            byName.set(name, canonical({ title, description, inputSchema, outputSchema, annotations }));
        }
        cursor = page.nextCursor;
        if (cursor !== undefined && cursors.has(cursor)) throw new Error('Repeated tools/list cursor');
        cursors.add(cursor);
    } while (cursor !== undefined);

    const entities = [...byName.keys()].sort().map(name => ({
        id: `tool:${name}`,
        kind: 'function',
        label: name,
        data: { signature: signature(name, byName.get(name).inputSchema), ...byName.get(name) },
    }));
    process.stdout.write(`${JSON.stringify({
        protocolVersion: 0,
        schema: 'api/v0',
        metadata: { revision, profile },
        entities,
        relationships: [],
    }, null, 2)}\n`);
} finally {
    await client.close();
}
