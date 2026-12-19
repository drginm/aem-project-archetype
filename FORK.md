# AEM Project Archetype, React SPA fork

Adobe's [aem-project-archetype](https://github.com/adobe/aem-project-archetype) removed the React
front end in **58** (2026-09-18, PR #1339 "Clean up Archetype"). This fork is archetype 58 with
`frontendModule=react` restored and kept current, for teams that maintain or learn AEM SPA Editor
projects.

> SPA Editor is deprecated for new AEM as a Cloud Service projects. Use this for existing SPA Editor
> sites and for learning them. For new work, look at Edge Delivery Services or the Universal Editor.

## What `frontendModule=react` generates

Archetype 57's React project, upgraded:

- Java 21, Node 26 / npm 11, react-scripts 5 (webpack 5, no `--openssl-legacy-provider`), the latest
  1.x SPA SDK (`@adobe/aem-react-editable-components` 1.1.11, `@adobe/aem-spa-page-model-manager`
  1.4.4), React 16.14 (the React Core Components packages need it), Core Components 2.34.0.
- Two targets in one project: AEM as a Cloud Service SDK (default) and **AEM 6.5 LTS** with
  `mvn clean install -Daem.target=lts` (uber-jar `apis`, embedded Core Components).
- Four components, each with a Sling Model, a component node and React code:
  **Basic Container** and **Carousel** (SPA containers), **Profile Card** (every dialog value shape:
  string, boolean, list, list of objects) and **Disclosure** (local state with `useState`).
- Scripts run react-scripts through CRACO (`craco.config.js`), so ESM packages that import
  `react/jsx-runtime` (Radix, shadcn/ui) build on React 16. Without such packages the built bundle is
  byte-identical to plain react-scripts.
- Archetype 58's own changes (Oak index management, Dispatcher filters, package types).

Every other option (`general`, `none`, CIF, Forms, AEM 6.5) generates exactly what Adobe's 58 does.

## Generate

```bash
git clone https://github.com/drginm/aem-project-archetype.git aem-react-archetype && cd aem-react-archetype
mvn clean install -DskipTests -Darchetype.test.skip=true      # installs the archetype locally

mvn -B org.apache.maven.plugins:maven-archetype-plugin:3.3.1:generate \
  -DarchetypeCatalog=local \
  -DarchetypeGroupId=io.github.drginm -DarchetypeArtifactId=aem-react-project-archetype \
  -DarchetypeVersion=58.1-SNAPSHOT \
  -DappTitle="My Site" -DappId=mysite -DgroupId=com.mysite \
  -DfrontendModule=react -DaemVersion=cloud -DincludeExamples=y
```

Then in the project: `mvn clean install -PautoInstallSinglePackage` (SDK) or add `-Daem.target=lts`.

**React requires** `aemVersion=cloud` (6.5 LTS is the `-Daem.target=lts` build profile),
`enableSSR=n` and `precompiledScripts=n`. Other combinations stop with a message.

**Policies install once.** `ui.content` installs `/conf/<appId>` in `merge` mode (Adobe's default), so
the first deploy creates the Basic Container policy, and later deploys neither change it nor add it
back if it is missing. To take a policy change from source on a local instance, delete
`/conf/<appId>` and deploy again (this also drops template edits made in AEM).

## How the fork is built

| Commit | What |
|---|---|
| Revert of #1339 | brings back every SPA front end, applied cleanly on tag `aem-project-archetype-58` |
| React only | drops Angular and the SSR/decoupled test projects; `frontendModule` = `none`/`general`/`react` |
| Own coordinates | `io.github.drginm:aem-react-project-archetype`, so it never shadows Adobe's artifact |
| React SPA | the upgrades and components, ported from the course starter |

Rules that keep upstream merges small:
- Every change to a shared template sits inside `#if ( $frontendModule == "react" )`. Files only React
  projects get are removed by `archetype-post-generate.groovy` otherwise.
- React-only files are Velocity unparsed blocks (`#[[ … ]]#`): JSX template literals and HTL `${…}`
  pass through, and the app values come in as `]]#${appId}#[[`.
- Adobe's README stays untouched; this file is the fork's documentation.

## Checks

```bash
scripts/compare-adobe.sh               # non-React projects == Adobe's archetype (diff_lines=0 per setup)
scripts/diff-starter.sh                # React project vs the course starter: only intended differences
mvn install -Pit-react                 # the archetype's integration test: generates and builds the React project
```

Then build the generated project for both targets: `CI=true mvn clean install` and
`mvn clean install -Daem.target=lts`.

## Taking a new Adobe release

0. Once per clone: `git remote add upstream https://github.com/adobe/aem-project-archetype.git`.
1. `git fetch upstream --tags && git merge aem-project-archetype-<n>`. Conflicts land in the shared
   templates PR #1339 touched; keep Adobe's change and the `#if react` block next to it.
2. Bump `<version>` to `<n>.1-SNAPSHOT`, install, then run the three checks above with
   `scripts/compare-adobe.sh <dir> <n>`.
3. Regenerate the course starter's `archetype` branch from the fork and merge it into the starter
   (see the starter's `archetype-update` skill).
