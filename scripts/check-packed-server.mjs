import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const [name, version, input] = process.argv.slice(2);
if (!name || !version || !input || !process.env.npm_execpath) {
    throw new Error('Usage: npm run check:packed-server -- <package-name> <version> <tarball-or-npm-spec>');
}

const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const artifact = input.endsWith('.tgz') ? resolve(input) : input;
const consumer = realpathSync(mkdtempSync(join(tmpdir(), 'adobe-mcp-consumer-')));
const client = new Client({ name: 'packed-server-check', version: '1.0.0' });

try {
    writeFileSync(join(consumer, 'package.json'), JSON.stringify({
        name: 'adobe-mcp-consumer',
        version: '0.0.0',
        private: true,
    }));
    execFileSync(process.execPath, [
        process.env.npm_execpath, 'install', '--ignore-scripts', '--no-audit',
        '--no-fund', '--omit=dev', '--workspaces=false', artifact,
    ], { cwd: consumer, stdio: 'inherit', timeout: 120_000 });

    const installed = join(consumer, 'node_modules', name);
    const pkg = readJson(join(installed, 'package.json'));
    const registry = readJson(join(installed, 'server.json'));
    assert.equal(pkg.name, name);
    assert.equal(pkg.version, version);
    assert.equal(registry.version, version);
    const npmPackage = registry.packages.find(entry => entry.registryType === 'npm' && entry.identifier === name);
    assert.equal(npmPackage?.version, version);

    const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.[name];
    assert.ok(bin, `${name} has no executable`);
    const executable = realpathSync(join(installed, bin));
    const entry = relative(consumer, executable);
    assert.ok(entry && !isAbsolute(entry) && !entry.startsWith(`..${sep}`) && entry !== '..',
        'Executable must resolve inside the isolated installation');

    const args = name === 'adobe-mcp-suite' ? [executable, '--apps', 'all'] : [executable];
    // Premiere opens a loopback listener on startup. Let the OS choose an unused port.
    const transport = new StdioClientTransport({
        command: process.execPath,
        args,
        cwd: consumer,
        env: { PREMIERE_WS_PORT: '0', NODE_PATH: '', NODE_OPTIONS: '' },
        stderr: 'inherit',
    });
    const options = { timeout: 15_000, signal: AbortSignal.timeout(45_000) };
    await client.connect(transport, options);
    const server = client.getServerVersion();
    assert.equal(server?.name, name);
    assert.equal(server?.version, version);

    const tools = new Set();
    const cursors = new Set();
    let cursor;
    do {
        const page = await client.listTools(cursor === undefined ? undefined : { cursor }, options);
        for (const tool of page.tools) tools.add(tool.name);
        cursor = page.nextCursor;
        if (cursor !== undefined) {
            assert.ok(!cursors.has(cursor), 'tools/list repeated a cursor');
            cursors.add(cursor);
        }
    } while (cursor !== undefined);
    assert.ok(tools.size > 0, `${name} returned an empty tool list`);
    console.log(`${name}@${version}: MCP initialized and listed ${tools.size} tools`);
} finally {
    try {
        await client.close();
    } finally {
        rmSync(consumer, { recursive: true, force: true });
    }
}
