# zoo_e lab website

The public site for the Zoology and Evolution lab at the University of Pavia,
live at **evolinus.github.io/zooe**. A Jekyll site built on the
[Lab Website Template](https://greene-lab.gitbook.io/lab-website-template-docs);
the template docs still describe the machinery underneath, so read them for
anything this file does not cover.

Unlike the other repos here, **this one publishes.** A push to `main` rebuilds
and redeploys the live site (see *Build and deploy* below).

## The first thing to know: the `fr-` layer

The pages are stubs. Every one of them is front matter plus a single include:

```markdown
{% include section.html size="full" %}
{% include fr-research.html %}
```

All the real markup lives in `_includes/fr-*.html`, all the real styling in
`_styles/first-run.scss` (homepage) and `_styles/fr-pages.scss` (interior
pages). `fr` is for *first run* — the design pass that replaced the template's
stock look.

So: **to change what a page says or how it looks, edit the `fr-*` include, not
the `.md`.** The `.md` files exist for their front matter — `title`, and
`nav.order`, which is what orders the tab bar.

| page | stub | markup |
|---|---|---|
| Home | `index.md` | `fr-hero`, `fr-project-index`, `fr-index-switch`, `fr-image-band` |
| Research | `research/index.md` | `fr-research.html` |
| Publications | `publications/index.md` | `fr-publications.html` |
| People | `team/index.md` | `fr-people.html` |
| Teaching | `teaching/index.md` | `fr-teaching.html` |
| Contact | `contact/index.md` | `fr-contact.html` |

`_layouts/member.html` — the individual profile pages under `/members/` — was
rewritten in the same language, so it is `fr-` markup too even though it is a
layout rather than an include.

The template's own component set is still in the repo but the site has stopped
using most of it. `card.html`, `citation.html`, `grid.html`, `list.html`,
`feature.html`, `figure.html`, `cols.html`, `alert.html`, `float.html` and
`post-excerpt.html` have no callers at all, and `button.html`, `tags.html`,
`portrait.html` and `post-info.html` are only reachable through those. What is
actually live is `section.html`, `icon.html`, `fallback.html`, `content.html`,
the `head`/`header`/`footer` chain and the search includes. Don't reach for a
stock component out of habit; look at what the neighbouring `fr-` include does.

There is a `posts` collection configured and a `post` layout, but no `_posts` —
the site has no blog.

**Two names that lie.** `fr-index-switch.html` no longer switches anything: it
is the homepage's *Recent publications* list, taken from `citations.yaml`. And
the "three-set index" handler in `_scripts/first-run.js` — the one looking for
`data-fr-switch`, `data-fr-tab` and `data-fr-set` — is dormant; no markup uses
those attributes any more.

## Content that lives in data, not markup

Prose sits inline in the `fr-*` includes. Lists sit in `_data/`:

- `_data/projects.yaml` — research projects (title, organism, method, question,
  short blurb and long description). Read by `fr-research.html` and the
  homepage project index.
- `_data/first_run.yaml` — the university courses, the school seminars and the
  closing image band on the homepage.
- `_data/alumni.yaml` — past people, grouped by the role they held, each with
  an optional `link:` to where they are now (LinkedIn, Scholar…) and an
  `image:` avatar. Most of those images are stand-ins from `images/alumni/`
  (insects and flowers, assigned at random), not photos of the person.
- `_data/citations.yaml` — **generated, never edit.** See below.
- `_data/sources.yaml` — publication machinery, below.
- `_data/types.yaml` — two lookups in one file: the role a member holds
  (`role: undergrad` in their front matter) and the link kinds (`email`,
  `orcid`, `github`…), each with an icon and a URL template. Adding a new kind
  of link to a member means adding it here first.

Current people are one Markdown file each in `_members/`. Former members who
had a profile keep it in `_members_past/`, a collection of its own published at
the same `/members/<name>.html` address it had before, through the same
`member` layout. When someone leaves, move their file there rather than delete
it, so old links keep working.

The two lists meet on the People page, matched by **exact name**: an alumnus in
`alumni.yaml` whose name matches a `_members_past` file gets that file's photo
and links to that page; anyone else gets the `image:` from `alumni.yaml` (or,
failing that, a circle with their initials in their group's colour) and links
to their `alumni.yaml` link if there is one. On the
profile page itself, the layout adds the `alumni.yaml` link at the top of
*Find me elsewhere* (unless the page already has it) and drops the lapsed
student `email`. Rename someone in one file and not the other and the two stop
finding each other, with no error. A file with nothing to show yet carries
`published: false` (Simone Raggi's does).

## Publications are generated

```
_data/sources.yaml   (hand-edited: a DOI or ISBN, plus a thumbnail)
        ↓  python _cite/cite.py   — looks each id up via the plugins in _cite/plugins
_data/citations.yaml (generated: authors, journal, date, link)
```

To add a paper, add three lines to `sources.yaml` — `id`, `title` and `image` —
and let the pipeline fill in the rest. `citations.yaml` starts with
`# DO NOT EDIT, GENERATED AUTOMATICALLY` and means it; anything written there
by hand is lost on the next run.

The lookup runs in CI on every push to `main` and weekly on a schedule, and
commits the result straight back to the branch. **After a push, `git pull`
before doing more work** — there is very often an "Update citations" commit
waiting for you.

## Build and deploy

`.github/workflows/on-push.yaml`: push to `main` → refresh citations → build
with Jekyll → commit `_site` to the `gh-pages` branch, which is what GitHub
Pages serves. Nothing else is needed to publish; there is no manual step.

That makes a push to `main` a public act. Treat unfinished work accordingly.

## The two laboratory apps

`teaching/evolutionary-laboratories/` and `teaching/population-laboratories/`
are the lab's two interactive teaching apps. **This repo is where they live.**
They were hand-copied snapshots of the private `evolutionary_laboratories` and
`population_dynamics` repos until September 2026. That arrangement is over:
both repos are **archived**, so they are read-only on GitHub and a push to
either will be refused. Edit the apps here. A checkout of one of them may still
be sitting in `~/Documents/GitHub/` — it is history, not a working copy.

Both are standalone HTML with their own `<head>` — they never reach
`_includes/meta.html`, use none of the site's styles, and are not Jekyll pages.
Each is an `index.html` plus sibling folders it alone reaches for: `js/` and
`img/` for both, and `audio/` for Evolutionary Laboratories, the two music
tracks `js/sound.js` plays while a simulation runs. Dropping a track is
survivable rather than broken — the toggle removes itself from the tab bar when
the file will not load — so the app still works, just silently.

Each app also has a `guides/` folder of printable PDFs: one step-by-step guide
per room (a BSc core path and an MSc extension, every step predict–run–explain,
with times, objectives, worksheet questions and a last page for checking) and a
`00-overview.pdf` of the whole set. **They are generated — edit the sources in
`_guides/`, run `python3 _guides/build.py`, and commit the PDFs.** CI does not
build them. Every room links its guide from the foot of its *Start here*
panel, beside a *Predict first* prompt, and closes with a hand-written
*Questions to discuss* block after *What to notice*; the build rewrites the
times shown beside each link, so those never need typing. `_guides/README.md`
has the source format.

Every `<script src>` in an app's `index.html` carries a `?v=` token, and it is
what makes a returning reader's browser fetch a changed script instead of
running the cached one against new markup. **Change a `js/` file, bump its
token.** The two apps keep them differently: Evolutionary Laboratories gives
every script the same token, so bump them all together; Population
Laboratories numbers each file on its own (`lab-core.js?v=18`), so bump only
the files you changed. A local preview will happily serve you the cached old
script too, so bump before checking.

`index.html` rather than upstream's old `main.html`, so the bare folder URL
works and is easy to paste into an email. That is also the URL the teaching
page links, and the one to hand out.

**Both are public and linked**, from the rail on the teaching page
(`_includes/fr-teaching.html`), and both are in the generated sitemap. The
unlisting machinery that used to hide them — `sitemap: false` defaults in
`_config.yaml`, a `robots` noindex in each file — is gone. Don't reintroduce
half of it by habit.

**Two redirect stubs hold the old addresses open.** Unlike the apps, these two
*are* Jekyll pages — front matter and Liquid — so `relative_url` resolves the
`--baseurl` that CI passes at build time:

- `teaching/evolutionary-laboratories/main.html` — the app's address until
  September 2026, and the one in the live sitemap, so Google and anyone's
  bookmarks still hold it.
- `teaching/population-dynamics/index.html` — where Population Laboratories sat
  while it was unlisted, named after its repo rather than itself.

Each carries `sitemap: false` so only the real page of each app is advertised.
Don't delete them, and don't let a re-copy of an app overwrite `main.html`.

**A third app, Evolution and Mosquitoes, is here but unlisted.**
`teaching/evolution-and-mosquitoes/` (titled *Why do mosquitoes exist?*) is the mosquito edition of the junior
labs (ages 14–17), with an Italian lecture that runs the rooms live inside its
slides (`presentazione/lezione.html`, `?parte=mutazione|deriva|selezione` for
its three lessons), the lecture’s PDF guides, the student worksheets and the `.pptx`, all linked from
the app's own README tab. Nothing on the site links to it yet, on purpose.
Two things keep it unlisted: a `sitemap: false` default for the folder in
`_config.yaml`, and a `robots` noindex in `index.html` and
`presentazione/lezione.html`. When it is announced, remove both and add it to
the teaching page. It has no analytics or consent banner, unlike the other two.

Unlike the other two it is still developed in its own repo,
`evolution_and_mosquitoes`, and copied here. To refresh the copy, from that
repo's root:

```bash
rsync -a --exclude .DS_Store index.html js img audio ../zooe/teaching/evolution-and-mosquitoes/
rsync -a --exclude .DS_Store presentazione/lezione.html presentazione/lezione presentazione/guide presentazione/schede presentazione/zanzare-lezione.pptx ../zooe/teaching/evolution-and-mosquitoes/presentazione/
```

That overwrites the two noindex tags, so put them back while the app is
unlisted (`git diff` shows them going).

The homepage depends on Evolutionary Laboratories. `_scripts/fr-sim.js` draws
the background branching animation using
`teaching/evolutionary-laboratories/js/shapes-engine.js`, loaded by
`_includes/fr-project-index.html`, so that the homepage shapes mutate by exactly
the same rules as the room they came from. That file carries a comment header
saying so — keep it. Moving or pruning the folder breaks the homepage; the
homepage guards on `SHAPES` being defined, so it will not error, it will simply
stop drawing.

**Analytics lives in three places now, and they have to agree.** GA4 property
`G-3HJ9BYVMN3` is declared in `_includes/analytics.html` for the site and again
in the `<head>` of each app, because nothing Jekyll writes reaches those files.
Each app also carries `js/consent.js`, which mirrors `_scripts/fr-consent.js`
and deliberately shares its storage: the same `fr-consent` key on the same
origin, so an answer given in a room is honoured on the site and the other way
round, and withdrawing in one place withdraws everywhere. Change one of the
pair and the other has to follow.

Both app tags are gated twice — consent, and `location.protocol === "https:"`
so a copy on a VLE or a stick stays silent and is never even asked. The two
redirect stubs carry no tag at all: they are built to leave immediately and
would lose the race against their own meta refresh, so each appends a `?from=`
marker to the address it redirects to and lets the app's own hit carry it.
Don't add a tag to a stub, and don't strip the marker in an app.

## Conventions that are easy to break

**Colours and type are tokens.** Everything is defined once in
`_styles/-theme.scss` — `--primary` red, `--panel` amber, `--secondary` teal,
Archivo throughout, `--rounded: 0px` because nothing on this site is rounded
and dividers do the work instead. Use the variables; don't paste a hex into a
component. `[data-dark="true"]` in that file is not a dark theme any more — it
is what the header, the footer and dark-image sections switch to locally.

**`_styles` and `_scripts` are auto-included.** `styles.html` and `scripts.html`
loop over the whole folder, so a new `.scss` or `.js` file is live the moment
it exists — there is nothing to register. Every `.scss` needs the empty `---`
front matter block at the top or Jekyll will not compile it.

**Scripts load in `<head>` with no `defer`.** Hence the
`document.readyState === "loading"` guard at the bottom of `first-run.js` and
`fr-pages.js`. Match it in anything new.

**JS talks to markup through `data-fr-*` attributes** — `data-fr-row` and
`data-fr-panel` for the project index, `data-fr-disclose` for the +/– rows,
`data-fr-filter` / `data-fr-option` / `data-fr-key` for the segmented filters
on People and Publications. Rename one in the HTML and the behaviour silently
stops; nothing errors.

**Everything is progressive enhancement.** Without JS the first project panel
shows, every disclosure is closed but reachable through its own page, and every
filtered list shows in full. Keep it that way; `fr-pages.js` also pauses the
autoplaying film for anyone who asks for reduced motion.

**Images:** `{{ "images/…" | relative_url }}`, `loading="lazy"`, and
`{% include fallback.html %}` for anything that might be missing.

**The prose is bilingual where it is addressed to Italians** — the school
seminars and outreach text are Italian with an English translation in italics
underneath. British spelling in the English.

**Custom Liquid filters** live in `_plugins/` — `file_exists`, `file_read`,
`is_nil`, `regex_strip`, `array_carve`, `hash_default` and friends. Check there
before assuming a filter is stock Liquid.

**Comments explain why, not what.** The existing ones carry the design
reasoning — why the mosaic sits behind the rail, why the video is muted, why a
split is capped. Match that density; don't strip them.

## Previewing a change

Docker is the route the template supports, and it brings its own Ruby:

```bash
./.docker/run.sh
```

then open `localhost:4000`. It hot-reloads, and it re-runs `_cite/cite.py` on
start — so a local preview reaches out to ORCID and PubMed and can modify
`_data/citations.yaml`. Check `git status` before committing after a preview.

Plain `bundle exec jekyll serve` has **not** been shown to work on this Mac.
What used to stop it was `bundle install`: `posix-spawn` 0.3.15, a transitive
dependency of `jekyll-last-modified-at` 1.3.0, would not compile its native
extension against this macOS. In November 2026 it stopped compiling in CI as
well, when `ubuntu-latest` became Ubuntu 26.04 and every site build began to
fail, so `Gemfile.lock` now holds `jekyll-last-modified-at` 1.3.2, which no
longer depends on it. That removes the known obstacle here too, but nobody has
retried a local `bundle install` since — try it before assuming either way.
CI still builds with Ruby 3.1.

To check a **laboratory app** you don't need Jekyll at all: they are plain
static folders, so serve the repo root (`python3 -m http.server`) and open
`/teaching/<app>/`. That exercises the real relative paths and the JS. It will
not render the Jekyll pages or the two redirect stubs, which need a build.

`proofer: false` in `_config.yaml` disables the built-in html-proofer link
check on build. Turn it on locally if you have touched a lot of links.

## Workflow

- **Commit straight to `main`, then push.** No feature branches, no PRs.
- Pull first — CI commits citation updates back to `main`.
