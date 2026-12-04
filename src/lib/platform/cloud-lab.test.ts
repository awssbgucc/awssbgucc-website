import { describe, expect, it } from 'vitest';
import { findCopyIssues } from '@/lib/copy-rules';
import { ARCHITECTURE_BLUEPRINTS, INCIDENT_SCENARIOS } from './cloud-lab';

describe('cloud lab content', () => {
  it('has unique blueprint keys and node ids', () => {
    const keys = ARCHITECTURE_BLUEPRINTS.map((b) => b.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const bp of ARCHITECTURE_BLUEPRINTS) {
      expect(bp.nodes.length).toBeGreaterThanOrEqual(4);
      const nodeIds = bp.nodes.map((n) => n.id);
      expect(new Set(nodeIds).size).toBe(nodeIds.length);
    }
  });

  it('has valid options and answer indices on every incident scenario', () => {
    const ids = INCIDENT_SCENARIOS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const scenario of INCIDENT_SCENARIOS) {
      expect(scenario.options).toHaveLength(4);
      expect(scenario.correctIndex).toBeGreaterThanOrEqual(0);
      expect(scenario.correctIndex).toBeLessThan(4);
    }
  });

  it('passes copy rules without em dashes or banned phrases', () => {
    expect(findCopyIssues(JSON.stringify({ ARCHITECTURE_BLUEPRINTS, INCIDENT_SCENARIOS }))).toEqual([]);
  });
});
