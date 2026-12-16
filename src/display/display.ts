import translations from './appearance.json';
import type { App } from 'obsidian';

export type Choices = Record<string, string>;
export type Field = [key: string, label: string, choices?: string, suffix?: string];
export const common: Field[] = [
  ['size', '图标大小|Icon size', '16:小|Small,24:大|Large'],
  ['accent', '强调色|Accent color'],
  ['density', '界面密度|Density', '4:紧凑|Compact,14:宽松|Relaxed'],
  ['radius', '圆角|Corners', '0:直角|Square,4:小圆角|Small,14:大圆角|Large'],
  ['motion', '动效|Motion', 'off:关闭|Off,on:开启|On'],
  ['font', '界面字号|Interface font', '12:12 px,14:14 px,16:16 px,18:18 px,20:20 px'],
];
export const keyFor = (id: string) => id + ':appearance-v1';
const listeners = new Set<() => void>();
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function save(app: App, id: string, values: Choices) {
  app.saveLocalStorage(keyFor(id), JSON.stringify(values));
  for (const fn of listeners) fn();
}
export function read(raw: unknown): Choices {
  try {
    const data = JSON.parse(String(raw || '{}'));
    return Object.fromEntries(
      Object.entries(data).filter(
        ([, value]) => typeof value === 'string' && /^(#[a-f\d]{6}|[a-z\d.-]{1,24})$/i.test(value),
      ),
    ) as Choices;
  } catch {
    return {};
  }
}
const languages = ['zh-tw', 'ja', 'ko', 'de', 'fr', 'es', 'pt', 'ar'];
export function text(label: string, locale: string) {
  const [a, b] = label.split('|');
  const key = locale.toLowerCase().replace('_', '-');
  const language = key === 'zh-tw' || key === 'zh-hant' ? 'zh-tw' : key.split('-')[0];
  if (language === 'zh') return a;
  const name = b || a;
  return translations[name as keyof typeof translations]?.[languages.indexOf(language)] || name;
}
export function fields(
  host: HTMLElement,
  schema: Field[],
  locale: string,
  values: Choices,
  change: (key: string, value: string) => void,
) {
  const doc = host.ownerDocument;
  const groups: Record<string, string> = { size: '通用|General', picker: '日期选择器|Date picker' };
  for (const [key, label, options, suffix] of schema) {
    if (groups[key]) {
      const h = doc.createElement('h4');
      h.style.marginBlock = '20px 4px';
      h.textContent = text(groups[key], locale);
      host.append(h);
    }

    const row = doc.createElement('div');
    row.style.cssText =
      'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:var(--pref-gap,8px) 0;border-bottom:1px solid var(--background-modifier-border)';
    const title = text(label, locale) + (suffix ? ' · ' + suffix : '');
    row.append(title);
    const controls = doc.createElement('div');
    controls.style.cssText = 'display:flex;align-items:center;gap:6px';
    if (options) {
      const input = doc.createElement('select');
      input.className = 'dropdown';
      input.setAttribute('aria-label', title);
      for (const item of [':默认|Default', ...options.split(',')]) {
        const [v, name] = item.split(':');
        const option = doc.createElement('option');
        option.value = v;
        option.textContent = text(name, locale);
        input.append(option);
      }
      input.value = values[key] || '';
      input.onchange = () => change(key, input.value);
      controls.append(input);
    } else {
      const input = doc.createElement('input');
      input.type = 'color';
      const accent = doc.defaultView?.getComputedStyle(host).getPropertyValue('--interactive-accent').trim() || '';
      const fallback = /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#7873db';
      input.value = values[key] || fallback;
      input.setAttribute('aria-label', title);
      const reset = doc.createElement('button');
      reset.type = 'button';
      reset.textContent = text('默认|Default', locale);
      reset.disabled = !values[key];
      reset.onclick = () => {
        input.value = fallback;
        reset.disabled = true;
        change(key, '');
      };
      input.oninput = () => {
        reset.disabled = false;
        change(key, input.value);
      };
      controls.append(input, reset);
    }
    row.append(controls);
    host.append(row);
  }
}
export function css(root: string, v: Choices) {
  const rules: string[] = [];
  const rule = (selector: string, body: string) => {
    if (body) rules.push(root + ' ' + selector + '{' + body + '}');
  };
  if (v.accent)
    rule(
      '',
      '--interactive-accent:' +
        v.accent +
        ';--text-accent:' +
        v.accent +
        ';--color-accent:' +
        v.accent +
        ';accent-color:' +
        v.accent,
    );
  if (v.size)
    rule(
      'img[alt=""][src^="data:image/svg+xml"]',
      'width:' + v.size + 'px!important;height:' + v.size + 'px!important',
    );
  if (v.font)
    rule(
      '',
      'font-size:' +
        v.font +
        'px!important;--font-ui-medium:' +
        v.font +
        'px;--font-text-size:' +
        v.font +
        'px;--nav-item-size:' +
        v.font +
        'px',
    );
  if (v.font)
    rule(
      ':is(.ant-form-item-label label,.ant-btn,.ant-tabs-tab,.ant-picker-cell,.ap-preview)',
      'font-size:' + v.font + 'px!important;--font-ui-medium:' + v.font + 'px!important',
    );
  if (v.radius)
    rule(':is(button,select,input,.ap-preview,.ant-select-selector)', 'border-radius:' + v.radius + 'px!important');
  if (v.density) {
    rule('', '--pref-gap:' + v.density + 'px');
    rule(':is(.ant-form-item,.ap-preview)', 'padding-block:' + v.density + 'px!important;margin-block:0!important');
  }
  if (v.motion === 'off')
    rule('*', 'animation:none!important;transition:none!important;scroll-behavior:auto!important');
  if (v.motion === 'on') rule('button', 'transition:background-color 160ms ease, color 160ms ease!important');
  return rules.join('\n');
}
