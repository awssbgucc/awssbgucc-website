import { Marked, type Tokens } from 'marked';
import { EMAIL_STYLE, escapeHtml, type EmailIdentity } from './layout';

/**
 * Turns a newsletter body (Markdown, as the editor saves it) into email HTML with inline styles. Raw HTML in the body is
 * shown as text, and links only keep http, https and mailto addresses, so a body can never inject markup.
 */
export function markdownToEmailHtml(markdown: string, identity: EmailIdentity = 'group') {
  const look = EMAIL_STYLE.LOOK[identity];
  const { SANS, MONO } = EMAIL_STYLE;
  const text = `font-family:${SANS};font-size:15px;line-height:1.65;color:${look.text};`;

  const marked = new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      html({ text: raw }: Tokens.HTML | Tokens.Tag) {
        return escapeHtml(raw);
      },
      heading({ tokens, depth }: Tokens.Heading) {
        const size = depth <= 1 ? 22 : depth === 2 ? 19 : 16;
        return `<h${Math.min(depth + 1, 4)} style="margin:26px 0 10px;font-family:${identity === 'group' ? MONO : SANS};font-size:${size}px;line-height:1.3;font-weight:700;color:${look.strong};">${this.parser.parseInline(tokens)}</h${Math.min(depth + 1, 4)}>`;
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        return `<p style="margin:0 0 16px;${text}">${this.parser.parseInline(tokens)}</p>`;
      },
      list(token: Tokens.List) {
        const tag = token.ordered ? 'ol' : 'ul';
        const items = token.items.map((item) => `<li style="margin:0 0 6px;">${this.parser.parse(item.tokens).replace(/^<p[^>]*>|<\/p>$/g, '')}</li>`).join('');
        return `<${tag} style="margin:0 0 16px;padding-left:22px;${text}">${items}</${tag}>`;
      },
      blockquote({ tokens }: Tokens.Blockquote) {
        return `<blockquote style="margin:0 0 16px;padding:4px 0 4px 16px;border-left:3px solid ${look.strip[identity === 'group' ? 1 : 3]};">${this.parser.parse(tokens)}</blockquote>`;
      },
      code({ text: code }: Tokens.Code) {
        return `<pre style="margin:0 0 16px;padding:14px 16px;background:${look.panel};font-family:${MONO};font-size:13px;line-height:1.55;color:${look.strong};white-space:pre-wrap;">${escapeHtml(code)}</pre>`;
      },
      codespan({ text: code }: Tokens.Codespan) {
        return `<code style="padding:1px 5px;background:${look.panel};font-family:${MONO};font-size:13px;">${escapeHtml(code)}</code>`;
      },
      hr() {
        return `<hr style="border:0;border-top:1px solid ${look.rule};margin:24px 0;" />`;
      },
      strong({ tokens }: Tokens.Strong) {
        return `<strong style="font-weight:700;color:${look.strong};">${this.parser.parseInline(tokens)}</strong>`;
      },
      link({ href, tokens }: Tokens.Link) {
        const label = this.parser.parseInline(tokens);
        if (!/^(https?:|mailto:)/i.test(href)) return label;
        return `<a href="${escapeHtml(href)}" style="color:${look.accent};text-decoration:underline;text-underline-offset:3px;">${label}</a>`;
      },
      image({ href, text: alt }: Tokens.Image) {
        if (!/^https:/i.test(href)) return escapeHtml(alt);
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(alt)}" width="544" style="display:block;max-width:100%;height:auto;margin:0 0 16px;border:0;" />`;
      },
    },
  });

  return marked.parse(markdown.replace(/\r\n/g, '\n').trim(), { async: false });
}

/** The same body as plain text, for the text part of the email. */
export function markdownToText(markdown: string) {
  return markdown
    .replace(/\r\n/g, '\n')
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1$2')
    .replace(/^>\s?/gm, '')
    .trim();
}
