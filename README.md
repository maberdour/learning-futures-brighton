# Learning Futures Brighton

A community event website for Brighton’s learning, technology and design communities. Astro builds a static site from files in GitHub. Pages CMS edits those files, Luma handles registration and GitHub Pages hosts the site.

[Website](https://maberdour.github.io/learning-futures-brighton/) · [Repository](https://github.com/maberdour/learning-futures-brighton) · [Pages CMS](https://app.pagescms.org) · [Luma](https://luma.com/futuresbri) · [Actions](https://github.com/maberdour/learning-futures-brighton/actions)

- [Product and acceptance checklist](docs/product.md): visitor journeys and review criteria.
- [Architecture](docs/architecture.md): technical decisions, content model and known limitations.
- [Agent instructions](AGENTS.md): rules for AI-assisted changes.

## Organisers: publish content directly (existing)

Sign in to Pages CMS with GitHub, select `maberdour/learning-futures-brighton` and **`main`**. With the appropriate permissions, choose:

- **Next Event** — paste the Luma iframe embed code, or clear it to show “Next event coming soon”. Changes within the same Luma event can appear without a site rebuild.
- **Events** — add past events with a date, title and three speakers. Add optional talk descriptions, slides, externally hosted recordings, host, sponsors and supporter. Use paths such as `/resources/Talk slides.pdf` for uploaded slides. Preserve existing filenames: they determine event links.
- **Homepage Supporters** — add a name, logo and optional website link. These are separate from event partners.

**Save starts publication without a pull request.** Check the Actions run and then the live page. A failed build does not publish the edit. If the editor is unavailable the existing site remains usable; authorised maintainers can still edit the files in GitHub. Keep an independent repository backup where practical.

## Local development and testing (available now)

Use Node.js 22 to match GitHub Actions. From the repository root:

```sh
npm ci
npm run dev
```

Open Astro’s printed address, including `/learning-futures-brighton/`. Stop with Ctrl+C. To check and preview the production output:

```sh
npm run check
npm run build
npm run preview
```

`check` runs Astro diagnostics; `build` generates `dist/`. Preview serves the last build, so rebuild after edits. Run relevant [manual checks](docs/product.md#acceptance-checklist) as well.

### Browser tests

After `npm ci`, install the matching Chromium headless shell once (repeat after Playwright upgrades): `npx playwright install --only-shell chromium`. Run `npm run build` after source or content changes, then `npm test`. Playwright starts and stops its own local preview of `dist/` on port 4322. For a quick layout check use `npm test -- --project=mobile`; run both layouts before review.

PRs run these tests automatically against the existing build, not on CMS pushes. One Chromium worker checks desktop and phone layouts, navigation, current CMS content, local links, browser errors and basic accessibility. Local PDFs are checked by status and file type, not read in full. Third-party services are not contacted. Confirm real registration, external recordings, visual quality and accessibility manually.

## Website changes (intended review process)

1. Agree scope and acceptance criteria. Start a temporary `feature/<description>` branch from up-to-date `main`. Open a pull request (PR) **back to `main`**. No intermediate branch is needed.
2. Review the diff, automated results and security implications. Provide the Product Owner with a preview of the exact PR revision and a short acceptance checklist. Record results and feedback in the PR.
3. Check for new CMS edits before release. If the candidate changes, repeat checks and acceptance. **Wait for explicit Product Owner approval to merge and deploy that revision.** A successful merge build publishes automatically. Verify Actions and the live site afterwards.

These review steps are a human process, not a guarantee enforced by the workflow. They do not change direct organiser publishing.

### Preview a PR without publishing

- **Local:** build the PR revision and run `npm run preview`. For a phone on the same trusted network, use `npm run preview -- --host` and open Astro’s network address with the site path. Stop the server afterwards. `localhost` only works on the serving device.
- **Hosted after setup:** open [development](https://maberdour.github.io/learning-futures-brighton-preview/) on desktop or mobile. Compare [preview.json](https://maberdour.github.io/learning-futures-brighton-preview/preview.json) (`pr`, `revision`, `run`) with the PR number, latest commit and successful build run. Pages can take several minutes. If they differ, wait or check Actions in both repositories. Failed tests and closed PRs leave the last preview in place. The site is public; never include secrets or private content.
- **Fallback and initial rollout:** download `learning-futures-static-site` from the matching PR run. Extract its files into `learning-futures-brighton-preview/`, serve the parent folder with a static server and open `/learning-futures-brighton-preview/`. For local preview-path testing set `PR_PREVIEW=true` in the environment for both `npm run build` and `npm test`, then unset it and rebuild for normal local use.

### One-time preview setup

1. In GitHub, create the public `maberdour/learning-futures-brighton-preview` repository with a README to initialise `main`. Under **Settings → Pages**, choose **Deploy from a branch → main → / (root) → Save**. The publisher replaces all tracked files; do not keep other work there.
2. In the **original repository**, choose **Settings → Environments → New environment**, name it `preview`, then set **Deployment branches and tags → Selected branches and tags**. Add only a **branch** rule `main` (no tags). Do this before adding credentials.
3. Under your profile **Settings → Developer settings → Personal access tokens → Fine-grained tokens**, generate an expiring token for `maberdour`, **Only select repositories → learning-futures-brighton-preview**. Give **Contents: Read and write** only, plus automatic metadata read. No production access. Copy the token directly to **Environment secrets → Add secret** in the original repository’s `preview` environment as `PREVIEW_TOKEN`. Never paste it into chat, code or a repository-wide secret. Renew before expiry.
4. The trusted publisher starts only once the workflow is on `main` following separately approved release. Verify with an owner-authored PR from this repository into `main`, then a second revision. Check the publisher summary, Pages result, revision and desktop/mobile checklist. No PR comments or banner are added.

## What GitHub Actions does today

[The workflow](.github/workflows/build.yml) runs `npm ci`, `npm run check` and `npm run build` on PRs, pushes to `main` or `development`, and manual runs. A feature push alone does not start a run. Successful builds upload `dist/` as the downloadable artifact. The existing `development` trigger remains but is not part of the intended branch process.

Only non-PR runs on `main` publish to the `github-pages` environment, including **manual runs**. PR checks cancel older checks on that PR, not production. [Preview publishing](.github/workflows/publish-preview.yml) has its own queue and reuses the tested build. Review failed runs before retrying; rerunning production can republish the site.
