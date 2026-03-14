import express from 'express';
import { ExpressPaymentMiddleware, facilitators } from '../src';

const app = express();
const port = 3000;

// Change to your registered wallet address in the facilitator; e.g https://openx402.ai/register
const walletAddress = '0x1A1a1a1A1a1A1a1A1a1A1a1A1a1a1a1A1a1A1a1A';

const paymentProtection = ExpressPaymentMiddleware({
    network: 'eip155:84532', // Base Sepolia Testnet
    facilitator: facilitators.OPENX402, // The generic AI clearing house
    testnet: true,
    payTo: walletAddress,

    // add paywall, change to false if you dont want to use it
    paywall: true,

    // Declare which endpoints cost money!
    endpoints: {
        '/api/premium': {
            price: '$0.05',
            description: 'Premium AI Generation API'
        }
    }
});

app.use(express.json());

app.get('/', (req, res) => {
    res.send('Welcome to the x402 SDK Express Example! Vist /api/premium for the protected route.');
});

app.use(paymentProtection);

app.get('/api/premium', (req, res) => {
    res.json({
        success: true,
        message: 'Payment verified! Here is your premium data.',
        data: 'Secret 12345'
    });
});

app.listen(port, () => {
    console.log(`🚀 Express Example Server running at http://localhost:${port}`);
    console.log(`Test the free route: http://localhost:${port}/`);
    console.log(`Test the premium route (Should return 402): http://localhost:${port}/api/premium`);
});
