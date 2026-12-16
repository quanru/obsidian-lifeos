import { iconMode, setMode, onDisplayChange } from './display/presets';
import React, { useSyncExternalStore } from 'react';
import { useApp } from './hooks/useApp';
import art from './kubai.json';

const preference = 'periodic-para:iconStyle';
const subscribers = new Set<() => void>();
function subscribe(update: () => void) {
  const off = onDisplayChange(update);
  subscribers.add(update);
  return () => {
    off();
    subscribers.delete(update);
  };
}

export function useMonochrome() {
  const app = useApp()?.app;
  return useSyncExternalStore(
    subscribe,
    () => iconMode(app, 'periodic-para', preference) !== 'duo',
    () => true,
  );
}

function imageSource(draw: string) {
  const svg = draw
    .replace(/currentColor/g, '#858585')
    .replace('</svg>', '<metadata>' + art.license + '</metadata></svg>');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function prependNoteIcon(app: import('obsidian').App, title: HTMLElement, kind: keyof typeof art.icons) {
  const image = title.ownerDocument.createElement('img');
  image.alt = '';
  image.width = image.height = 21;
  image.style.cssText = 'vertical-align:middle;margin-inline-end:8px';
  image.src = imageSource(art.icons[kind][iconMode(app, 'periodic-para', preference) !== 'duo' ? 1 : 0]);
  title.prepend(image);
}

export function NoteIcon({ kind }: { kind: keyof typeof art.icons }) {
  const draw = art.icons[kind][useMonochrome() ? 1 : 0];
  return (
    <img
      alt=""
      src={imageSource(draw)}
      style={{ width: 17, height: 17, verticalAlign: 'middle', marginInlineEnd: 5 }}
    />
  );
}

const labels: Record<string, string[]> = {
  en: ['Icon style', 'Color', 'Monochrome'],
  zh: ['图标风格', '彩色', '单色'],
  'zh-tw': ['圖示風格', '彩色', '單色'],
  ja: ['アイコンのスタイル', '2色', '単色'],
  ko: ['아이콘 스타일', '두 가지 색', '단색'],
  fr: ['Style des icônes', 'Bicolore', 'Monochrome'],
  es: ['Estilo de iconos', 'Dos tonos', 'Monocromo'],
  pt: ['Estilo dos ícones', 'Duas cores', 'Monocromático'],
  de: ['Symbolstil', 'Zweifarbig', 'Einfarbig'],
  ar: ['نمط الأيقونات', 'ثنائي اللون', 'أحادي اللون'],
};
export function NoteIconPreference({ locale }: { locale: string }) {
  const app = useApp()?.app;
  const mono = useMonochrome();
  const key = locale.toLowerCase().replace('_', '-');
  const [label, duo, line] = labels[key] || labels[key.split('-')[0]] || labels.en;
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBlock: 12 }}>
      <label>
        <NoteIcon kind="book-open" />
        {label}{' '}
        <select
          className="dropdown"
          value={mono ? 'mono' : 'duo'}
          onChange={(e) => {
            if (app) setMode(app, 'periodic-para', preference, e.target.value);
            for (const update of subscribers) update();
          }}
        >
          <option value="mono">{line}</option>
          <option value="duo">{duo}</option>
        </select>
      </label>
      <a href="https://icons.kubai.design/" rel="noopener noreferrer" target="_blank">
        Kubai Icons
      </a>
    </div>
  );
}
export function resetNoteIcon(app: import('obsidian').App) {
  app.saveLocalStorage(preference, 'mono');
  for (const update of subscribers) update();
}
