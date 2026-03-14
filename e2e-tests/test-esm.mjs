import assert from 'assert';
import { X402Engine, HonoPaymentMiddleware, ExpressPaymentMiddleware } from 'x402sdk';

console.log("Testing ESM Import...");

try {
    assert(X402Engine, 'X402Engine should be exported in ESM');
    assert(HonoPaymentMiddleware, 'HonoPaymentMiddleware should be exported in ESM');
    assert(ExpressPaymentMiddleware, 'ExpressPaymentMiddleware should be exported in ESM');

    // Quick instantiation test
    const engine = new X402Engine({});
    assert(engine.isInitialized === false, 'Engine instance default state failed');

    console.log("✅ ESM Import Passed");
} catch (error) {
    console.error("❌ ESM Import Failed:", error.message);
    process.exit(1);
}
