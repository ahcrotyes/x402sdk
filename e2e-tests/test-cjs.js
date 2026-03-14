const assert = require('assert');
const { X402Engine, HonoPaymentMiddleware, ExpressPaymentMiddleware } = require('x402sdk');

console.log("Testing CommonJS Import...");

try {
    assert(X402Engine, 'X402Engine should be exported in CJS');
    assert(HonoPaymentMiddleware, 'HonoPaymentMiddleware should be exported in CJS');
    assert(ExpressPaymentMiddleware, 'ExpressPaymentMiddleware should be exported in CJS');

    // Quick instantiation test
    const engine = new X402Engine({});
    assert(engine.isInitialized === false, 'Engine instance default state failed');

    console.log("✅ CJS Import Passed");
} catch (error) {
    console.error("❌ CJS Import Failed:", error.message);
    process.exit(1);
}
