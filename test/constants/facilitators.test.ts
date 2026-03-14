import { describe, it, expect } from 'vitest';
import { facilitators } from '../../src/constants/facilitators';

describe('facilitators', () => {
    it('should have the correct OPENX402 URL', () => {
        expect(facilitators.OPENX402).toBe('https://facilitator.openx402.ai');
    });

    it('should have the correct LOCAL URL', () => {
        expect(facilitators.LOCAL).toBe('http://localhost:3000');
    });
});
