const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/)[1];
const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project';
const expected = [
  ['1570', '1570'], ['gmp-entry', 'GMPエントリー'], ['holdings-report', '保有銘柄レポート'],
  ['holdings-news', '保有銘柄ニュース'], ['company-analysis', '企業分析'], ['real-estate-scan', '不動産スキャン'],
  ['home', '帰宅'], ['events', 'イベント'], ['daily-quiz', '今日の3択'],
  ['development-priority', '現在の開発案件について、Notionの最新の共通開発基準、開発優先事項、各システムのCURRENT、GitHub mainを確認し、開発優先順位を再評価してください。完了済み・未完了・障害・改修候補を整理し、重要度、緊急度、期待効果、工数、保守負担、既存機能への影響を比較してください。小規模で短期間に完了できる改修も評価し、優先順位付きで提案してください。今回は調査・比較・提案までとし、コード変更や本番反映は行わないでください。']
];

function element() {
  const listeners = new Map();
  return { attributes: {}, dataset: {}, children: [], textContent: '', disabled: false, addEventListener: (e, h) => listeners.set(e, h), append(...x) { this.children.push(...x); }, setAttribute(n, v) { this.attributes[n] = v; }, listener: (e) => listeners.get(e) };
}

function app(copy, share = async () => {}) {
  const ids = ['status', 'command', 'selected-name', 'share', 'copy', 'open-project', 'investment-options', 'life-options', 'development-options'];
  const nodes = new Map(ids.map((id) => [id, element()]));
  const locations = [];
  const windowListeners = new Map();
  vm.runInNewContext(script, { document: { getElementById: (id) => nodes.get(id), createElement: element }, navigator: { clipboard: { writeText: copy }, share }, window: { location: { assign: (url) => locations.push(url) }, addEventListener: (event, handler) => windowListeners.set(event, handler) } });
  const buttons = ['investment-options', 'life-options', 'development-options'].flatMap((id) => nodes.get(id).children);
  return { nodes, buttons, locations, pageShow: () => windowListeners.get('pageshow')() };
}

(async () => {
  const initial = app(async () => {});
  assert.equal(initial.buttons.length, 10);
  assert.equal(initial.nodes.get('command').textContent, '1570');
  assert.equal(initial.nodes.get('open-project').disabled, false);
  for (const [id, text] of expected) {
    const copied = [], shared = [];
    const ui = app(async (value) => copied.push(value), async ({ text: value }) => shared.push(value));
    const button = ui.buttons.find((item) => item.dataset.commandId === id);
    await button.listener('click')();
    assert.equal(ui.nodes.get('command').textContent, text);
    await ui.nodes.get('share').listener('click')();
    await ui.nodes.get('copy').listener('click')();
    assert.equal(shared.at(-1), text);
    assert.equal(copied.at(-1), text);
    assert.deepEqual(ui.locations, [projectUrl]);
  }
  const failed = app(async () => { throw new Error('Clipboard denied'); });
  await failed.buttons.find((item) => item.dataset.commandId === 'home').listener('click')();
  assert.deepEqual(failed.locations, []);
  assert.match(failed.nodes.get('status').textContent, /プロジェクトは開きませんでした/);
  assert.equal(failed.nodes.get('open-project').disabled, false);
  let resolveCopy;
  const doubleTap = app(() => new Promise((resolve) => { resolveCopy = resolve; }));
  const tile = doubleTap.buttons.find((item) => item.dataset.commandId === '1570');
  const firstTap = tile.listener('click')();
  const secondTap = tile.listener('click')();
  resolveCopy();
  await Promise.all([firstTap, secondTap]);
  assert.equal(doubleTap.locations.length, 1);
  const restored = app(async () => {});
  await restored.buttons.find((item) => item.dataset.commandId === '1570').listener('click')();
  assert.equal(restored.nodes.get('open-project').disabled, true);
  restored.pageShow();
  assert.equal(restored.nodes.get('open-project').disabled, false);
  await restored.buttons.find((item) => item.dataset.commandId === 'home').listener('click')();
  assert.deepEqual(restored.locations, [projectUrl, projectUrl]);
  restored.pageShow();
  await restored.buttons.find((item) => item.dataset.commandId === 'events').listener('click')();
  assert.deepEqual(restored.locations, [projectUrl, projectUrl, projectUrl]);
  console.log('PASS: all 10 tiles copy then launch, failure stays put, repeat taps do not double-launch, and pageshow restores tile launch state.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
