import { spawnSync } from 'node:child_process';

const [name, version] = process.argv.slice(2);
if (!name || !version || !process.env.npm_execpath) {
    throw new Error('Usage: npm run release:version -- <package-name> <version>');
}

const spec = `${name}@${version}`;
const lookup = spawnSync(process.execPath, [
    process.env.npm_execpath, 'view', spec, 'version', '--json',
    '--registry=https://registry.npmjs.org', '--prefer-online', '--fetch-retries=0',
], { encoding: 'utf8', timeout: 12_000, maxBuffer: 64 * 1024 });

const fail = (reason) => {
    throw new Error(`Cannot determine whether npm serves ${spec}: ${reason}`);
};
if (lookup.error) fail(lookup.error.code ?? 'failed to run npm');
if (lookup.signal) fail(`npm exited on ${lookup.signal}`);

let result;
try {
    result = JSON.parse(lookup.stdout);
} catch {
    fail('npm returned invalid JSON');
}

if (lookup.status === 0 && result === version) {
    console.log('published');
} else if (lookup.status === 1 && result?.error?.code === 'E404') {
    console.log('missing');
} else {
    const code = result?.error?.code;
    fail(typeof code === 'string' && /^[A-Z][A-Z0-9_]*$/.test(code)
        ? code
        : 'npm did not return the exact version');
}
