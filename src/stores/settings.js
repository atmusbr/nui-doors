import { defineStore } from "pinia";
import { ref } from "vue";
import fetchNui from "@utils/fetchNui";

export const useSettingsStore = defineStore("settings", () => {
  const display = ref(true);

  return {
    display,
    close: () => {
      fetchNui("Close");
      display.value = false;
    },
  };
});
