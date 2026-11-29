const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>\s*([\s\S]*?)\s*<\/script>/)[1];
const projectUrl = 'https://chatgpt.com/g/g-p-6b0aeba5fde88191a37098374e9f1b0e/project';
const expected = [['1570', '1570'], ['gmp-entry', 'GMPエントリー'], ['holdings-report', '保有銘柄レポート'], ['holdings-news', '保有銘柄ニュース'], ['company-analysis', '企業分析'], ['real-estate-scan', '不動産スキャン'], ['home', '帰宅'], ['events', 'イベント'], ['daily-quiz', '今日の3択'], ['development-priority', '現在の開発案件について、Notionの最新の共通開発基準、開発優先事項、各システムのCURRENT、GitHub mainを確認し、開発優先順位を再評価してください。完了済み・未完了・障害・改修候補を整理し、重要度、緊急度、期待効果、工数、保守負担、既存機能への影響を比較してください。小規模で短期間に完了できる改修も評価し、優先順位付きで提案してください。今回は調査・比較・提案までとし、コード変更や本番反映は行わないでください。']];

function element() {
  const listeners = new Map();
  return { attributes: {}, dataset: {}, children: [], textContent: '', value: '', disabled: false, hidden: false, className: '', type: '', addEventListener: (e, h) => listeners.set(e, h), append(...items) { this.children.push(...items); }, replaceChildren(...items) { this.children = items; }, setAttribute(n, v) { this.attributes[n] = v; }, listener: (e) => listeners.get(e), reset() { this.resetCalled = true; } };
}
function storage(initial = {}, failSet = false) {
  const values = new Map(Object.entries(initial));
  return { getItem: (key) => values.has(key) ? values.get(key) : null, setItem: (key, value) => { if (failSet) throw new Error('quota'); values.set(key, value); }, dump: () => Object.fromEntries(values) };
}
function app(copy = async () => {}, share = async () => {}, localStorage = storage(), confirm = () => true) {
  const ids = ['status', 'command', 'selected-name', 'share', 'copy', 'open-project', 'investment-options', 'life-options', 'development-options', 'settings-toggle', 'settings-close', 'settings-panel', 'custom-command-form', 'custom-label', 'custom-text', 'custom-category', 'custom-icon', 'custom-command-list'];
  const nodes = new Map(ids.map((id) => [id, element()]));
  nodes.get('settings-panel').hidden = true; nodes.get('custom-category').value = 'investment'; nodes.get('custom-icon').value = '⭐';
  const locations = [], windowListeners = new Map(), documentListeners = new Map();
  const document = { hidden: false, getElementById: (id) => nodes.get(id), createElement: element, addEventListener: (e, h) => documentListeners.set(e, h) };
  vm.runInNewContext(script, { document, localStorage, navigator: { clipboard: { writeText: copy }, share }, window: { location: { assign: (url) => locations.push(url) }, confirm, addEventListener: (e, h) => windowListeners.set(e, h) } });
  const buttons = () => ['investment-options', 'life-options', 'development-options'].flatMap((id) => nodes.get(id).children);
  return { nodes, locations, localStorage, get buttons() { return buttons(); }, pageShow: () => windowListeners.get('pageshow')(), focus: () => windowListeners.get('focus')(), visibilityChange: (hidden) => { document.hidden = hidden; documentListeners.get('visibilitychange')(); } };
}
function submitCustom(ui, { label = 'テスト', text = 'テスト本文', category = 'investment', icon = '⭐' } = {}) {
  ui.nodes.get('custom-label').value = label; ui.nodes.get('custom-text').value = text; ui.nodes.get('custom-category').value = category; ui.nodes.get('custom-icon').value = icon;
  ui.nodes.get('custom-command-form').listener('submit')({ preventDefault() {} });
}
const customButtons = (ui) => ui.buttons.filter((button) => button.dataset.commandId.startsWith('custom-'));

(async () => {
  const initial = app();
  assert.equal(initial.buttons.length, 10); assert.equal(initial.nodes.get('settings-panel').hidden, true);
  initial.nodes.get('settings-toggle').listener('click')(); assert.equal(initial.nodes.get('settings-panel').hidden, false);
  initial.nodes.get('settings-close').listener('click')(); assert.equal(initial.nodes.get('settings-panel').hidden, true);
  for (const [id, text] of expected) {
    const copied = [], ui = app(async (value) => copied.push(value));
    await ui.buttons.find((button) => button.dataset.commandId === id).listener('click')();
    assert.equal(ui.nodes.get('command').textContent, text); assert.deepEqual(copied, [text]); assert.deepEqual(ui.locations, [projectUrl]);
  }
  const shared = [], helper = app(async () => {}, async ({ text }) => shared.push(text));
  await helper.nodes.get('share').listener('click')(); await helper.nodes.get('copy').listener('click')(); assert.deepEqual(shared, ['1570']);

  const persisted = storage(), copiedCustom = [], custom = app(async (value) => copiedCustom.push(value), async () => {}, persisted);
  submitCustom(custom, { label: '複数行テスト', text: '一行目\n二行目', category: 'life', icon: '🚀' });
  assert.equal(customButtons(custom).length, 1); const firstCustom = customButtons(custom)[0];
  assert.equal(firstCustom.children[1].textContent, '複数行テスト'); assert.equal(firstCustom.children[2].textContent, 'CUSTOM');
  await firstCustom.listener('click')(); assert.deepEqual(copiedCustom, ['一行目\n二行目']); assert.deepEqual(custom.locations, [projectUrl]);
  assert.equal(JSON.parse(persisted.dump()['runbook-launcher.custom-commands']).schemaVersion, 1);
  const restored = app(async () => {}, async () => {}, persisted);
  assert.equal(customButtons(restored).length, 1); assert.equal(customButtons(restored)[0].children[1].textContent, '複数行テスト');
  submitCustom(restored, { label: '複数行テスト', text: '別の文字列', category: 'development', icon: '💡' });
  assert.equal(customButtons(restored).length, 2); assert.notEqual(customButtons(restored)[0].dataset.commandId, customButtons(restored)[1].dataset.commandId);
  const deleteButton = restored.nodes.get('custom-command-list').children[0].children.find((child) => child.dataset.customId);
  const cancelled = app(async () => {}, async () => {}, persisted, () => false);
  cancelled.nodes.get('custom-command-list').children[0].children.find((child) => child.dataset.customId).listener('click')(); assert.equal(customButtons(cancelled).length, 2);
  deleteButton.listener('click')(); assert.equal(customButtons(restored).length, 1); assert.equal(JSON.parse(persisted.dump()['runbook-launcher.custom-commands']).commands.length, 1);
  const unsafe = app(); submitCustom(unsafe, { label: '<img src=x>', text: '<b>text</b>', icon: '📌' }); assert.equal(customButtons(unsafe)[0].children[1].textContent, '<img src=x>');
  const invalid = app(); submitCustom(invalid, { label: ' ', text: 'text' }); submitCustom(invalid, { label: 'long', text: 'x'.repeat(4001) }); assert.equal(customButtons(invalid).length, 0); assert.match(invalid.nodes.get('status').textContent, /確認してください/);
  const corrupt = app(async () => {}, async () => {}, storage({ 'runbook-launcher.custom-commands': '{broken' })); assert.equal(customButtons(corrupt).length, 0);
  const saveFailure = app(async () => {}, async () => {}, storage({}, true)); submitCustom(saveFailure); assert.equal(customButtons(saveFailure).length, 0); assert.match(saveFailure.nodes.get('status').textContent, /保存できませんでした/);
  const deleteFailureStorage = storage({ 'runbook-launcher.custom-commands': JSON.stringify({ schemaVersion: 1, commands: [{ id: 'custom-kept-1', label: '保持', text: '保持する', category: 'investment', icon: '⭐', status: 'CUSTOM' }] }) }, true);
  const deleteFailure = app(async () => {}, async () => {}, deleteFailureStorage);
  deleteFailure.nodes.get('custom-command-list').children[0].children.find((child) => child.dataset.customId).listener('click')();
  assert.equal(customButtons(deleteFailure).length, 1); assert.match(deleteFailure.nodes.get('status').textContent, /削除を保存できませんでした/);

  const failedCopy = app(async () => { throw new Error('Clipboard denied'); }); await failedCopy.buttons.find((button) => button.dataset.commandId === 'home').listener('click')(); assert.deepEqual(failedCopy.locations, []); assert.equal(failedCopy.nodes.get('open-project').disabled, false);
  let resolveCopy; const doubleTap = app(() => new Promise((resolve) => { resolveCopy = resolve; })); const tile = doubleTap.buttons.find((button) => button.dataset.commandId === '1570'); const firstTap = tile.listener('click')(); const secondTap = tile.listener('click')(); resolveCopy(); await Promise.all([firstTap, secondTap]); assert.equal(doubleTap.locations.length, 1);
  for (const restoreEvent of ['pageShow', 'focus']) { let resolvePending; const pending = app(() => new Promise((resolve) => { resolvePending = resolve; })); const launch = pending.buttons.find((button) => button.dataset.commandId === 'home').listener('click')(); assert.equal(pending.nodes.get('open-project').disabled, true); pending[restoreEvent](); assert.equal(pending.nodes.get('open-project').disabled, false); resolvePending(); await launch; }
  let resolveVisibility; const visibility = app(() => new Promise((resolve) => { resolveVisibility = resolve; })); const visibilityLaunch = visibility.buttons.find((button) => button.dataset.commandId === 'home').listener('click')(); visibility.visibilityChange(true); assert.equal(visibility.nodes.get('open-project').disabled, true); visibility.visibilityChange(false); assert.equal(visibility.nodes.get('open-project').disabled, false); resolveVisibility(); await visibilityLaunch;
  console.log('PASS: fixed commands, custom save/restore/delete/error handling, launch recovery, and double-launch prevention.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
