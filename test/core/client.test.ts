import { describe, it, expect, vi, beforeEach } from 'vitest';
import { X402Engine } from '../../src/core/client';
import { X402MiddlewareConfig } from '../../src/core/types';

// Mock the dependencies
vi.mock('@x402/core/server', () => {
    return {
        HTTPFacilitatorClient: class {
            config: unknown;
            constructor(config: unknown) {
                this.config = config;
            }
        },
        x402ResourceServer: class {
            register = vi.fn().mockImplementation(() => {
                return {
                    initialize: vi.fn().mockResolvedValue(true)
                };
            })
        }
    };
});

vi.mock('@x402/evm/exact/server', () => {
    return {
        ExactEvmScheme: class {
            constructor() { }
        }
    };
});

const { mockWithNetwork } = vi.hoisted(() => {
    const build = vi.fn().mockReturnValue({ isPaywall: true });
    const withConfig = vi.fn().mockReturnValue({ build });
    const withNetwork = vi.fn().mockReturnValue({ withConfig });
    return { mockBuild: build, mockWithConfig: withConfig, mockWithNetwork: withNetwork };
});

vi.mock('@x402/paywall', () => {
    return {
        createPaywall: vi.fn().mockReturnValue({
            withNetwork: mockWithNetwork
        })
    };
});

vi.mock('@x402/paywall/evm', () => {
    return {
        evmPaywall: {}
    };
});



describe('X402Engine', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should initialize with default facilitator', () => {
        const engine = new X402Engine({} as X402MiddlewareConfig);
        expect(engine).toBeDefined();
        // resourceServer is registered, testing the flow works
        expect(engine.resourceServer).toBeDefined();
    });

    it('should build paywall if config.paywall is true', () => {
        const engine = new X402Engine({ paywall: true } as X402MiddlewareConfig);
        expect(engine.paywall).toBeDefined();
        expect((engine.paywall as unknown as { isPaywall: boolean })?.isPaywall).toBe(true);
    });

    it('should not build paywall if config.paywall is false', () => {
        const engine = new X402Engine({ paywall: false } as X402MiddlewareConfig);
        expect(engine.paywall).toBeUndefined();
    });

    it('init method should call resourceServer.initialize', async () => {
        const engine = new X402Engine({} as X402MiddlewareConfig);
        engine.resourceServer.initialize = vi.fn().mockResolvedValue(true);
        await engine.init();
        expect(engine.resourceServer.initialize).toHaveBeenCalled();
    });
});
