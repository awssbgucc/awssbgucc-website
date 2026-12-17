# Compliance

These rules come from the AWS Student Builder Group Leader Handbook, the AWS Student Community Day Playbook, and the public AWS Trademark Guidelines (updated 17 July 2026). Do not change anything here without Joel's sign-off.

Joel, 10 Dec 2026: the interim identity kit in `brand-kit/` is applied as the kit shows it. Where a rule here disagreed with the kit (orange, the campus name, the chip, the share image), it has been rewritten to match.

## What the program allows

- The handbook says leaders may create social media accounts and websites for their group.
- Use the official Student Builder Group logo. Since Dec 2026 that is the identity in `brand-kit/`: the aws + pixel mark + "Builder Groups" lockup (interim) and the standalone pixel mark (final). The campus name goes in a separate chip next to the lockup, the way the Brand Asset Generator adds it.
- Do not present the group as an AWS employee group.
- The SCD Playbook says logos and fonts are provided in Box, logos must not be recoloured or stretched, and the primary font is Amazon Ember.

## Rules for this codebase

### Logos

1. Use only the logo files from the kit, placed in `public/brand/` and named in `src/lib/brand.ts`. Never redraw, recolour, stretch, crop or add effects to them, and never place anything inside them. The lockup never moves; the pixel mark may move only as its own squares appearing and disappearing in place (Joel, 10 Dec 2026, docs/DESIGN.md Motion). The standalone mark is 25 flat squares, so `<PixelMark>` draws it exactly from the kit's values.
   - The lockup only exists with white lettering. On light backgrounds use the `-on-black` file or the standalone pixel mark.
   - The campus name is a separate chip beside or under the lockup, never part of it.
   - The Student Community Day mark (`public/brand/scd/`, `SCD_BRAND` in `src/lib/brand.ts`, from the event's designer, 15 Dec 2026) follows the same rule. It appears only on the AWS Student Community Day pages: in the header after the SBG pixel mark, which still leads home, and in the closing band. Use the on-dark file on dark and the on-light file on light; the stacked mark has only an on-dark file, so it sits only on dark.
   - The mark's lettering reads "AWS Student Community Day Cape Coast 2027", the name in rule 8. **TODO(joel):** ask the designer to drop the www.awssbgucc.com line from the flyers (rule 14).
2. Never use the AWS logo on its own or the "Powered by AWS" logo. The aws mark appears only inside the SBG lockup from the kit, with one exception Joel decided (the Community Day hero, below).
   - Joel, 11 Nov 2026: our own published event flyers may be shown whole, as published, even where the artwork includes the AWS logo (the Freshers Onboarding flyer). The site itself still never places the logo.
   - Joel, 15 Dec 2026, decided the AWS logo leads the AWS Student Community Day hero, as the first of the event name's three lines (the logo, "Student Community Day", "Cape Coast"). It appears there and nowhere else, and the heading still reads as the full name in rule 8, because "AWS" is the image's alt text. The on-light file (`public/brand/aws/aws-logo-on-light.webp`, `AWS_LOGO` in `src/lib/brand.ts`) is the file Joel supplied, unchanged. Neither kit has an on-dark file, so `aws-logo-on-dark.webp` is that file with the dark lettering turned white and the orange smile kept, the way AWS sets its logo on dark backgrounds. **TODO(joel):** AWS reserves its logo for its own use and uses it approves; confirm with the program team that a student group's event page may show it, and swap in their official on-dark file if they have one.
3. The SBG lockup appears in the header, the footer brand row, the portal and dashboard marks and the share image. It is never larger than the content around it and never used as a background pattern.
4. The standalone pixel mark is the final SBG logo. Use it where the lockup does not fit or the background is light: the 404, admin sign-in, About and the pass download. Its colours and row order never change. (The old purple pixel chip is retired.)

### UCC crest

5. The University of Cape Coast crest belongs to the university. The pixel version is a modified form of it, so it needs the university's approval before it goes live.
   - **TODO(joel):** ask UCC (the Directorate of Public Affairs or whichever office manages the university's identity) in writing. Show them `assets/pixel-art/ucc-crest-preview.png`.
   - The crest renders only when the `uccCrestApproved` setting is on. It ships off.
6. The crest only ever signals where the group is based. Never place it next to sponsor logos, and never write anything that implies the university runs or endorses the group, unless that becomes true.

### Naming

7. The group's name is "AWS Student Builder Group at University of Cape Coast". Short form in running text: "AWS SBG UCC". Do not invent other variants.
8. The Community Day is "AWS Student Community Day Cape Coast" (Joel, 15 Dec 2026), capitalised exactly like that, the name on the event's own mark. Without the place it is "AWS Student Community Day". It always starts with "AWS": never "Student Community Day" alone, in headings, buttons, links or metadata. The Playbook's longer form, "AWS Student Builder Groups Student Community Day Cape Coast", is not used on the site.
9. AWS product names are written in full and correctly: Amazon S3, AWS Lambda, AWS Builder Center, AWS Skill Builder. Never "Builder Centre", never "S3 bucket service".

### Look and feel

10. The AWS Trademark Guidelines forbid imitating the look and feel of any AWS website. So: no copy of the AWS or Builder Center header, nav, footer or page chrome, and no AWS product icons. The SBG identity is the program's own look and is used in full, including orange as one of its five brights (Joel, 10 Dec 2026).

### Affiliation wording

11. Footer line, exactly: "An independent, student-led community at the University of Cape Coast, part of the AWS Student Builder Groups program." (Updated by Joel, 23 Nov 2026.)
12. Never write "official AWS website", "powered by AWS", "sponsored by AWS", "endorsed by AWS", or "AWS partner". Never list AWS as a sponsor, unless AWS formally sponsors a specific event and that is confirmed in writing.
13. When describing what AWS provides, state the fact plainly: "Members get free access to AWS Skill Builder courses."

### Domain

14. The trademark guidelines say no domain name containing an AWS mark, and no AWS mark in a subdomain. So not `awssbgucc.com` and not `aws.something.com`.
    - Options without the mark: `sbgucc.com`, `uccbuilders.com`, or a page under a UCC domain if the department will host one.
    - Some groups use "aws" in their domain anyway. **TODO(joel):** ask the program team whether SBG sites have an exception before buying anything.
15. AWS marks may appear in URL paths for AWS-related content, for example `/events/intro-to-amazon-s3`.

### Events and links

16. Every public event page links to the AWS Event Terms: https://aws.amazon.com/events/terms/
17. Every event links to its Meetup listing. The site never takes RSVPs itself, because events must be on Meetup to count.
18. The Builder Center sign-up button always uses the group leader's tracked link, stored in Site Settings, never a bare builder.aws.com link.

### Content boundaries

19. No selling of products or services, and no competitor cloud content on any page, matching the handbook's event rules.
20. Sponsors appear as logos with a link and a short line about what they provided. Never tie a sponsor to students opening accounts or buying products.
21. Public bootcamp copy states the schedule and the goal only. Do not publish total week counts or planned breaks.
   - Joel, 11 Nov 2026: the Zero to Cloud Practitioner bootcamp may be described as 12 weeks, with its certification voucher terms as the group published them (consistent attendance and 70% or higher on the AWS Skill Builder practice exam). Its flyer may be shown.

### Social sharing images

22. Social media posts about the program must be made with the Brand Asset Generator. That rule covers social posts, not the website. The site's Open Graph image is generated in code from `BRAND_HEX` and follows the identity: black, square cells, the brand row and a glyph column.

## Program documents to check against

- AWS Student Builder Group Leader Handbook (Branding Guidelines section)
- AWS Student Community Day Playbook (Branding and Design, Event Website and Promotions)
- AWS Trademark Guidelines: https://aws.amazon.com/trademark-guidelines/
- Questions on trademark use: trademarks@amazon.com, or the group's AWS program contact first
