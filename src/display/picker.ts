import type { Field, Choices } from './display';
export const pickerFields: Field[] = [
  ['picker', '日期选择器|Date picker', '32:紧凑|Compact,44:宽松|Relaxed'],
  ['today', '今天|Today'],
  ['selected', '选中日期|Selected date'],
  ['weekend', '周末|Weekends'],
  ['mark', '已有笔记标记|Existing note marker', 'ring:圆环|Ring,square:方块|Square,bar:短线|Bar'],
  ['lunar', '农历字号|Lunar calendar font', '10:10 px,12:12 px,14:14 px'],
];
export function pickerCSS(root: string, v: Choices) {
  const rules: string[] = [];
  function add(sel: string, rule: string) {
    rules.push(root + ' ' + sel + '{' + rule + '}');
  }
  if (v.picker) add('.ant-picker-content .ant-picker-cell', 'height:' + v.picker + 'px!important');
  if (v.today)
    add('.ant-picker-cell-today .ant-picker-cell-inner', 'box-shadow:inset 0 0 0 2px ' + v.today + '!important');
  if (v.weekend)
    add('.ant-picker-cell:not(.ant-picker-cell-selected) .note-weekend', 'color:' + v.weekend + '!important');
  if (v.selected) add('.ant-picker-cell-selected .ant-picker-cell-inner', 'background:' + v.selected + '!important');
  if (v.lunar) add('.cell-container .chinese-cal', 'font-size:' + v.lunar + 'px!important');
  if (v.mark)
    add(
      '.cell-container :is(.dot,.week-dot)',
      'font-size:0!important;width:' +
        (v.mark === 'bar' ? 10 : 6) +
        'px!important;height:' +
        (v.mark === 'bar' ? 2 : 6) +
        'px!important;border-radius:' +
        (v.mark === 'ring' ? '50%' : '0') +
        '!important;border:1px solid var(--interactive-accent);background:' +
        (v.mark === 'ring' ? 'transparent' : 'var(--interactive-accent)') +
        '!important',
    );
  return rules.join('\n');
}
