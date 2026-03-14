import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ExpressPaymentMiddleware } from '../../src/adapters/express';
import { X402MiddlewareConfig } from '../../src/core/types';
import { Request, Response, NextFunction } from 'express';

const { mockInit, mockRequiresPayment, mockProcessHTTPRequest } = vi.hoisted(() => {
    return {
        mockInit: vi.fn(),
        mockRequiresPayment: vi.fn(),
        mockProcessHTTPRequest: vi.fn()
    };
});

vi.mock('@x402/core/server', () => {
    return {
        x402HTTPResourceServer: class {
            constructor() { }
            requiresPayment = mockRequiresPayment;
            processHTTPRequest = mockProcessHTTPRequest;
        }
    };
});

vi.mock('../../src/core/client', () => {
    return {
        X402Engine: class {
            resourceServer = {};
            init = mockInit;
            isInitialized = false;
            constructor() { }
        }
    };
});

describe('ExpressPaymentMiddleware Unit', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize engine if not initialized', async () => {
        const middleware = ExpressPaymentMiddleware({} as unknown as X402MiddlewareConfig);
        mockRequiresPayment.mockReturnValue(false); // Skip further processing

        const req = { header: vi.fn() } as unknown as Request;
        const res = {} as Response;
        const next = vi.fn() as unknown as NextFunction;

        await middleware(req, res, next);

        expect(mockInit).toHaveBeenCalled();
        expect(next).toHaveBeenCalled();
    });

    it('should call next if requiresPayment is false', async () => {
        const middleware = ExpressPaymentMiddleware({} as unknown as X402MiddlewareConfig);
        mockRequiresPayment.mockReturnValue(false);

        const req = { header: vi.fn() } as unknown as Request;
        const res = {} as Response;
        const next = vi.fn() as unknown as NextFunction;

        await middleware(req, res, next);

        expect(mockRequiresPayment).toHaveBeenCalled();
        expect(mockProcessHTTPRequest).not.toHaveBeenCalled();
        expect(next).toHaveBeenCalled();
    });

    it('should return 402 with challenge if payment-error returned', async () => {
        const middleware = ExpressPaymentMiddleware({} as unknown as X402MiddlewareConfig);
        mockRequiresPayment.mockReturnValue(true);
        mockProcessHTTPRequest.mockResolvedValue({
            type: 'payment-error',
            response: {
                status: 402,
                headers: { 'payment-required': 'MockChallenge' },
                body: { error: 'Payment Required' }
            }
        });

        const req = { header: vi.fn(), query: {} } as unknown as Request;
        const res = {
            status: vi.fn().mockReturnThis(),
            set: vi.fn().mockReturnThis(),
            json: vi.fn()
        } as unknown as Response;
        const next = vi.fn() as unknown as NextFunction;

        await middleware(req, res, next);

        expect(mockRequiresPayment).toHaveBeenCalled();
        expect(mockProcessHTTPRequest).toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(402);
        expect(res.set).toHaveBeenCalledWith('payment-required', 'MockChallenge');
        expect(res.json).toHaveBeenCalledWith({ error: "Payment Required" });
        expect(next).not.toHaveBeenCalled();
    });
});
