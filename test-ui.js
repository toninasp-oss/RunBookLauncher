const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/)[1];
const command = '1570';
const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project';

function loadApp(copyText) {
  const listeners = new Map();
  const status = { textContent: '' };
  const locations = [];
  const elements = new Map([
    ['status', status],
    ['share', { disabled: false }],
    ['copy', {}],
    ['open-project', {}]
  ]);

  for (const [id, element] of elements) {
    if (id !== 'status') {
      element.addEventListener = (event, handler) => listeners.set(`${id}:${event}`, handler);
    }
  }

  vm.runInNewContext(script, {
    document: { getElementById: (id) => elements.get(id) },
    navigator: { clipboard: { writeText: copyText }, share: async () => {} },
    window: { location: { assign: (url) => locations.push(url) } }
  });

  return { listeners, locations, status };
}

(async () => {
  let copied = '';
  const success = loadApp(async (text) => { copied = text; });
  await success.listeners.get('open-project:click')();
  assert.equal(copied, command, 'the project button copies 1570');
  assert.deepEqual(success.locations, [projectUrl], 'the project button navigates after copying');

  const failed = loadApp(async () => { throw new Error('Clipboard denied'); });
  await failed.listeners.get('open-project:click')();
  assert.deepEqual(failed.locations, [], 'clipboard failure does not navigate');
  assert.match(failed.status.textContent, /プロジェクトは開きませんでした/, 'clipboard failure is explained');

  console.log('PASS: project-button copy success and failure behavior verified.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
