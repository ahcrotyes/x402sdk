import dotenv from 'dotenv';
dotenv.config();

// Enforce required variables for integration tests
if (process.env.TEST_ENV === 'integration' && !process.env.TESTNET_PRIVATE_KEY) {
    throw new Error('TESTNET_PRIVATE_KEY is required for integration tests');
}
