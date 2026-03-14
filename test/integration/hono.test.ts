import { describe, it, expect, beforeAll } from 'vitest';
import { Hono } from 'hono';
import { HonoPaymentMiddleware } from '../../src/adapters/hono';
import { privateKeyToAccount } from 'viem/accounts';
import { facilitators } from '../../src/constants/facilitators';

const TESTNET_PRIVATE_KEY = process.env.TESTNET_PRIVATE_KEY as `0x${string}`;

function getAccount() {
    if (!TESTNET_PRIVATE_KEY) return null;
    return privateKeyToAccount(TESTNET_PRIVATE_KEY);
}

describe('Hono Adapter Integration', () => {
    const account = getAccount();
    const runTest = account ? it : it.skip;

    beforeAll(() => {
        if (!account) {
            console.warn('Skipping Hono integration tests: TESTNET_PRIVATE_KEY not defined');
        }
    });

    runTest('should intercept unpaid request with 402 challenge', async () => {
        const app = new Hono();

        app.use('/protected', HonoPaymentMiddleware({
            network: 'eip155:84532', // Base Sepolia
            facilitator: facilitators.OPENX402,
            testnet: false,
            payTo: account?.address || '0x0',
            endpoints: {
                '/protected': {
                    price: '$0.01',
                    description: 'Integration test'
                }
            }
        }));

        app.get('/protected', (c) => c.json({ data: 'secret' }));

        const req = new Request(`${facilitators.OPENX402}/protected`);
        const res = await app.request(req);

        // Should return 402 Payment Required because no token is attached
        expect(res.status).toBe(402);

        const challenge = res.headers.get('payment-required');
        expect(challenge).toBeDefined();
        expect(challenge).toContain('eyJ'); // Base64 chunk validation of the payment requirements
    });
});
