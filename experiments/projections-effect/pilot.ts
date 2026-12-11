import {Context, Effect, Layer} from 'effect'
import {createBridge} from '../../packages/premiere/src/bridge.js'

type Bridge = ReturnType<typeof createBridge>

export const PremiereBridge = Context.Service<Bridge>('adobe-mcp/PremiereBridge')
export const BridgeHealth = Context.Service<{
  status: Effect.Effect<Awaited<ReturnType<Bridge['status']>>, Error>
}>('adobe-mcp/BridgeHealth')

export const PremiereBridgeLive = Layer.effect(
  PremiereBridge,
  Effect.acquireRelease(
    Effect.tryPromise({
      try: async () => {
        const bridge = createBridge({port: 0, log: () => {}})
        await bridge.start()
        return bridge
      },
      catch: cause => new Error('Could not start the Premiere bridge', {cause}),
    }),
    bridge => Effect.promise(() => bridge.stop()),
  ),
)

export const BridgeHealthLive = Layer.effect(
  BridgeHealth,
  Effect.gen(function* () {
    const bridge = yield* PremiereBridge
    return {
      status: Effect.tryPromise({
        try: () => bridge.status(),
        catch: cause => new Error('Could not read the Premiere bridge status', {cause}),
      }),
    }
  }),
).pipe(Layer.provide(PremiereBridgeLive))

export const readBridgeHealth = Effect.gen(function* () {
  const health = yield* BridgeHealth
  return yield* health.status
}).pipe(Effect.provide(BridgeHealthLive))
