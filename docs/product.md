# Learning Futures Brighton: product

## Current experience

The site connects Brighton’s learning, technology and design communities. Visitors can discover events, register through Luma and revisit talks. Organisers maintain content through [Pages CMS](../README.md#organisers-publish-content-directly-existing).

- **Discover and register:** homepage navigation leads to the next event. An accepted Luma embed displays registration; missing or rejected code shows a coming-soon message and a link to follow the community on Luma.
- **Revisit talks:** the homepage lists all archive records newest first. Each card links to an event with three talks, optional slides and recordings, and event partners. The old past-events listing redirects to the homepage archive.
- **Find the community:** homepage supporters appear alphabetically, separately from event hosts and sponsors. Visitors can follow Luma and LinkedIn links.
- **Publish:** organisers choose when to add events to the archive. There is no automatic transfer from Luma. The same responsive website serves desktop and mobile.

## Inferred needs — confirm for new work

Visitors should be able to register or find a resource on a phone as easily as on a desktop, without relying on hover. Organisers should be able to maintain routine content without developer help. These are inferred priorities, not findings from user research. Native apps, visitor accounts and a replacement registration system are outside the current scope.

## Browser regression checks

Before review, check the built site in desktop and phone-sized Chromium against the current CMS records. Navigation, the configured next-event state, archive order, talks, resource links and partner information should match the published content. Flag missing local destinations, browser errors, horizontal overflow and basic accessibility failures. Do not contact live registration or video services. These checks support, not replace, acceptance testing.

## Preview acceptance

One public review URL should show the latest successful trusted PR into `main` after GitHub setup. Verify the PR number and revision in `preview.json` on desktop and mobile. A subsequent passing revision replaces the files; a failed build or closed PR leaves the last preview available. Check that preview HTML discourages indexing and production keeps its original paths and indexing. Publishing a preview is not approval to release.

## Acceptance checklist

Use relevant items for each [PR preview](../README.md#preview-a-pr-without-publishing). These are proposed manual checks, not evidence of tested behaviour. Record the revision, devices or browsers, results and any untested items in the PR so review can continue on another device.

- [ ] On desktop and a narrow phone screen, navigate Home → Next Event → Past Events. Text and artwork fit without clipping or horizontal scrolling.
- [ ] For registration changes, check a valid embed and the empty and rejected states in a non-production preview. Registration controls or the fallback link are reachable by touch and keyboard.
- [ ] Confirm newest-first ordering, open an event and return to the archive. Test a previously shared event URL and the `/past-events/` redirect.
- [ ] Open a presentation and any available recording. Check partner and supporter logos and links, including filenames with spaces.
- [ ] Check keyboard focus, zoom, contrast, image descriptions and reduced motion. Aim for WCAG 2.2 AA accessibility; do not assume compliance from a successful build.

## Possible improvements — not commitments

Consider flexible speaker counts only if event formats change. Agree the need and acceptance criteria before implementing either.
