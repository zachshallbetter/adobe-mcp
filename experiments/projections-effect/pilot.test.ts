import assert from 'node:assert/strict'
import net from 'node:net'
import {once} from 'node:events'
import {test} from 'node:test'
import {Effect} from 'effect'
import {PremiereBridge, PremiereBridgeLive, readBridgeHealth} from './pilot.ts'

test('each run reads the real loopback bridge status and releases its port', async () => {
  for (let run = 0; run < 2; run++) {
    const status = await Effect.runPromise(readBridgeHealth)
    assert.equal(status.mode, 'host')
    assert.equal(status.connected, false)
    assert.equal(status.queueDepth, 0)
    assert.ok(status.port > 0)

    const listener = net.createServer()
    try {
      listener.listen(status.port, status.host)
      await once(listener, 'listening')
    } finally {
      const closed = once(listener, 'close')
      listener.close()
      await closed
    }
  }
})

test('also stops the bridge when the provided effect fails', async () => {
  let bridge: typeof PremiereBridge.Service | undefined
  const failing = Effect.gen(function* () {
    bridge = yield* PremiereBridge
    assert.equal(bridge.mode, 'host')
    return yield* Effect.fail(new Error('simulated consumer failure'))
  }).pipe(Effect.provide(PremiereBridgeLive))
  await assert.rejects(Effect.runPromise(failing), /simulated consumer failure/u)
  assert.equal(bridge?.mode, 'stopped')
})
