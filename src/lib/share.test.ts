import { describe, expect, it } from 'vitest';
import { shareTargets } from './share';

describe('shareTargets', () => {
  it('fills in the title and link for each network', () => {
    const targets = Object.fromEntries(shareTargets('Hosting on S3 & CloudFront', 'https://awssbgucc.com/blog/s3').map((t) => [t.kind, t.href]));
    expect(targets.x).toBe('https://x.com/intent/post?text=Hosting%20on%20S3%20%26%20CloudFront%2C%20from%20the%20AWS%20Student%20Builder%20Group%20at%20UCC&url=https%3A%2F%2Fawssbgucc.com%2Fblog%2Fs3');
    expect(targets.linkedin).toContain('url=https%3A%2F%2Fawssbgucc.com%2Fblog%2Fs3');
    expect(decodeURIComponent(targets.whatsapp)).toContain('Hosting on S3 & CloudFront, from the AWS Student Builder Group at UCC\nhttps://awssbgucc.com/blog/s3');
    expect(targets.email).toMatch(/^mailto:\?subject=Hosting/);
  });
});
