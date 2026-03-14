import { HTTPFacilitatorClient, x402ResourceServer, PaywallProvider } from '@x402/core/server';
import { ExactEvmScheme } from '@x402/evm/exact/server';
import { createPaywall } from '@x402/paywall';
import { evmPaywall } from '@x402/paywall/evm';
import { X402MiddlewareConfig } from './types';
import { facilitators } from '../constants/facilitators';

export class X402Engine {
    public resourceServer: x402ResourceServer;
    public paywall: PaywallProvider | undefined;
    public isInitialized: boolean = false;

    constructor(config: X402MiddlewareConfig) {
        const facilitatorClient = new HTTPFacilitatorClient({
            url: config.facilitator || facilitators.OPENX402,
        });

        if (config.paywall) {
            this.paywall = createPaywall()
                .withNetwork(evmPaywall)
                .withConfig({
                    appName: config.appName || 'x402 App',
                    testnet: config.testnet || false,
                })
                .build();
        }

        // Requires dynamic import or agnostic resource server depending on underlying x402 implementation
        // Assuming x402ResourceServer logic can be separated from Hono context
        this.resourceServer = new x402ResourceServer(facilitatorClient).register(
            (config.network || 'eip155:8453') as `${string}:${string}`,
            new ExactEvmScheme()
        );
    }

    async init() {
        if (typeof this.resourceServer.initialize === 'function') {
            await this.resourceServer.initialize();
        }
        this.isInitialized = true;
    }
}
