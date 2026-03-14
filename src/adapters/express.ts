import { X402Engine } from '../core/client';
import { X402MiddlewareConfig } from '../core/types';
import { Request, Response, NextFunction } from 'express';
import { RoutesConfig, x402HTTPResourceServer, HTTPAdapter } from '@x402/core/server';

class ExpressAdapter implements HTTPAdapter {
    constructor(private req: Request) { }
    getHeader(name: string): string | undefined { return this.req.header(name); }
    getMethod(): string { return this.req.method; }
    getPath(): string { return this.req.path; }
    getUrl(): string { return this.req.originalUrl || this.req.url; }
    getAcceptHeader(): string { return this.req.header('Accept') || ''; }
    getUserAgent(): string { return this.req.header('User-Agent') || ''; }
    getQueryParams(): Record<string, string | string[]> { return this.req.query as Record<string, string | string[]>; }
    getQueryParam(name: string): string | string[] | undefined { return this.req.query[name] as string | string[] | undefined; }
    getBody(): unknown { return this.req.body; }
}

export const ExpressPaymentMiddleware = (config: X402MiddlewareConfig) => {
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
            } as any;
        }
    }

    let httpServer: x402HTTPResourceServer | undefined;

    return async (req: Request, res: Response, next: NextFunction) => {
        if (!engine.isInitialized) {
            await engine.init();
        }

        if (!httpServer) {
            httpServer = new x402HTTPResourceServer(engine.resourceServer, routeConfigs);
            if (config.paywall && engine.paywall) {
                httpServer.registerPaywallProvider(engine.paywall);
            }
        }

        const adapter = new ExpressAdapter(req);
        const context = {
            adapter,
            path: req.path,
            method: req.method,
            paymentHeader: adapter.getHeader('payment-signature') || adapter.getHeader('x-payment')
        };

        if (!httpServer.requiresPayment(context)) {
            return next();
        }

        const result = await httpServer.processHTTPRequest(context);

        if (result.type === 'no-payment-required') {
            return next();
        }

        if (result.type === 'payment-error') {
            const { response } = result;
            Object.entries(response.headers).forEach(([key, value]) => {
                res.set(key, value);
            });
            if (response.isHtml) {
                return res.status(response.status).send(response.body);
            } else {
                return res.status(response.status).json(response.body || {});
            }
        }

        if (result.type === 'payment-verified') {
            return next();
        }
    };
};
