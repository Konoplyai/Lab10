/**
 * Точка входу сторінки адміністрування: форма додавання товару.
 */
import { products } from './data.js';
import { requireElement } from './dom.js';
import { PRODUCT_DEPENDENCIES, PRODUCT_RULES } from './validators.js';
import { connectErrorSummary, connectLiveValidation, renderErrorSummary, validateForm } from './form-validation.js';
import { readFormValues } from './form-data.js';

const form = requireElement('#product-form');
const summary = requireElement('#product-form-errors');

// Скрипт бере показ помилок на себе; без скрипта працює вбудована валідація
form.noValidate = true;
form.classList.add('form--enhanced');
connectErrorSummary(summary);

function todayIso() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function buildContext() {
  return { items: products, currentId: null, today: todayIso(), values: readFormValues(form) };
}

connectLiveValidation(form, { rules: PRODUCT_RULES, dependencies: PRODUCT_DEPENDENCIES, getContext: buildContext });

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const errors = validateForm(form, PRODUCT_RULES, buildContext());
  renderErrorSummary(summary, errors);
  if (errors.length > 0) {
    summary.focus();
  }
});
