#[[/**
 * Starts the built bundle in jsdom with a tiny page model and fails the build if it renders nothing.
 * The unit tests run the source; only this runs the minified files AEM will serve.
 */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const getEntrypoints = require('./entrypoints');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const EXPECTED = 'Bundle check';

const model = {
  ':path': '/content/check',
  ':type': ']]#${appId}#[[/components/page',
  ':itemsOrder': ['container'],
  ':items': {
    container: {
      ':type': ']]#${appId}#[[/components/basiccontainer',
      ':itemsOrder': [],
      ':items': {},
      extraTitle: EXPECTED
    }
  }
};

async function check() {
  const { window } = new JSDOM(
    `<meta property="cq:pagemodel_root_url" content="/content/check.model.json">
     <div id="spa-root"></div>`,
    { url: 'http://localhost/content/check.html', runScripts: 'outside-only', pretendToBeVisual: true }
  );
  window.fetch = async () => ({ ok: true, status: 200, json: async () => structuredClone(model) });
  // jsdom fires its own DOMContentLoaded; load the bundle before it, as the page does.
  getEntrypoints(path.join(BUILD_DIR, 'asset-manifest.json'))
    .filter((file) => file.endsWith('.js'))
    .forEach((file) => window.eval(fs.readFileSync(path.join(BUILD_DIR, file), 'utf8')));

  const root = window.document.getElementById('spa-root');
  for (let i = 0; i < 100 && !root.textContent.includes(EXPECTED); i++) {
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const rendered = root.textContent.includes(EXPECTED);
  console.log(rendered ? 'Bundle check passed' : 'Bundle check FAILED: the built app renders nothing');
  process.exit(rendered ? 0 : 1);
}

check();
]]#