/** Where a post can be shared, with its title and link filled in. Instagram and TikTok have no web share link. */
export function shareTargets(title: string, url: string) {
  const text = `${title}, from the AWS Student Builder Group at UCC`;
  const enc = encodeURIComponent;
  return [
    { kind: 'x' as const, label: 'Share on X', href: `https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}` },
    { kind: 'linkedin' as const, label: 'Share on LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { kind: 'whatsapp' as const, label: 'Share on WhatsApp', href: `https://wa.me/?text=${enc(`${text}\n${url}`)}` },
    { kind: 'email' as const, label: 'Share by email', href: `mailto:?subject=${enc(title)}&body=${enc(`${text}\n\n${url}`)}` },
  ];
}
