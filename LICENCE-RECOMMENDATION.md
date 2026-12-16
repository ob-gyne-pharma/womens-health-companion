# Licence recommendation — Women & Families (womens-health-companion)

**Status: recommendation only. No licence has been chosen or applied, and no
`LICENSE` file has been added. The decision is Ahmed's.** This note is not
legal advice; before adopting, the chosen texts should be checked once by a
lawyer familiar with open-source / Creative Commons licensing, especially
because the content is health information for the public.

The repo is currently public with no licence. That means, by default, others
have no clear right to copy, adapt or redistribute the code or the content —
which works against both clinic/colleague sharing and any institutional
adoption, and leaves well-meaning reusers in legal limbo. Picking a licence
is therefore worth doing before wider distribution (clinic QR cards,
institutional one-pager), not after.

## The two candidate packages

Both packages split the project the same way, because code and health
content are different kinds of work:

- **Code** (HTML/CSS/JS, tools) under a software licence.
- **Content** (guide text, translations, country data, images created for
  the project) under a Creative Commons licence.
- **Name and logo reserved** in both packages (see below).

### Option A — Apache-2.0 (code) + CC BY 4.0 (content): maximise adoption

- Anyone — a clinic, an NGO, a ministry, a university, a company — may use,
  copy, adapt, translate and redistribute the code and content, including
  commercially, provided they give attribution (and, for Apache-2.0, keep
  notices; it also includes an explicit patent grant and a clear
  no-warranty / no-liability statement).
- Lowest possible friction for the agreed direction: a quiet
  clinic-and-colleague base plus one institutional door. Institutions'
  legal teams know Apache-2.0 and CC BY well and rarely block them.
- Cost of that openness: someone may take the app, rebrand it, close their
  copy and even charge for it, with no obligation to share improvements
  back or to keep the safety framing (red-flag-only symptom guidance,
  trust labels, emergency numbers) intact. Attribution is the only
  guaranteed thread back to the original.

### Option B — AGPL-3.0 (code) + CC BY-SA 4.0 (content): prevent closed copies

- Anyone may still use, adapt and redistribute, but derivatives must stay
  under the same licence: modified code offered over a network must come
  with its source (AGPL), and adapted content must be shared alike
  (CC BY-SA). A closed, proprietary copy is not permitted.
- This protects the commons: improvements, translations and corrections
  made by others remain available to everyone, and no one can enclose the
  project.
- Cost: adoption friction. AGPL in particular makes many institutional and
  commercial legal teams cautious, and some organisations have blanket
  policies against it. For a project whose near-term path runs through
  clinics and possibly an institution, that friction is real, and
  enforcement (actually policing closed copies) would fall on Ahmed alone,
  with no company or team behind him.

## Name and logo: reserved under either option

Whichever package is chosen, the project name ("Women & Families" /
"OB-GYN Pharma"), logos and visual identity should be **expressly reserved
and not licensed** — neither Apache/AGPL nor CC licences grant trademark
rights, but an explicit notice prevents confusion. Draft wording for the
licence notice:

> The names "Women & Families" and "OB-GYN Pharma", and the project logos,
> are not covered by the licences above and may not be used to imply
> endorsement of a modified version. Modified versions must use a
> different name.

This matters for safety as much as branding: a fork that changes clinical
wording must not be able to present itself as the reviewed original.

## Recommendation

**Option A (Apache-2.0 + CC BY 4.0, name/logo reserved)** — given the
agreed direction (clinic QR base, one institutional door, no company or
team, Ahmed not the public face), reach and low-friction institutional
adoption are worth more than copyleft protection that would be hard to
enforce alone. The reserved name/logo plus attribution keep a visible
thread to the original, and the trust labels in the app itself carry the
safety framing.

Choose **Option B** instead if preventing closed/commercial copies matters
more to Ahmed than institutional ease — accepting slower, harder adoption
conversations as the price.

A middle path also exists (e.g. Apache-2.0 code + CC BY-SA content), but
it mixes signals and is not recommended without a specific reason.

## If Ahmed decides

1. Add `LICENSE` (Apache-2.0 or AGPL-3.0 full text) and `LICENSE-CONTENT`
   (CC BY 4.0 or CC BY-SA 4.0), plus a short `NOTICE`/README section
   stating the split and the name/logo reservation.
2. Confirm every contributor's work can be licensed this way (the repo is
   Ahmed's; any third-party assets, fonts or images need their own check).
3. Only then share the repo link in institutional material as "openly
   licensed".
