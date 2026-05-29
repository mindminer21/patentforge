import { PatentClaim } from 'patentforge-shared';

export const mockClaims: PatentClaim[] = Array.from({ length: 15 }).map((_, idx) => ({
  number: idx + 1,
  text: idx === 0 ? 'A method comprising: receiving, by a processor, an event; invalidating, by the processor, a key.' : `The method of claim 1, further comprising step ${idx}.`,
  type: idx === 0 ? 'independent' : 'dependent',
  claimType: 'method',
  dependsOn: idx === 0 ? undefined : 1,
}));
