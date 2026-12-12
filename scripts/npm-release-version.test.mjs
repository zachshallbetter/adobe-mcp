import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./npm-release-version.mjs', import.meta.url));

function runLookup(t, stdout, status) {
    const dir = mkdtempSync(join(tmpdir(), 'adobe-npm-lookup-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const npm = join(dir, 'npm.mjs');
    writeFileSync(npm, `process.stdout.write(${JSON.stringify(stdout)}); process.exitCode = ${status};\n`);
    return spawnSync(process.execPath, [script, 'adobe-mcp-illustrator', '0.9.2'], {
        encoding: 'utf8',
        env: { ...process.env, npm_execpath: npm },
        timeout: 5_000,
    });
}

test('release lookup recognizes the exact published npm version', (t) => {
    const lookup = runLookup(t, '"0.9.2"', 0);
    assert.equal(lookup.status, 0);
    assert.equal(lookup.stdout.trim(), 'published');
});

test('release lookup recognizes a missing npm version from a structured 404', (t) => {
    const lookup = runLookup(t, '{"error":{"code":"E404"}}', 1);
    assert.equal(lookup.status, 0);
    assert.equal(lookup.stdout.trim(), 'missing');
});

test('release lookup stops on other npm errors', (t) => {
    const lookup = runLookup(t, '{"error":{"code":"E503"}}', 1);
    assert.equal(lookup.status, 1);
    assert.equal(lookup.stdout, '');
    assert.match(lookup.stderr, /Cannot determine whether npm serves .*: E503/);
});

test('release lookup stops on malformed or unexpected npm responses', (t) => {
    const invalid = runLookup(t, '<html>not found</html>', 1);
    assert.equal(invalid.status, 1);
    assert.equal(invalid.stdout, '');
    assert.match(invalid.stderr, /invalid JSON/);

    const wrongVersion = runLookup(t, '"0.9.1"', 0);
    assert.equal(wrongVersion.status, 1);
    assert.equal(wrongVersion.stdout, '');
    assert.match(wrongVersion.stderr, /did not return the exact version/);
});
