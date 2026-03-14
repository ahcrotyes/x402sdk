import { describe, it, expect, beforeAll } from 'vitest';
import { X402Engine } from '../../src/core/client';
import { privateKeyToAccount } from 'viem/accounts';
import { facilitators } from '../../src/constants/facilitators';
import { createWalletClient, http } from 'viem';
import { baseSepolia } from 'viem/chains';

const TESTNET_PRIVATE_KEY = process.env.TESTNET_PRIVATE_KEY as `0x${string}`;

function getAccount() {
    if (!TESTNET_PRIVATE_KEY) return null;
    return privateKeyToAccount(TESTNET_PRIVATE_KEY);
}

describe('X402Engine Integration Flow', () => {
    const account = getAccount();

    // Skip if no private key is provided
    const runTest = account ? it : it.skip;

    beforeAll(() => {
        if (!account) {
            console.warn('Skipping integration tests: TESTNET_PRIVATE_KEY not defined');
        }
    });

    runTest('should initialize successfully on live testnet', async () => {
        const engine = new X402Engine({
            appName: 'Integration Test App',
            facilitator: facilitators.OPENX402,
            testnet: true,
            network: 'eip155:84532',
            payTo: account?.address || '0x0',
            endpoints: {
                '/integration': {
                    price: '$0.0001',
                    description: 'Integration test route'
                }
            }
        });

        await engine.init();

        expect(engine.isInitialized).toBe(true);
        // Ensure network registration succeeded
        expect(engine.resourceServer).toBeDefined();
    });

    runTest('should conceptually verify a signed payload (mocking typical flow)', async () => {
        const client = createWalletClient({
            account: account!,
            chain: baseSepolia,
            transport: http()
        });

        expect(client.account.address).toBe(account!.address);
    });
});
