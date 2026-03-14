import { paymentMiddleware } from '@x402/hono';
import { X402Engine } from '../core/client';
import { X402MiddlewareConfig } from '../core/types';
import { Context, Next } from 'hono';
import { RoutesConfig } from '@x402/core/server';

export const HonoPaymentMiddleware = (config: X402MiddlewareConfig) => {
    const engine = new X402Engine(config);

    const routeConfigs: RoutesConfig = {};
    if (config.endpoints) {
        for (const [route, routeConfig] of Object.entries(config.endpoints)) {
            routeConfigs[route] = {
                accepts: [{
                    scheme: 'exact',
                    price: routeConfig.price,
                    network: (config.network || 'eip155:8453') as `${string}:${string}`,
                    payTo: (config.payTo || '') as string,
                }],
                description: routeConfig.description,
                mimeType: routeConfig.mimeType || 'application/json',
            };
        }
    }

    return async (c: Context, next: Next) => {
        if (!engine.isInitialized) {
            await engine.init();
        }

        const x402MW = paymentMiddleware(
            routeConfigs,
            engine.resourceServer,
            undefined,
            config.paywall ? engine.paywall : undefined,
            false
        );

        return x402MW(c, next);
    };
};
