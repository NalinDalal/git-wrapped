/**
 * Small deterministic PRNG (mulberry32) so backdrop layouts vary per user
 * without using Math.random.
 */
export function mulberry32(seed: number): () => number {
    let t = seed >>> 0;
    return () => {
        t += 0x6d2b79f5;
        let r = Math.imul(t ^ (t >>> 15), t | 1);
        r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
}

/** Hash a string into a 32-bit seed. */
export function hashSeed(input: string): number {
    let h = 2166136261;
    for (let i = 0; i < input.length; i++) {
        h ^= input.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/** Convenience: returns a PRNG for a string seed. */
export function prng(seed: string): () => number {
    return mulberry32(hashSeed(seed || "git-wrapped"));
}
