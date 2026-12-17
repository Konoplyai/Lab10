/**
 * Тимчасові перевірки власних правил і formDataToItem (ЛР 10).
 * console.assert виводить повідомлення лише для хибної умови.
 * Модуль видаляється перед фінальним комітом.
 */
import { products } from './data.js';
import {
  normalizeText,
  validateAtLeastOne,
  validateNotInFuture,
  validateOldPriceAbovePrice,
  validateStockMatchesAvailability,
  validateTitleUnique,
  validateTrimmedLength,
} from './validators.js';
import { formDataToItem, imageNameFromFile, textOrNull, toNumberOrNull } from './form-data.js';

let total = 0;
let failed = 0;
function check(condition, message) {
  total += 1;
  if (!condition) {
    failed += 1;
  }
  console.assert(condition, message);
}

const base = { items: products, currentId: null, today: '2026-12-16', values: {} };

// Унікальність назви
check(validateTitleUnique('  ґрунт   УНІВЕРСАЛЬНИЙ, 10 л ', base) !== '', 'назва з іншим регістром і пробілами - дублікат');
check(validateTitleUnique('Ґрунт універсальний, 10 л', { ...base, currentId: 2 }) === '', 'товар, що редагується, не дублікат сам себе');
check(validateTitleUnique('Насіння кавуна «Огонек»', base) === '', 'нова назва - не дублікат');

// Дата з контексту
check(validateNotInFuture('2026-12-16', base) === '', 'сьогоднішня дата коректна');
check(validateNotInFuture('2026-12-17', base) !== '', 'завтрашня дата - у майбутньому');
check(validateNotInFuture('2026-12-17', { ...base, today: '2026-12-20' }) === '', 'з іншою датою в контексті те саме значення коректне');

// Довжина після trim
check(validateTrimmedLength('          ', { constraints: { minLength: 10 } }) !== '', 'текст із самих пробілів не проходить мінімальну довжину');
check(validateTrimmedLength('  Сходи дружні  ', { constraints: { minLength: 10 } }) === '', 'пробіли на краях не враховуються, решта проходить');
check(normalizeText('  Насіння   кавуна  ') === 'Насіння кавуна', 'кілька пробілів поспіль - один');

// Залежності між полями
check(validateStockMatchesAvailability('0', { ...base, values: { inStock: true } }) !== '', '«Є в наявності» і 0 на складі - помилка');
check(validateStockMatchesAvailability('12', { ...base, values: { inStock: true } }) === '', '«Є в наявності» і 12 на складі - коректно');
check(validateStockMatchesAvailability('5', { ...base, values: { inStock: false } }) !== '', 'без позначки і 5 на складі - помилка');
check(validateOldPriceAbovePrice('30', { ...base, values: { price: '35' } }) !== '', 'ціна до знижки менша за ціну - помилка');
check(validateOldPriceAbovePrice('', { ...base, values: { price: '35' } }) === '', 'порожня ціна до знижки - коректно');
check(validateAtLeastOne([]) !== '' && validateAtLeastOne(['spring']) === '', 'група прапорців: хоча б один');

// formDataToItem і нормалізація
const formData = new FormData();
formData.set('title', '  Насіння   кавуна  ');
formData.set('price', '32.5');
formData.set('oldPrice', '');
formData.set('stock', '10');
formData.set('priceUnit', '   ');
formData.append('seasons', 'spring');
const item = formDataToItem(formData, { id: 15, image: 'kavun' });
check(item.inStock === false, 'невідмічений прапорець - false');
check(item.oldPrice === null, 'порожнє необов\'язкове число - null');
check(item.price === 32.5 && item.stock === 10, 'числа - Number, а не рядки');
check(item.title === 'Насіння кавуна' && item.priceUnit === null, 'текст нормалізовано, порожній необов\'язковий - null');
check(toNumberOrNull('0') === 0 && textOrNull(' a ') === 'a', '0 лишається 0, текст обрізано');
check(imageNameFromFile('Kavun Ogonyok.JPG') === 'kavun-ogonyok', 'назва файлу зображення');

console.info(`checks.js: перевірок ${total}, провалено ${failed}`);
