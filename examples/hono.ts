import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { HonoPaymentMiddleware, facilitators } from '../src';

const app = new Hono();
const port = 3001;

// Change to your registered wallet address in the facilitator; e.g https://openx402.ai/register
const walletAddress = '0x1A1a1a1A1a1A1a1A1a1A1a1A1a1a1a1A1a1A1a1A';

const paymentProtection = HonoPaymentMiddleware({
    network: 'eip155:84532', // Base Sepolia Testnet
    facilitator: facilitators.OPENX402,
    testnet: true,
    payTo: walletAddress,

    // add paywall, change to false if you dont want to use it
    paywall: true,

    endpoints: {
        '/api/exclusive': {
            price: '$0.15',
            description: 'Exclusive Private API Endpoint'
        }
    }
});

app.get('/', (c) => {
    return c.text('Welcome to the x402 SDK Hono Example! Visit /api/exclusive for the protected route.');
});

app.use('/api/*', paymentProtection);

app.get('/api/exclusive', (c) => {
    return c.json({
        success: true,
        message: 'Payment verified! You are accessing the exclusive zone.'
    });
});

console.log(`🚀 Hono Example Server running at http://localhost:${port}`);
console.log(`Test the free route: http://localhost:${port}/`);
console.log(`Test the premium route (Should return 402): http://localhost:${port}/api/exclusive`);

serve({
    fetch: app.fetch,
    port
});
