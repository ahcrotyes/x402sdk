import { describe, it, expect, vi } from 'vitest';
import { GenericPaymentAdapter } from '../../src/adapters/generic';
import { X402MiddlewareConfig } from '../../src/core/types';
import { X402Engine } from '../../src/core/client';

vi.mock('../../src/core/client', () => {
    return {
        X402Engine: class {
            config: unknown;
            isEngine: boolean;
            constructor(config: unknown) {
                this.config = config;
                this.isEngine = true;
            }
        }
    };
});

describe('GenericPaymentAdapter', () => {
    it('should return an engine instance', () => {
        const config: unknown = { appName: 'Test' };
        const adapter = GenericPaymentAdapter(config as X402MiddlewareConfig);

        expect((adapter as unknown as { config: unknown }).config).toBe(config);
        expect((adapter as unknown as { isEngine: boolean }).isEngine).toBe(true);
    });
});
