import { useMonochrome } from '../../NoteIcon';
import { setMode } from '../../display/presets';
import { usePreferences } from '../../display/Preferences';
import { DisplayFields } from '../../display/Preferences';
import { pickerFields } from '../../display/picker';
import { resetNoteIcon } from '../../NoteIcon';
import { NoteIcon, NoteIconPreference } from '../../NoteIcon';
import { normalizeWorkspaceLocale } from '../../onboarding/locale';
import { ThemeSettings } from '../../theme/ThemeSettings';
import { themeSettingsMessages } from '../../theme/messages';
import { Divider, Form, Input, Switch, Tabs, Typography } from 'antd';
import dayjs from 'dayjs';
import React, { useState, useEffect } from 'react';
import { ARCHIVE, AREA, DAILY, MONTHLY, PROJECT, QUARTERLY, RESOURCE, WEEKLY, YEARLY } from '../../constant';
import { useApp } from '../../hooks/useApp';
import { getI18n, getLocale, normalizeLocale } from '../../i18n';
import type { PluginSettings } from '../../type';
import { DEFAULT_SETTINGS } from '../../view/SettingTab';
import { ConfigProvider } from '../ConfigProvider';
import './index.less';
import { CaptureSettings } from '../../capture/CaptureSettings';
import { captureSettingsMessages } from '../../capture/settings-messages';
import { ProductSettings } from '../../product/ProductSettings';
import { productMessages } from '../../product/messages';
import { InlineAutoComplete } from '../InlineAutoComplete';
import { InlineSelect } from '../InlineSelect';
import { TopBanner } from '../TopBanner';

export const SettingTab = (props: { settings: PluginSettings; saveSettings: (settings: PluginSettings) => void }) => {
  const { app, locale } = useApp() || {};
  const mono = useMonochrome();
  const display = usePreferences(app, 'periodic-para');
  const { settings: initialSettings, saveSettings } = props;
  const [settings, setSetting] = useState(initialSettings);
  const [form] = Form.useForm();
  const folders =
    app?.vault
      .getAllLoadedFiles()
      .filter((file) => !(file as { extension?: string }).extension)
      .map((file) => {
        return {
          label: file.path,
          value: file.path,
        };
      }) || [];
  const files =
    app?.vault
      .getAllLoadedFiles()
      .filter((file) => (file as { extension?: string }).extension === 'md')
      .map((file) => {
        return {
          label: file.path,
          value: file.path,
        };
      }) || [];

  useEffect(() => {
    setSetting(initialSettings);
  }, [initialSettings]);

  const localeKey = normalizeLocale(settings.locale || locale?.locale || getLocale());
  const localeMap = getI18n(localeKey);
  const appearance: Record<string, string> = {
    en: 'Appearance',
    zh: '外观',
    'zh-tw': '外觀',
    ja: '外観',
    ko: '모양',
    de: 'Darstellung',
    fr: 'Apparence',
    es: 'Apariencia',
    pt: 'Aparência',
    ar: 'المظهر',
  };

  return (
    <ConfigProvider localeKey={localeKey}>
      <TopBanner locale={localeKey} />
      <Form
        form={form}
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        initialValues={{ ...settings, locale: settings.locale ? normalizeWorkspaceLocale(settings.locale) : '' }}
        onValuesChange={(changedValues) => {
          const next = { ...settings, ...changedValues };
          setSetting(next);
          saveSettings(next);
        }}
      >
        <Form.Item
          className="lifeos-language-setting"
          name="locale"
          label={localeMap.LANGUAGE}
          help={localeMap.LANGUAGE_HELP}
        >
          <InlineSelect
            options={[
              { value: '', label: localeMap.LANGUAGE_AUTO },
              { value: 'en', label: 'English' },
              { value: 'de', label: 'Deutsch' },
              { value: 'es', label: 'Español' },
              { value: 'fr', label: 'Français' },
              { value: 'pt', label: 'Português' },
              { value: 'zh-cn', label: '简体中文' },
              { value: 'zh-tw', label: '繁體中文' },
              { value: 'ja', label: '日本語' },
              { value: 'ko', label: '한국어' },
              { value: 'ar', label: 'العربية' },
            ]}
          />
        </Form.Item>
        <Tabs
          defaultActiveKey="periodic"
          centered
          items={[
            {
              key: 'product',
              label: (
                <>
                  <NoteIcon kind="book-open" />
                  {productMessages(localeKey).title}
                </>
              ),
              children: app && <ProductSettings app={app} settings={settings} locale={localeKey} />,
            },
            {
              key: 'capture',
              label: (
                <>
                  <NoteIcon kind="square-pen" />
                  {captureSettingsMessages(localeKey).title}
                </>
              ),
              children: app && (
                <CaptureSettings
                  app={app}
                  settings={settings}
                  locale={localeKey}
                  onChange={(paths) => {
                    const next = { ...settings, quickCaptureDefaultThemes: paths };
                    setSetting(next);
                    saveSettings(next);
                  }}
                />
              ),
            },
            {
              key: 'periodic',
              label: (
                <>
                  <NoteIcon kind="calendar" />
                  {localeMap.SETTING_PERIODIC_NOTES}
                </>
              ),
              children: (
                <>
                  <Form.Item name="usePeriodicNotes" label={localeMap.SETTING_TURN_ON}>
                    <Switch />
                  </Form.Item>

                  {settings.usePeriodicNotes && (
                    <>
                      <Form.Item name="periodicNotesPath" label={localeMap.SETTING_PERIODIC_NOTES_FOLDER}>
                        <InlineAutoComplete options={folders} placeholder={DEFAULT_SETTINGS.periodicNotesPath} />
                      </Form.Item>
                      <Form.Item
                        help={localeMap.SETTING_HABIT_HEADER_HELP}
                        name="habitHeader"
                        label={localeMap.SETTING_HABIT_HEADER}
                      >
                        <Input placeholder={DEFAULT_SETTINGS.habitHeader} />
                      </Form.Item>
                      {settings.useThemeNotes && settings.usePARANotes && (
                        <>
                          <Form.Item
                            help={localeMap.SETTING_PROJECT_LIST_HEADER_HELP}
                            name="projectListHeader"
                            label={localeMap.SETTING_PROJECT_LIST_HEADER}
                          >
                            <Input placeholder={DEFAULT_SETTINGS.projectListHeader} />
                          </Form.Item>
                          <Form.Item
                            help={localeMap.SETTING_AREA_LIST_HEADER_HELP}
                            name="areaListHeader"
                            label={localeMap.SETTING_AREA_LIST_HEADER}
                          >
                            <Input placeholder={DEFAULT_SETTINGS.areaListHeader} />
                          </Form.Item>
                        </>
                      )}
                      <Form.Item
                        help={localeMap.SETTING_WEEK_START_HELP}
                        name="weekStart"
                        label={localeMap.SETTING_WEEK_START}
                      >
                        <InlineSelect
                          options={[
                            {
                              value: -1,
                              label: `${localeMap.SETTING_WEEK_START_AUTO}${
                                localeKey.startsWith('zh')
                                  ? `(${localeMap.SETTING_WEEK_START_MONDAY})`
                                  : `(${localeMap.SETTING_WEEK_START_SUNDAY})`
                              }`,
                            },
                            {
                              value: 1,
                              label: localeMap.SETTING_WEEK_START_MONDAY,
                            },
                            {
                              value: 2,
                              label: localeMap.SETTING_WEEK_START_TUESDAY,
                            },
                            {
                              value: 3,
                              label: localeMap.SETTING_WEEK_START_WEDNESDAY,
                            },
                            {
                              value: 4,
                              label: localeMap.SETTING_WEEK_START_THURSDAY,
                            },
                            {
                              value: 5,
                              label: localeMap.SETTING_WEEK_START_FRIDAY,
                            },
                            {
                              value: 6,
                              label: localeMap.SETTING_WEEK_START_SATURDAY,
                            },
                            {
                              value: 0,
                              label: localeMap.SETTING_WEEK_START_SUNDAY,
                            },
                          ]}
                        />
                      </Form.Item>

                      <Form.Item
                        help={localeMap.SETTING_ADVANCED_SETTINGS_HELP}
                        name="usePeriodicAdvanced"
                        label={localeMap.SETTING_ADVANCED_SETTINGS}
                      >
                        <Switch />
                      </Form.Item>
                      {settings.usePeriodicAdvanced &&
                        [DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY].map((item) => {
                          const formatFieldMap: Record<string, string> = {
                            [DAILY]: 'dailyNoteFormat',
                            [WEEKLY]: 'weeklyNoteFormat',
                            [MONTHLY]: 'monthlyNoteFormat',
                            [QUARTERLY]: 'quarterlyNoteFormat',
                            [YEARLY]: 'yearlyNoteFormat',
                          };
                          const defaultFormatMap: Record<string, string> = {
                            [DAILY]: 'YYYY-MM-DD',
                            [WEEKLY]: 'gggg-[W]ww',
                            [MONTHLY]: 'YYYY-MM',
                            [QUARTERLY]: 'YYYY-[Q]Q',
                            [YEARLY]: 'YYYY',
                          };
                          return (
                            <React.Fragment key={item}>
                              <Form.Item
                                name={`periodicNotesTemplateFilePath${item}`}
                                label={`${localeMap[item]}${localeMap.SETTING_TEMPLATE}`}
                              >
                                <InlineAutoComplete
                                  options={files}
                                  placeholder={`${settings.periodicNotesPath}/Templates/${item}.md`}
                                />
                              </Form.Item>
                              <Form.Item
                                help={
                                  <>
                                    {localeMap.SETTING_DATE_FORMAT_SYNTAX}{' '}
                                    <a
                                      href="https://momentjs.com/docs/#/displaying/format/"
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      {localeMap.SETTING_DATE_FORMAT_REFERENCE}
                                    </a>
                                    <br />
                                    {localeMap.SETTING_DATE_FORMAT_PREVIEW}{' '}
                                    <strong>
                                      {dayjs().format(
                                        form.getFieldValue(formatFieldMap[item]) || defaultFormatMap[item],
                                      )}
                                    </strong>
                                  </>
                                }
                                name={formatFieldMap[item]}
                                label={`${localeMap[item]}${localeMap.SETTING_DATE_FORMAT}`}
                                rules={[
                                  {
                                    validator: (_: unknown, value: string) => {
                                      if (!value || value.startsWith(defaultFormatMap[item])) {
                                        return Promise.resolve();
                                      }
                                      return Promise.reject(
                                        new Error(
                                          localeMap.SETTING_DATE_FORMAT_MUST_START_WITH + defaultFormatMap[item],
                                        ),
                                      );
                                    },
                                  },
                                ]}
                              >
                                <Input placeholder={defaultFormatMap[item]} />
                              </Form.Item>
                            </React.Fragment>
                          );
                        })}
                      <Divider />

                      <Form.Item
                        help={
                          <>
                            {localeMap.SETTING_DAILY_RECORD_HELP}
                            <Typography.Link href="https://usememos.com">{' usememos '}</Typography.Link>
                          </>
                        }
                        name="useDailyRecord"
                        label={localeMap.SETTING_DAILY_RECORD}
                      >
                        <Switch />
                      </Form.Item>
                      {settings.useDailyRecord && (
                        <>
                          <Form.Item
                            help={localeMap.SETTING_DAILY_RECORD_HEADER_HELP}
                            name="dailyRecordHeader"
                            label={localeMap.SETTING_DAILY_RECORD_HEADER}
                          >
                            <Input placeholder={DEFAULT_SETTINGS.dailyRecordHeader} />
                          </Form.Item>
                          <Form.Item
                            help={localeMap.SETTING_DAILY_RECORD_API_HELP}
                            name="dailyRecordAPI"
                            label={localeMap.SETTING_DAILY_RECORD_API}
                          >
                            <Input placeholder={DEFAULT_SETTINGS.dailyRecordAPI || 'https://your-use-memos.com'} />
                          </Form.Item>
                          <Form.Item
                            help={
                              <>
                                {localeMap.SETTING_DAILY_RECORD_TOKEN_HELP}
                                <Typography.Link href="https://www.usememos.com/docs/security/access-tokens">
                                  {' token '}
                                </Typography.Link>
                              </>
                            }
                            name="dailyRecordToken"
                            label={localeMap.SETTING_DAILY_RECORD_TOKEN}
                          >
                            <Input.TextArea autoSize={{ minRows: 2 }} />
                          </Form.Item>
                          <Form.Item
                            help={localeMap.SETTING_DAILY_RECORD_TAG_HELP}
                            name="dailyRecordTag"
                            label={localeMap.SETTING_DAILY_RECORD_TAG}
                          >
                            <Input placeholder={DEFAULT_SETTINGS.dailyRecordTag} />
                          </Form.Item>
                          <Form.Item
                            help={localeMap.SETTING_DAILY_RECORD_CREATING_HELP}
                            name="dailyRecordCreating"
                            label={localeMap.SETTING_DAILY_RECORD_CREATING}
                          >
                            <Switch />
                          </Form.Item>
                          <Form.Item
                            help={localeMap.SETTING_DAILY_RECORD_WARNING_HELP}
                            name="dailyRecordWarning"
                            label={localeMap.SETTING_DAILY_RECORD_WARNING}
                          >
                            <Switch />
                          </Form.Item>
                        </>
                      )}
                    </>
                  )}
                </>
              ),
            },
            {
              key: 'para',
              label: (
                <>
                  <NoteIcon kind="folder" />
                  {themeSettingsMessages(localeKey).title}
                </>
              ),
              children: <ThemeSettings settings={settings} locale={localeKey} folders={folders} files={files} />,
            },
            {
              key: 'appearance',
              label: appearance[localeKey] ?? appearance[localeKey.split('-')[0]] ?? appearance.en,
              children: (
                <>
                  <NoteIconPreference locale={localeKey} />
                  {app && (
                    <DisplayFields
                      app={app}
                      id="periodic-para"
                      locale={localeKey}
                      mono={mono}
                      setColor={(duo) => setMode(app, 'periodic-para', 'periodic-para:iconStyle', duo ? 'duo' : 'mono')}
                      schema={pickerFields}
                      reset={() => resetNoteIcon(app)}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
                          width: '100%',
                          gap: 3,
                        }}
                      >
                        {Array.from({ length: 14 }, (_, i) => (
                          <div
                            key={i}
                            style={{
                              display: 'grid',
                              placeItems: 'center',
                              height: Number(display.picker || 36),
                              borderRadius: 'var(--radius-s)',
                              background:
                                i === 5 ? display.selected || 'var(--interactive-accent)' : 'var(--background-primary)',
                              color: i === 5 ? 'var(--text-on-accent)' : i % 7 >= 5 ? display.weekend : undefined,
                              boxShadow:
                                i === 3
                                  ? 'inset 0 0 0 2px ' + (display.today || 'var(--interactive-accent)')
                                  : undefined,
                            }}
                          >
                            {i + 9}
                            {[1, 4, 8].includes(i) && (
                              <span
                                style={{
                                  height: display.mark === 'bar' ? 2 : 6,
                                  width: display.mark === 'bar' ? 10 : 6,
                                  borderRadius: display.mark === 'square' ? 0 : 5,
                                  background: display.mark === 'ring' ? 'transparent' : 'var(--interactive-accent)',
                                  border: '1px solid var(--interactive-accent)',
                                }}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </DisplayFields>
                  )}
                  {settings.usePeriodicNotes && (
                    <Form.Item
                      help={localeMap.SETTING_CHINESE_CALENDAR_HELP}
                      name="useChineseCalendar"
                      label={localeMap.SETTING_CHINESE_CALENDAR}
                    >
                      <Switch />
                    </Form.Item>
                  )}
                </>
              ),
            },
          ]}
        />
      </Form>
    </ConfigProvider>
  );
};
