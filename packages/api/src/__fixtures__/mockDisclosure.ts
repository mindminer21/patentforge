import { InventionDisclosure } from 'patentforge-shared';

export const mockDisclosure: InventionDisclosure = {
  title: 'Distributed Cache Invalidation System with Predictive Prefetching',
  problems: [{ title: 'Stale Cache Data in Distributed Systems', body: 'In distributed computing environments, multiple cache nodes must maintain consistency with a backing data store. Existing cache invalidation approaches such as time-to-live expiry and manual invalidation suffer from significant latency between data store updates and cache invalidation, resulting in stale data being served to clients. Neither approach anticipates future data access patterns.' }],
  solutions: [{ title: 'Event-Driven Cache Invalidation with ML-Based Prefetch Prediction', body: 'A cache management system receives change data capture events and invalidates keys through a message bus while proactively prefetching likely keys using a model. This architecture reduces stale reads and lowers miss latency by keeping popular keys warm after invalidation events across distributed nodes with consistency safeguards.', components: [{ title: 'CDC Event Listener', description: 'Subscribes to change log stream.' }] }],
  application: { title: 'Distributed Cache Invalidation System with Predictive Prefetching' },
};
