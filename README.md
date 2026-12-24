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

`check` runs Astro diagnostics; `build` generates `dist/`. Preview serves the last build, so rebuild after edits. There is no `npm test` script or automated browser suite. Run relevant [manual checks](docs/product.md#acceptance-checklist) as well.

## Website changes (intended review process)

1. Agree scope and acceptance criteria. Start a temporary `feature/<description>` branch from up-to-date `main`. Open a pull request (PR) **back to `main`**. No intermediate branch is needed.
2. Review the diff, automated results and security implications. Provide the Product Owner with a preview of the exact PR revision and a short acceptance checklist. Record results and feedback in the PR.
3. Check for new CMS edits before release. If the candidate changes, repeat checks and acceptance. **Wait for explicit Product Owner approval to merge and deploy that revision.** A successful merge build publishes automatically. Verify Actions and the live site afterwards.

These review steps are a human process, not a guarantee enforced by the workflow. They do not change direct organiser publishing.

### Preview a PR without publishing

- **Local:** build the PR revision and run `npm run preview`. For a phone on the same trusted network, use `npm run preview -- --host` and open Astro’s network address with the site path. Stop the server afterwards. `localhost` only works on the serving device.
- **PR build:** in Actions, open the matching PR run and download `learning-futures-static-site`. Extract its site files into an empty `learning-futures-brighton/` folder. Serve the parent folder using a local static web server and open `/learning-futures-brighton/`, not the HTML file directly. For a remote reviewer who needs a link, arrange an approved non-production preview. No hosted PR URL is generated today.

## What GitHub Actions does today

[The workflow](.github/workflows/build.yml) runs `npm ci`, `npm run check` and `npm run build` on PRs, pushes to `main` or `development`, and manual runs. A feature push alone does not start a run. Successful builds upload `dist/` as the downloadable artifact. The existing `development` trigger remains but is not part of the intended branch process.

Only non-PR runs on `main` publish to the `github-pages` environment, including **manual runs**. All runs share a cancellation group: check for active production work before starting another run. Review failed runs before retrying; rerunning production can republish the site.
