/**
 * Дані форми: зчитування значень для залежних правил, перетворення
 * на об'єкт моделі й заповнення форми даними товару.
 */

/** Поточні значення полів: одиночний прапорець - boolean, група прапорців - масив. */
export function readFormValues(form) {
  const values = {};
  for (const element of form.elements) {
    if (!element.name || element.type === 'submit' || element.type === 'reset' || element.type === 'button') {
      continue;
    }
    const group = form.elements.namedItem(element.name);
    const isGroup = typeof RadioNodeList !== 'undefined' && group instanceof RadioNodeList;
    if (element.type === 'checkbox' && isGroup) {
      values[element.name] = [...group].filter((box) => box.checked).map((box) => box.value);
    } else if (element.type === 'checkbox') {
      values[element.name] = element.checked;
    } else if (element.type === 'radio') {
      values[element.name] = group.value;
    } else if (element.type !== 'file') {
      values[element.name] = element.value;
    }
  }
  return values;
}
