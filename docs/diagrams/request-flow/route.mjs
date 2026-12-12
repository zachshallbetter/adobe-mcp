const phase = process.argv[2] ?? 'full';
if (phase !== 'entry' && phase !== 'full') {
    throw new Error('Usage: node route.mjs [entry|full]');
}

const entities = [
    { id: 'client', kind: 'client', label: 'MCP client' },
    { id: 'suite', kind: 'server', label: 'Adobe MCP suite' },
    { id: 'extendscript', kind: 'script', label: 'ExtendScript' },
    { id: 'uxp', kind: 'plugin', label: 'UXP bridge panel' },
    { id: 'indesign', kind: 'application', label: 'InDesign' },
    { id: 'premiere', kind: 'application', label: 'Premiere Pro' },
];

const relationships = [
    { id: 'stdio', from: 'client', to: 'suite', kind: 'stdio' },
    { id: 'script', from: 'suite', to: 'extendscript', kind: 'app tool' },
    { id: 'websocket', from: 'suite', to: 'uxp', kind: 'local WebSocket' },
    { id: 'run-script', from: 'extendscript', to: 'indesign', kind: 'executes in' },
    { id: 'run-plugin', from: 'uxp', to: 'premiere', kind: 'executes in' },
];

process.stdout.write(JSON.stringify({
    protocolVersion: 0,
    schema: 'graph/v0',
    entities: phase === 'entry' ? entities.slice(0, 2) : entities,
    relationships: phase === 'entry' ? relationships.slice(0, 1) : relationships,
}) + '\n');
