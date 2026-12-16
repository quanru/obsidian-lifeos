import type { App } from 'obsidian';
import React, { useSyncExternalStore, useRef, useLayoutEffect } from 'react';
import { type Field, type Choices, fields, common, keyFor, read, save, subscribe, css } from './display';
export function usePreferences(app?: App, id = '') {
  const raw = useSyncExternalStore(subscribe, () => app?.loadLocalStorage?.(keyFor(id)) || '');
  return React.useMemo(() => read(raw), [raw]);
}
export function DisplayFields({
  app,
  id,
  zh,
  schema,
  reset,
  children,
}: {
  app: App;
  id: string;
  zh: boolean;
  schema: Field[];
  reset: () => void;
  children: React.ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);

  const schemaKey = JSON.stringify(schema);
  const [revision, refresh] = React.useReducer((n: number) => n + 1, 0);
  useLayoutEffect(() => {
    const el = host.current!;
    el.replaceChildren();
    fields(el, [...common, ...JSON.parse(schemaKey)], zh, read(app.loadLocalStorage(keyFor(id))), (key, value) => {
      const next = read(app.loadLocalStorage(keyFor(id)));
      if (value) next[key] = value;
      else delete next[key];
      save(app, id, next);
    });
  }, [app, id, schemaKey, zh, revision]);
  return (
    <>
      <div
        className="ap-preview"
        style={{
          marginBlock: 12,
          padding: 12,
          background: 'var(--background-secondary)',
          borderInlineStart: '3px solid var(--interactive-accent)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 8,
        }}
      >
        {children}
        <span style={{ color: 'var(--text-accent)' }}>{zh ? '实时预览' : 'Live preview'}</span>
      </div>
      <div ref={host} />
      <button
        type="button"
        style={{ marginBlock: 12 }}
        onClick={() => {
          save(app, id, {});
          reset();
          refresh();
        }}
      >
        {zh ? '恢复图标和外观默认值' : 'Reset icons and display preferences'}
      </button>
    </>
  );
}
export function Surface({ app, id, extra }: { app?: App; id: string; extra?: (root: string, v: Choices) => string }) {
  const prefs = usePreferences(app, id);
  const marker = useRef<HTMLStyleElement>(null);
  useLayoutEffect(() => {
    const host = marker.current?.parentElement;
    if (!host) return;
    host.setAttribute('data-display-scope', id);
    return () => host.removeAttribute('data-display-scope');
  }, [id]);
  const root = '[data-display-scope="' + id + '"]';
  return <style ref={marker}>{css(root, prefs) + (extra?.(root, prefs) || '')}</style>;
}
