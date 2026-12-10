import { z } from 'zod';

// CSP tanpa 'unsafe-eval': matikan JIT Zod.
z.config({ jitless: true });
