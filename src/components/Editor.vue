<script setup>
import { watch } from "vue";
import { useEditor, EditorContent } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder, CharacterCount } from "@tiptap/extensions";
import { theme } from "@stores/theme";
import EditorButton from "./EditorButton.vue";
import Bold from "@icons/Bold.vue";
import Italic from "@icons/Italic.vue";
import Underline from "@icons/Underline.vue";

const props = defineProps({
  modelValue: {},
  label: {},
  placeholder: {},
  max: { default: 1000 },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(["update:modelValue"]);

const editor = useEditor({
  content: props.modelValue,
  editable: !props.disabled,
  editorProps: {
    attributes: {
      class:
        "h-28 overflow-y-auto scrollbar-hide max-w-none focus:outline-none text-sm",
    },
  },
  extensions: [
    StarterKit,
    Placeholder.configure({
      placeholder: props.placeholder || "Digite aqui...",
      emptyEditorClass: "is-editor-empty",
    }),
    CharacterCount.configure({ limit: props.max }),
  ],
  onUpdate: () => {
    if (editor.value) emit("update:modelValue", editor.value.getHTML());
  },
});

watch(
  () => props.modelValue,
  (value) => {
    if (!editor.value) return;
    if (editor.value.getHTML() !== value)
      editor.value.commands.setContent(value, { emitUpdate: false });
  },
);
</script>

<template>
  <div
    :class="[
      'bg-white/[0.025] ring-1 rounded-md relative pb-4 pt-1 transition',
      editor?.isFocused
        ? theme.grayscale
          ? '!ring-white'
          : '!ring-main'
        : 'ring-white/5',
    ]"
  >
    <div class="flex items-center gap-3 pt-3 px-5">
      <p v-if="label" class="text-white/50 text-xs">{{ label }}</p>
      <div v-if="editor" class="flex items-stretch gap-1.5">
        <EditorButton
          tooltip="Negrito"
          :icon="Bold"
          :active="editor.isActive('bold')"
          @click="editor.chain().focus().toggleBold().run()"
        />
        <EditorButton
          tooltip="Itálico"
          :icon="Italic"
          :active="editor.isActive('italic')"
          @click="editor.chain().focus().toggleItalic().run()"
        />
        <EditorButton
          tooltip="Sublinhado"
          :icon="Underline"
          :active="editor.isActive('underline')"
          @click="editor.chain().focus().toggleUnderline().run()"
        />
      </div>
    </div>

    <EditorContent class="pt-1 pb-3 px-5" :editor="editor" />

    <div
      v-if="editor"
      class="absolute bottom-3 right-5 text-white/40 text-xs pointer-events-none"
    >
      {{ editor.storage.characterCount.characters() }} / {{ max }}
    </div>
  </div>
</template>

<style scoped>
:deep(.ProseMirror) p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  color: #ffffff80;
  pointer-events: none;
  height: 0;
}
:deep(.ProseMirror) strong {
  font-weight: 700;
}
:deep(.ProseMirror) em {
  font-style: italic;
}
:deep(.ProseMirror) u {
  text-decoration: underline;
}
</style>
