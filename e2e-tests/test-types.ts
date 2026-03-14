import { facilitators, X402Engine, X402MiddlewareConfig } from 'x402sdk';

// This file simply needs to compile successfully with `tsc --noEmit`
// It proves that the d.ts ambient types are properly packaged and mapped

const config: X402MiddlewareConfig = {
    appName: "Type Test",
    testnet: true,
    facilitator: facilitators.OPENX402
};

const engine = new X402Engine(config);
if (engine.isInitialized) {
    console.log("Engine type initialization checked");
}

console.log("✅ TypeScript Compilation Passed");
