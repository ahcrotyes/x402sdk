import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HonoPaymentMiddleware } from '../../src/adapters/hono';
import { X402MiddlewareConfig } from '../../src/core/types';
import { Context } from 'hono';

const { mockInit, mockPaymentMiddlewareReturn } = vi.hoisted(() => {
    return {
        mockInit: vi.fn(),
        mockPaymentMiddlewareReturn: vi.fn()
    };
});

vi.mock('@x402/hono', () => {
    return {
        paymentMiddleware: vi.fn().mockReturnValue(mockPaymentMiddlewareReturn)
    };
});

vi.mock('../../src/core/client', () => {
    return {
        X402Engine: class {
            resourceServer = { isInitialized: false };
            init = mockInit;
            paywall = 'MockPaywall';
            constructor() { }
        }
    };
});

describe('HonoPaymentMiddleware', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should build routeConfigs and call x402MW', async () => {
        const middleware = HonoPaymentMiddleware({
            network: 'eip155:10',
            payTo: '0xabc',
            endpoints: {
                '/premium': {
                    price: '$0.01',
                    description: 'Premium Route',
                }
            }
        } as unknown as X402MiddlewareConfig);

        const c = {} as Context;
        const next = vi.fn();

        // paymentMiddleware mock config assertion could be added here

        await middleware(c, next);

        expect(mockInit).toHaveBeenCalled();
        expect(mockPaymentMiddlewareReturn).toHaveBeenCalledWith(c, next);
    });
});
