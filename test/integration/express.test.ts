import { describe, it, expect, beforeAll } from 'vitest';
import { ExpressPaymentMiddleware } from '../../src/adapters/express';
import { privateKeyToAccount } from 'viem/accounts';
import { facilitators } from '../../src/constants/facilitators';

const TESTNET_PRIVATE_KEY = process.env.TESTNET_PRIVATE_KEY as `0x${string}`;

function getAccount() {
    if (!TESTNET_PRIVATE_KEY) return null;
    return privateKeyToAccount(TESTNET_PRIVATE_KEY);
}

describe('Express Adapter Integration', () => {
    const account = getAccount();
    const runTest = account ? it : it.skip;

    beforeAll(() => {
        if (!account) {
            console.warn('Skipping Express integration tests: TESTNET_PRIVATE_KEY not defined');
        }
    });

    runTest('should intercept unpaid request with 402 challenge', async () => {
        const middleware = ExpressPaymentMiddleware({
            network: 'eip155:84532', // Base Sepolia
            facilitator: facilitators.OPENX402,
            testnet: false,
            payTo: account?.address || '0x0',
            endpoints: {
                '/api/data': {
                    price: '$0.01',
                    description: 'Integration test Data'
                }
            }
        });

        // We use an internal mock req/res since we're not binding to a port
        // Express requires HTTP objects to mock completely, but since 
        // the middleware only inspects headers we can construct a mock.

        const req = {
            method: 'GET',
            path: '/api/data',
            headers: {},
            header: (name: string) => undefined,
        } as any;

        let statusPassed = 0;
        let authHeader = '';

        const res = {
            status: (s: number) => { statusPassed = s; return res; },
            set: (name: string, val: string) => {
                if (name.toLowerCase() === 'payment-required') authHeader = val;
                return res;
            },
            json: (payload: any) => { return res; }
        } as any;

        const next = () => {
            throw new Error("Next should not be called on unpaid request");
        };

        await middleware(req, res, next);

        expect(statusPassed).toBe(402);
        expect(authHeader).toContain('eyJ');
    });
});
