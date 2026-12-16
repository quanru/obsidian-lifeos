import type { App } from 'obsidian';
import { type Choices, read, keyFor, save } from './display';

const sharedKey = 'obsidian-appearance:linked-v1';
const keys = ['accent', 'radius'] as const;
const flag = (id: string) => keyFor(id) + ':linked';
const channel = 'obsidian-appearance:changed-v1';
export function onDisplayChange(update: () => void) {
  document.addEventListener(channel, update);
  return () => document.removeEventListener(channel, update);
}
function broadcast() {
  document.dispatchEvent(new Event(channel));
}
export function linked(app: App, id: string) {
  return app.loadLocalStorage?.(flag(id)) === true;
}
function shared(app: App) {
  return read(app.loadLocalStorage?.(sharedKey));
}
export function current(app: App | undefined, id: string) {
  const raw = app?.loadLocalStorage?.(keyFor(id)) || '';
  if (!app || !linked(app, id)) return raw;
  const result = read(raw);
  const common = shared(app);
  for (const key of keys) {
    if (common[key]) result[key] = common[key];
    else delete result[key];
  }
  return JSON.stringify(result);
}
export function iconMode(app: App | undefined, id: string, key: string) {
  return app && linked(app, id) ? shared(app).icon : app?.loadLocalStorage?.(key);
}
export function setMode(app: App, id: string, key: string, value: string) {
  if (linked(app, id)) app.saveLocalStorage(sharedKey, JSON.stringify({ ...shared(app), icon: value }));
  else app.saveLocalStorage(key, value);
  broadcast();
}
export function changeDisplay(app: App, id: string, values: Choices) {
  if (linked(app, id)) {
    const local = read(app.loadLocalStorage(keyFor(id)));
    const common = shared(app);
    const next = { ...values };
    for (const key of keys) {
      if (values[key]) common[key] = values[key];
      else delete common[key];
      if (local[key]) next[key] = local[key];
      else delete next[key];
    }
    app.saveLocalStorage(sharedKey, JSON.stringify(common));
    save(app, id, next);
    broadcast();
  } else save(app, id, values);
}
export function link(app: App, id: string, enabled: boolean, mono: boolean) {
  if (enabled && !app.loadLocalStorage(sharedKey)) {
    const { accent, radius } = read(current(app, id));
    app.saveLocalStorage(sharedKey, JSON.stringify({ accent, radius, icon: mono ? 'mono' : 'duo' }));
  }
  app.saveLocalStorage(flag(id), enabled);
  broadcast();
}
export const presets = {
  classic: {},
  minimal: { size: '16', radius: '0', motion: 'off' },
  color: { accent: '#8363d6', radius: '14' },
  compact: { size: '16', density: '4', radius: '4', font: '12' },
} as const;
export function applyPreset(app: App, id: string, name: keyof typeof presets) {
  const next = read(current(app, id));
  for (const key of ['accent', 'radius', 'motion', 'font', 'density', 'size']) delete next[key];
  changeDisplay(app, id, { ...next, ...presets[name] });
}
const copy: Record<string, string[]> = {
  en: [
    'Classic',
    'Minimal',
    'Colorful',
    'Compact',
    'Share icon style, accent and corners with linked plugins',
    'Live preview',
    'Reset icons and display preferences',
  ],
  zh: ['经典', '极简', '彩色', '紧凑', '与已关联插件共享图标风格、强调色和圆角', '实时预览', '恢复图标和外观默认值'],
  'zh-tw': [
    '經典',
    '極簡',
    '彩色',
    '緊湊',
    '與已關聯外掛共用圖示風格、強調色和圓角',
    '即時預覽',
    '恢復圖示和外觀預設值',
  ],
  ja: [
    'クラシック',
    'ミニマル',
    'カラフル',
    'コンパクト',
    '連携したプラグインでアイコン、アクセント色、角丸を共有',
    'プレビュー',
    'アイコンと外観をリセット',
  ],
  ko: [
    '클래식',
    '미니멀',
    '컬러',
    '좁게',
    '연결한 플러그인과 아이콘, 강조색 및 모서리 공유',
    '미리보기',
    '아이콘과 모양 초기화',
  ],
  de: [
    'Klassisch',
    'Minimal',
    'Bunt',
    'Kompakt',
    'Symbole, Akzentfarbe und Ecken mit verknüpften Plugins teilen',
    'Vorschau',
    'Symbole und Darstellung zurücksetzen',
  ],
  fr: [
    'Classique',
    'Minimal',
    'Coloré',
    'Compact',
    'Partager les icônes, la couleur et les angles entre extensions liées',
    'Aperçu',
    'Réinitialiser les icônes et l’apparence',
  ],
  es: [
    'Clásico',
    'Mínimo',
    'Colorido',
    'Compacto',
    'Compartir iconos, color y esquinas con los complementos vinculados',
    'Vista previa',
    'Restablecer iconos y apariencia',
  ],
  pt: [
    'Clássico',
    'Mínimo',
    'Colorido',
    'Compacto',
    'Compartilhar ícones, cor e cantos com plugins vinculados',
    'Prévia',
    'Redefinir ícones e aparência',
  ],
  ar: [
    'كلاسيكي',
    'بسيط',
    'ملون',
    'مضغوط',
    'مشاركة الأيقونات واللون والزوايا مع الإضافات المرتبطة',
    'معاينة',
    'استعادة الأيقونات والمظهر',
  ],
};
export function presetLabels(locale: string) {
  const k = locale.toLowerCase().replace('_', '-');
  return copy[k] || copy[k.split('-')[0]] || copy.en;
}
export function presetBar(
  host: HTMLElement,
  app: App,
  id: string,
  locale: string,
  mono: () => boolean,
  setColor: (duo: boolean) => void,
  refresh: () => void,
) {
  const doc = host.ownerDocument,
    labels = presetLabels(locale);
  host.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:12px 0';
  host.replaceChildren();
  (Object.keys(presets) as (keyof typeof presets)[]).forEach((key, i) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.textContent = labels[i];
    b.dataset.preset = key;
    b.style.cssText = 'flex:1 1 68px;min-height:32px';
    b.onclick = () => {
      applyPreset(app, id, key);
      setColor(key === 'color');
      refresh();
    };
    host.append(b);
  });
  const label = doc.createElement('label');
  label.style.cssText =
    'display:flex;align-items:center;gap:6px;flex-basis:100%;font-size:var(--font-ui-small);color:var(--text-muted)';
  const box = doc.createElement('input');
  box.type = 'checkbox';
  box.checked = linked(app, id);
  box.onchange = () => {
    link(app, id, box.checked, mono());
    refresh();
  };
  label.append(box, labels[4]);
  host.append(label);
}
