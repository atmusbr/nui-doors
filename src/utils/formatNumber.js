/**
 * Formata números no padrão pt-BR (separador de milhar).
 * Formatter cacheado (criar `Intl.NumberFormat` por chamada é caro no CEF).
 * @param {number} value
 * @returns {string}
 */
const numberFormatter = new Intl.NumberFormat("pt-BR");

export const formatNumber = (value) => numberFormatter.format(value);
