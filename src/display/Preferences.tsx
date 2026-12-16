import { current, link, onDisplayChange, presetBar, presetLabels, changeDisplay } from './presets';
import type { App } from 'obsidian';
import React, { useSyncExternalStore, useRef, useLayoutEffect } from 'react';
import { type Field, type Choices, fields, common, read, save, subscribe, css } from './display';
function watch(fn: () => void) {
  const a = subscribe(fn),
    b = onDisplayChange(fn);
  return () => {
    a();
    b();
  };
}
export function usePreferences(app?: App, id = '') {
  const raw = useSyncExternalStore(watch, () => current(app, id));
  return React.useMemo(() => read(raw), [raw]);
}
export function DisplayFields({
  app,
  id,

  schema,
  locale,
  mono,
  setColor,
  reset,
  children,
}: {
  app: App;
  id: string;

  schema: Field[];
  locale: string;
  mono: boolean;
  setColor: (duo: boolean) => void;
  reset: () => void;
  children: React.ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);

  const [revision, refresh] = React.useReducer((n: number) => n + 1, 0);
  const bar = useRef<HTMLDivElement>(null);
  const labels = presetLabels(locale);
  useLayoutEffect(() => {
    presetBar(bar.current!, app, id, locale, () => mono, setColor, refresh);
  }, [app, id, locale, mono, setColor, revision]);
  const schemaKey = JSON.stringify(schema);

  useLayoutEffect(() => {
    const el = host.current!;
    el.replaceChildren();
    fields(el, [...common, ...JSON.parse(schemaKey)], locale, read(current(app, id)), (key, value) => {
      const next = read(current(app, id));
      if (value) next[key] = value;
      else delete next[key];
      changeDisplay(app, id, next);
    });
  }, [app, id, schemaKey, locale, revision]);
  return (
    <>
      <div ref={bar} />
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
        <span style={{ fontSize: 'var(--font-ui-small)', color: 'var(--text-muted)', width: '100%' }}>{labels[5]}</span>
        {children}
      </div>
      <div ref={host} />
      <button
        type="button"
        style={{ marginBlock: 12 }}
        onClick={() => {
          link(app, id, false, mono);
          save(app, id, {});
          reset();
          refresh();
        }}
      >
        {labels[6]}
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
