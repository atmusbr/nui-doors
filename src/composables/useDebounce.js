/**
 * Retorna uma versão "debounced" de `fn`: só executa após `delay`ms sem novas
 * chamadas. Bom para busca enquanto digita, resize, etc.
 *
 * @example
 * const onSearch = useDebounce((q) => fetchNui("Search", { q }), 300);
 *
 * @param {(...args: any[]) => void} fn
 * @param {number} [delay=300]
 * @returns {(...args: any[]) => void}
 */
export function useDebounce(fn, delay = 300) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}
