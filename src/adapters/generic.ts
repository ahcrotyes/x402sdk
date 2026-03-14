import { X402Engine } from '../core/client';
import { X402MiddlewareConfig } from '../core/types';

export const GenericPaymentAdapter = (config: X402MiddlewareConfig) => {
    const engine = new X402Engine(config);
    return engine;
};
