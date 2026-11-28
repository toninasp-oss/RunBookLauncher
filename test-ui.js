const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/)[1];
const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project';

function loadApp(copyText, share = async () => {}) {
  const listeners = new Map();
  const status = { textContent: '' };
  const locations = [];
  const elements = new Map([
    ['status', status],
    ['command', { textContent: '1570' }],
    ['share', { disabled: false }],
    ['copy', {}],
    ['open-project', {}],
    ['command-1570', { dataset: { command: '1570' }, textContent: '📈 1570' }],
    ['command-home', { dataset: { command: '帰宅' }, textContent: '🚇 帰宅' }],
  ]);

  for (const [id, element] of elements) {
    if (id !== 'status') {
      element.attributes = {};
      element.setAttribute = (name, value) => { element.attributes[name] = value; };
      element.addEventListener = (event, handler) => listeners.set(`${id}:${event}`, handler);
    }
  }

  const commandButtons = [elements.get('command-1570'), elements.get('command-home')];

  vm.runInNewContext(script, {
    document: {
      getElementById: (id) => elements.get(id),
      querySelectorAll: (selector) => selector === '.command-option' ? commandButtons : []
    },
    navigator: { clipboard: { writeText: copyText }, share },
    window: { location: { assign: (url) => locations.push(url) } }
  });

  return { listeners, locations, status, commandButtons, commandDisplay: elements.get('command') };
}

(async () => {
  const copied = [];
  const shared = [];
  const success = loadApp(async (text) => { copied.push(text); }, async (data) => { shared.push(data.text); });
  assert.equal(success.commandDisplay.textContent, '1570', '1570 is initially selected');
  success.listeners.get('command-home:click')();
  assert.equal(success.commandDisplay.textContent, '帰宅', '帰宅 is displayed after selection');
  assert.equal(success.commandButtons[0].attributes['aria-pressed'], 'false', '1570 is unselected');
  assert.equal(success.commandButtons[1].attributes['aria-pressed'], 'true', '帰宅 is selected');
  await success.listeners.get('share:click')();
  await success.listeners.get('copy:click')();
  await success.listeners.get('open-project:click')();
  assert.deepEqual(shared, ['帰宅'], 'share uses the selected 帰宅 command');
  assert.deepEqual(copied, ['帰宅', '帰宅'], 'copy actions use the selected 帰宅 command');
  assert.deepEqual(success.locations, [projectUrl], 'the project button navigates after copying');

  success.listeners.get('command-1570:click')();
  await success.listeners.get('copy:click')();
  assert.equal(copied.at(-1), '1570', 'switching back restores 1570 for copy');

  const failed = loadApp(async () => { throw new Error('Clipboard denied'); });
  failed.listeners.get('command-home:click')();
  await failed.listeners.get('open-project:click')();
  assert.deepEqual(failed.locations, [], 'clipboard failure does not navigate');
  assert.match(failed.status.textContent, /プロジェクトは開きませんでした/, 'clipboard failure is explained');

  console.log('PASS: command selection, share, copy, project navigation, and copy-failure behavior verified.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
