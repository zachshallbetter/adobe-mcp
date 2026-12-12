import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { ControlClient, createControlClient } from '../src/control-client.js';

test('ControlClient: isAvailable detects listening port', async () => {
    const server = net.createServer((sock) => sock.end());
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    try {
        const client = new ControlClient({ port });
        assert.equal(await client.isAvailable(300), true);

        const deadClient = new ControlClient({ port: port + 1 });
        assert.equal(await deadClient.isAvailable(200), false);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});

test('ControlClient: roundtrips JSON-lines call and auth', async () => {
    let receivedAuth = null;
    const server = net.createServer((sock) => {
        let buf = '';
        sock.on('data', (d) => {
            buf += d.toString('utf8');
            let idx;
            while ((idx = buf.indexOf('\n')) !== -1) {
                const line = buf.slice(0, idx).trim();
                buf = buf.slice(idx + 1);
                if (!line) continue;
                const req = JSON.parse(line);
                if (req.method === 'auth') {
                    receivedAuth = req.params.token;
                    sock.write(JSON.stringify({ id: req.id, ok: true, result: { authenticated: true } }) + '\n');
                } else if (req.method === 'engine.execute') {
                    sock.write(JSON.stringify({ id: req.id, ok: true, result: { executed: req.params.command } }) + '\n');
                }
            }
        });
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    try {
        const client = new ControlClient({ port, token: 'secret-token-123' });
        const res = await client.execute('doc.create', { width: 100 });
        assert.equal(receivedAuth, 'secret-token-123');
        assert.deepEqual(res, { executed: 'doc.create' });
        client.disconnect();
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
});

async function withControlServer(run) {
    const sockets = new Set();
    const server = net.createServer((socket) => {
        sockets.add(socket);
        socket.once('close', () => sockets.delete(socket));
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const client = new ControlClient({ port: server.address().port, timeoutMs: 500 });
    try {
        await run(client, server);
    } finally {
        client.disconnect();
        for (const socket of sockets) socket.destroy();
        await new Promise((resolve) => server.close(resolve));
    }
}

test('ControlClient preserves UTF-8 characters split between reads', async () => {
    await withControlServer(async (client, server) => {
        const accepted = once(server, 'connection');
        const clientSocket = await client.connect();
        const [peer] = await accepted;
        const request = once(peer, 'data');
        const reply = client.call('test');
        const [data] = await request;
        const { id } = JSON.parse(data);
        const result = 'Café';
        const response = Buffer.from(JSON.stringify({ id, ok: true, result }) + '\n');
        const split = response.indexOf(Buffer.from('é')) + 1;
        const firstRead = once(clientSocket, 'data');
        peer.write(response.subarray(0, split));
        await firstRead;
        peer.write(response.subarray(split));
        assert.equal((await reply).result, result);
    });
});

test('ControlClient reconnects while the previous socket is closing', async () => {
    await withControlServer(async (client, server) => {
        const firstPeer = once(server, 'connection');
        const firstSocket = await client.connect();
        await firstPeer;
        const closed = once(firstSocket, 'close');
        client.disconnect();
        const secondPeer = once(server, 'connection');
        const secondSocket = await client.connect();
        const [peer] = await secondPeer;
        await closed;

        assert.ok(client.socket === secondSocket, 'the replacement socket remains active');
        const request = once(peer, 'data');
        const reply = client.call('test');
        const [data] = await request;
        const { id } = JSON.parse(data);
        peer.write(JSON.stringify({ id, ok: true }) + '\n');
        assert.deepEqual(await reply, { id, ok: true });
    });
});

test('ControlClient cancels an in-flight connection without blocking the next call', async () => {
    await withControlServer(async (client, server) => {
        const first = client.connect();
        const canceled = assert.rejects(Promise.race([
            first,
            delay(500, null, { ref: false }),
        ]), /Control connection closed/);
        client.disconnect();

        const accepted = once(server, 'connection');
        const second = await client.connect();
        await accepted;
        await canceled;
        assert.ok(client.socket === second, 'the replacement socket remains active');
    });
});

test('ControlClient rejects outstanding calls when disconnected', async () => {
    await withControlServer(async (client, server) => {
        const accepted = once(server, 'connection');
        await client.connect();
        const [peer] = await accepted;
        const request = once(peer, 'data');
        const completed = assert.rejects(client.call('test'), /Control connection closed/);
        await request;

        client.disconnect();
        await completed;
        assert.equal(client.pending.size, 0);
    });
});

test('createControlClient reads environment variables', () => {
    const client = createControlClient({
        appPrefix: 'PHOTOCRAFT',
        defaultPort: 7878,
        env: { PHOTOCRAFT_CONTROL_PORT: '8888', PHOTOCRAFT_CONTROL_TOKEN: 'tok123' },
    });
    assert.equal(client.port, 8888);
    assert.equal(client.token, 'tok123');
});
