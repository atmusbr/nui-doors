import { ref } from "vue";

/**
 * Copia texto para a área de transferência. `copied` fica `true` por ~1.5s
 * após uma cópia bem-sucedida (útil para feedback "Copiado!").
 *
 * @example
 * const { copy, copied } = useClipboard();
 * copy("texto");
 *
 * @returns {{ copy: (text: any) => Promise<boolean>, copied: import('vue').Ref<boolean> }}
 */
export function useClipboard() {
  const copied = ref(false);
  let timer = null;

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(String(text));
      copied.value = true;
      clearTimeout(timer);
      timer = setTimeout(() => (copied.value = false), 1500);
      return true;
    } catch {
      return false;
    }
  };

  return { copy, copied };
}
