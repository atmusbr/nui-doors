<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
import { useVirtualList } from "@vueuse/core";
import Empty from "@components/Empty.vue";
import Input from "@components/Input.vue";
import Dialog from "@components/Dialog.vue";
import Toasts from "@components/Toasts.vue";
import SearchInput from "@components/SearchInput.vue";
import CheckSmall from "@icons/CheckSmall.vue";
import Creative from "@icons/Creative.vue";
import Door from "@icons/Door.vue";
import Location from "@icons/Location.vue";
import Plus from "@icons/Plus.vue";
import Trash from "@icons/Trash.vue";
import fetchNui from "@utils/fetchNui";
import registerTheme from "@utils/registerTheme";
import { notify } from "@stores/notifications";
import { theme } from "@stores/theme";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";

const defaults = ref({
  AutoLock: 0,
  InteractionDistance: 2,
  ViewDistance: 5,
});

const newForm = () => ({
  Name: "",
  Password: "",
  RemovePassword: false,
  HasPassword: false,
  AutoLock: defaults.value.AutoLock,
  InteractionDistance: defaults.value.InteractionDistance,
  ViewDistance: defaults.value.ViewDistance,
  HideLabel: false,
  Locked: true,
  Leaves: [],
  Passports: [],
  Groups: [],
});

const isOpen = ref(false);
const editing = ref(false);
const doors = ref([]);
const selectedId = ref();
const doorSearch = ref("");
const groupSearch = ref("");
const passportSearch = ref("");
const passport = ref("");
const activeTab = ref("general");
const form = reactive(newForm());
const saving = ref(false);
const showPassword = ref(false);
const showAddUser = ref(false);
const addingUser = ref(false);
const showDelete = ref(false);
const formKey = ref(0);
const limits = ref({
  AutoLock: 86400,
  InteractionDistance: 10,
  ViewDistance: 10,
});
const maxLeaves = ref(2);

watch(
  () => form.AutoLock,
  (value) => {
    if (Number(value) > limits.value.AutoLock)
      form.AutoLock = limits.value.AutoLock;
  },
);
watch(
  () => form.InteractionDistance,
  (value) => {
    if (Number(value) > limits.value.InteractionDistance)
      form.InteractionDistance = limits.value.InteractionDistance;
  },
);
watch(
  () => form.ViewDistance,
  (value) => {
    if (Number(value) > limits.value.ViewDistance)
      form.ViewDistance = limits.value.ViewDistance;
  },
);

const filteredDoors = computed(() => {
  const search = doorSearch.value.toLowerCase().trim();
  return doors.value.filter(
    (door) =>
      !search ||
      door.Name.toLowerCase().includes(search) ||
      String(door.Id).includes(search),
  );
});

const {
  list: virtualDoors,
  containerProps,
  wrapperProps,
  scrollTo,
} = useVirtualList(filteredDoors, { itemHeight: 64 });

watch(doorSearch, () => scrollTo(0));
watch(activeTab, () => {
  passportSearch.value = "";
  groupSearch.value = "";
});

const groupName = (group) => theme.value.groups?.[group]?.Name || group;
const allGroups = computed(() =>
  Object.keys(theme.value.groups || {}).sort((a, b) =>
    groupName(a).toLowerCase().localeCompare(groupName(b).toLowerCase()),
  ),
);
const filteredGroups = computed(() => {
  const search = groupSearch.value.toLowerCase().trim();
  return allGroups.value.filter(
    (group) =>
      !search ||
      group.toLowerCase().includes(search) ||
      groupName(group).toLowerCase().includes(search),
  );
});
const filteredPassports = computed(() => {
  const search = passportSearch.value.toLowerCase().trim();
  return form.Passports.filter(
    (user) =>
      !search ||
      String(user.Passport).includes(search) ||
      user.Name.toLowerCase().includes(search),
  );
});
const tabs = computed(() => [
  { key: "general", label: "Configuração" },
  { key: "passports", label: "Usuários", count: form.Passports.length },
  { key: "groups", label: "Grupos", count: form.Groups.length },
]);

function setForm(value) {
  delete form.Id;
  Object.assign(form, newForm(), value || {}, {
    Leaves: [...(value?.Leaves || [])],
    Passports: [...(value?.Passports || [])],
    Groups: [...(value?.Groups || [])],
    Password: value?.Password || "",
    RemovePassword: false,
  });
  selectedId.value = value?.Id;
  editing.value = true;
  activeTab.value = "general";
  formKey.value++;
}

function cancel() {
  delete form.Id;
  Object.assign(form, newForm());
  selectedId.value = undefined;
  editing.value = false;
  activeTab.value = "general";
}

function removePassword() {
  form.RemovePassword = true;
  showPassword.value = false;
}

async function selectDoor() {
  if (form.Leaves.length < maxLeaves.value)
    await fetchNui("SelectDoor", JSON.parse(JSON.stringify(form)));
}

async function save() {
  if (!form.Name.trim())
    return notify({
      type: "vermelho",
      title: "Atenção",
      text: "Informe o nome da porta.",
    });
  if (!form.Leaves.length) {
    activeTab.value = "general";
    return notify({
      type: "vermelho",
      title: "Atenção",
      text: "Selecione ao menos uma porta no mapa.",
    });
  }

  saving.value = true;
  try {
    const response = await fetchNui(
      "SaveDoor",
      JSON.parse(JSON.stringify(form)),
    );
    if (!response?.Success)
      return notify({
        type: "vermelho",
        title: "Atenção",
        text: response?.Message || "Não foi possível salvar.",
      });

    const index = doors.value.findIndex((door) => door.Id === response.Door.Id);
    if (index >= 0) doors.value.splice(index, 1, response.Door);
    else doors.value.push(response.Door);
    doors.value.sort((a, b) => a.Id - b.Id);
    setForm(response.Door);
    notify({ type: "verde", title: "Tudo certo", text: response.Message });
  } finally {
    saving.value = false;
  }
}

async function removeDoor() {
  if (
    form.Id &&
    (await fetchNui("DeleteDoor", {
      Id: form.Id,
    }))
  ) {
    doors.value = doors.value.filter((door) => door.Id !== form.Id);
    showDelete.value = false;
    cancel();
    notify({
      type: "verde",
      title: "Tudo certo",
      text: "Porta excluída.",
    });
  }
}

async function goToDoor() {
  if (
    form.Id &&
    !(await fetchNui("GoToDoor", {
      Id: form.Id,
    }))
  )
    notify({
      type: "vermelho",
      title: "Atenção",
      text: "Não foi possível localizar a porta.",
    });
}

function openAddUser() {
  passport.value = "";
  showAddUser.value = true;
}

async function addUser() {
  if (addingUser.value) return;
  const id = Number.parseInt(passport.value);
  if (!id || id < 1)
    return notify({
      type: "vermelho",
      title: "Atenção",
      text: "Digite um passaporte válido.",
    });
  if (form.Passports.some((user) => user.Passport === id)) {
    showAddUser.value = false;
    return notify({
      type: "amarelo",
      title: "Atenção",
      text: "Este usuário já foi adicionado.",
    });
  }

  addingUser.value = true;
  try {
    const user = await fetchNui("PlayerName", { Passport: id });
    if (!user)
      return notify({
        type: "vermelho",
        title: "Atenção",
        text: "Nenhum usuário encontrado com esse passaporte.",
      });
    form.Passports.push(user);
    showAddUser.value = false;
  } finally {
    addingUser.value = false;
  }
}

function toggleGroup(group) {
  const index = form.Groups.indexOf(group);
  if (index >= 0) form.Groups.splice(index, 1);
  else form.Groups.push(group);
}

useNuiEvent("Open", (payload) => {
  doors.value = payload.Doors || [];
  if (payload.Limits) limits.value = payload.Limits;
  if (payload.Defaults) defaults.value = payload.Defaults;
  if (payload.MaxLeaves) maxLeaves.value = payload.MaxLeaves;
  if (payload.Form) setForm(payload.Form);
  else cancel();
  isOpen.value = true;
});
useNuiEvent("Close", () => {
  isOpen.value = false;
});
useNuiEvent("DoorUpdated", (door) => {
  const index = doors.value.findIndex((item) => item.Id === door.Id);
  if (index >= 0) doors.value[index] = { ...doors.value[index], ...door };
  if (selectedId.value === door.Id) form.Locked = door.Locked;
});
useNuiEvent("DoorRemoved", (id) => {
  doors.value = doors.value.filter((door) => door.Id !== id);
  if (selectedId.value === id) cancel();
});

useKeyboard("Escape", () => {
  if (!isOpen.value) return;
  if (showDelete.value) showDelete.value = false;
  else {
    isOpen.value = false;
    fetchNui("Close", {});
  }
});

onMounted(() =>
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    groups: { variable: "groups", default: {} },
  }),
);
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Transition name="fade">
      <div
        v-if="isOpen"
        class="absolute z-0 top-0 left-0 size-full bg-default pointer-events-none"
      >
        <div class="opacity-50">
          <Creative
            :class="[
              'absolute -top-[25rem] -left-[17.5rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[34.5rem] -left-[30rem] w-[60rem] h-[60rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Creative
            :class="[
              'absolute -top-[29.5rem] -left-[25rem] w-[50rem] h-[50rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -top-[17.5rem] -left-[15.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Creative
            :class="[
              'absolute -bottom-[14.5rem] -right-[12rem] w-[50rem] h-[50rem] opacity-5',
              theme.grayscale ? 'text-white' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[15rem] -right-[8.25rem] w-[46rem] h-[45rem] opacity-40',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
          <Creative
            :class="[
              'absolute -bottom-[12.5rem] -right-[5.75rem] w-[36rem] h-[35rem]',
              theme.grayscale ? 'text-white opacity-50' : 'text-main',
            ]"
          />
          <div
            :class="[
              'absolute -bottom-[20.5rem] -right-[17.5rem] w-[60rem] h-[60rem] opacity-20',
              theme.grayscale
                ? 'bg-shadow-circle-grayscale'
                : 'bg-shadow-circle',
            ]"
          />
        </div>
      </div>
    </Transition>

    <Transition name="zoom">
      <div
        v-if="isOpen"
        class="relative w-[87rem] h-[51rem] rounded-2xl p-10 flex items-stretch gap-10 bg-from/90 ring-1 ring-white/10"
      >
        <div class="w-80 min-w-80 flex flex-col gap-4">
          <div class="flex items-center gap-4">
            <div
              :class="[
                'size-11 min-w-11 rounded-lg flex items-center justify-center ring-1',
                theme.grayscale
                  ? 'bg-white/10 text-white ring-white/20'
                  : 'bg-main/10 text-main ring-main/20',
              ]"
            >
              <Door class="size-5" />
            </div>
            <div>
              <h1 class="text-lg font-bold leading-4">PORTAS</h1>
              <span class="text-xs text-white/40 font-bold leading-4">
                GERENCIAMENTO DE ACESSOS
              </span>
            </div>
          </div>

          <SearchInput v-model="doorSearch" />
          <div
            v-bind="containerProps"
            class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide"
          >
            <Empty
              v-if="filteredDoors.length === 0"
              text="Tente outra busca ou crie uma nova."
            />
            <div v-else v-bind="wrapperProps" class="space-y-2">
              <button
                v-for="{ data: door } in virtualDoors"
                :key="door.Id"
                :class="[
                  'w-full flex items-center gap-2 py-3 px-4 rounded-md text-left ring-1 transition',
                  selectedId === door.Id
                    ? theme.grayscale
                      ? 'bg-white text-from'
                      : 'bg-main text-mainText'
                    : 'bg-white/5 ring-white/10 hover:bg-white/10',
                ]"
                :disabled="selectedId === door.Id"
                @click="setForm(door)"
              >
                <span class="min-w-0 flex flex-col gap-0.5">
                  <p class="truncate">{{ door.Name }}</p>
                  <p class="text-xs opacity-50">
                    #{{ String(door.Id).padStart(3, "0") }} ·
                    {{ door.Leaves.length }}
                    {{ door.Leaves.length === 1 ? "porta" : "portas" }}
                  </p>
                </span>
                <span
                  :class="[
                    'ml-auto size-2 min-w-2 rounded-full text-xs font-bold uppercase tracking-wide',
                    door.Locked ? 'bg-red-500' : 'bg-green-500',
                  ]"
                />
              </button>
            </div>
          </div>
          <button
            :class="[
              'w-full rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-bold p-3',
              theme.grayscale
                ? 'bg-white text-from hover:bg-neutral-300'
                : 'bg-main text-mainText hover:bg-mainHover',
            ]"
            @click="setForm()"
          >
            <Plus class="size-4 min-w-4" />
            <span>Criar nova porta</span>
          </button>
        </div>

        <section class="flex-1 flex flex-col overflow-hidden">
          <Transition name="fade-fast" mode="out-in">
            <div
              v-if="editing"
              :key="formKey"
              class="stagger flex-1 flex flex-col gap-4 overflow-hidden"
            >
              <div class="flex items-start justify-between gap-4">
                <div class="space-y-1">
                  <span
                    :class="[
                      'text-xs uppercase tracking-widest font-bold',
                      theme.grayscale ? 'text-white/40' : 'text-main',
                    ]"
                  >
                    {{
                      form.Id
                        ? `PORTA #${String(form.Id).padStart(3, "0")}`
                        : "NOVA CONFIGURAÇÃO"
                    }}
                  </span>
                  <h2 class="text-2xl font-semibold">
                    {{ form.Id ? form.Name || "Editar porta" : "Criar porta" }}
                  </h2>
                  <p class="text-white/40 text-sm">
                    {{
                      form.Id
                        ? "Atualize as regras e os acessos desta porta."
                        : "Defina a porta, o comportamento e quem poderá acessá-la."
                    }}
                  </p>
                </div>
                <span
                  v-if="form.Id"
                  :class="[
                    'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-wide ring-1',
                    form.Locked
                      ? 'text-red-500 bg-red-500/10 ring-red-500/20'
                      : 'text-green-500 bg-green-500/10 ring-green-500/20',
                  ]"
                >
                  <i class="size-1.5 rounded-full bg-current" />
                  {{ form.Locked ? "Trancada" : "Destrancada" }}
                </span>
              </div>

              <nav class="flex-none flex gap-6 border-b border-white/5">
                <button
                  v-for="tab in tabs"
                  :key="tab.key"
                  :class="[
                    'relative flex items-center gap-2 py-3 text-sm font-bold transition-colors',
                    activeTab === tab.key
                      ? 'text-white'
                      : 'text-white/40 hover:text-white/70',
                  ]"
                  @click="activeTab = tab.key"
                >
                  {{ tab.label }}
                  <b
                    v-if="tab.count !== undefined"
                    class="min-w-5 px-1.5 py-0.5 rounded-full bg-white/5 text-xs text-white/50"
                  >
                    {{ tab.count }}
                  </b>
                  <span
                    v-if="activeTab === tab.key"
                    :class="[
                      'absolute left-0 right-0 -bottom-px h-0.5',
                      theme.grayscale ? 'bg-white' : 'bg-main',
                    ]"
                  />
                </button>
              </nav>

              <div class="flex-1 overflow-hidden overflow-y-auto scrollbar-hide">
                <div v-if="activeTab === 'general'" class="stagger space-y-6">
                  <Input
                    v-model="form.Name"
                    label="Nome da porta"
                    :max="80"
                    placeholder="Ex.: Entrada da delegacia"
                  />
                  <div class="space-y-2">
                    <div class="relative">
                      <Input
                        v-model="form.Password"
                        :label="
                          form.HasPassword && !form.RemovePassword
                            ? 'Senha atual mantida — digite para alterar'
                            : 'Defina uma senha'
                        "
                        placeholder="· · · · · · · ·"
                        :type="showPassword ? 'text' : 'password'"
                        :disabled="form.RemovePassword"
                        :max="64"
                      />
                      <button
                        type="button"
                        :class="[
                          'absolute top-3 right-4 text-xs font-bold',
                          theme.grayscale ? 'text-white' : 'text-main',
                        ]"
                        @click="showPassword = !showPassword"
                      >
                        {{ showPassword ? "Ocultar" : "Exibir" }}
                      </button>
                    </div>
                    <small
                      v-if="form.HasPassword && !form.Password"
                      class="text-white/40 text-xs"
                    >
                      Senha antiga protegida por hash. Redefina-a para permitir a
                      visualização.
                    </small>
                    <div
                      v-if="form.HasPassword"
                      class="flex items-center gap-3"
                    >
                      <template v-if="form.RemovePassword">
                        <span class="text-xs text-amber-400">
                          A senha será excluída ao salvar.
                        </span>
                        <button
                          type="button"
                          class="py-1.5 px-3 rounded-md text-xs ring-1 font-bold transition text-white/50 bg-white/5 ring-white/10 hover:bg-white/10 hover:text-white/75"
                          @click="form.RemovePassword = false"
                        >
                          Desfazer
                        </button>
                      </template>
                      <button
                        v-else
                        type="button"
                        class="py-2 px-3 rounded-md flex items-center gap-2 text-xs font-bold text-red-500 bg-red-500/10 ring-1 ring-red-500/20 hover:bg-red-500 hover:text-white transition-colors"
                        @click="removePassword"
                      >
                        <Trash class="size-3.5 min-w-3.5" />
                        <span>Excluir senha</span>
                      </button>
                    </div>
                  </div>

                  <div class="grid grid-cols-3 gap-3">
                    <Input
                      v-model="form.AutoLock"
                      :label="`Autotrancar (máx ${limits.AutoLock}s)`"
                      maska="0,0"
                      number
                    />
                    <Input
                      v-model="form.InteractionDistance"
                      :label="`Interação (máx ${limits.InteractionDistance})`"
                      maska="0,0"
                      number
                    />
                    <Input
                      v-model="form.ViewDistance"
                      :label="`Visualização (máx ${limits.ViewDistance})`"
                      maska="0,0"
                      number
                    />
                  </div>

                  <div
                    class="flex items-center gap-3 py-3 px-5 rounded-md ring-1 ring-white/5 bg-white/5 cursor-pointer"
                    @click="form.HideLabel = !form.HideLabel"
                  >
                    <div
                      :class="[
                        'size-6 min-w-6 flex items-center justify-center ring-1 rounded-md transition',
                        form.HideLabel
                          ? theme.grayscale
                            ? 'bg-white text-from'
                            : 'bg-main text-mainText'
                          : 'ring-white/10 bg-white/5',
                      ]"
                    >
                      <CheckSmall
                        :class="[
                          'size-3.5 transition-opacity',
                          { 'opacity-0': !form.HideLabel },
                        ]"
                      />
                    </div>
                    <span class="flex flex-col gap-0.5">
                      <strong class="text-sm text-white/70">
                        Esconder marcação da porta
                      </strong>
                      <small class="text-xs text-white/40">
                        Não exibe o nome nem o estado trancado/destrancado no
                        mundo.
                      </small>
                    </span>
                  </div>

                  <div
                    class="flex items-end justify-between gap-4 border-b border-white/10 pb-2"
                  >
                    <p class="text-lg font-semibold text-white/50">Portas</p>
                    <button
                      type="button"
                      :class="[
                        'py-2 px-4 rounded-md text-sm font-bold ring-1 transition-colors disabled:pointer-events-none disabled:opacity-0',
                        theme.grayscale
                          ? 'text-white bg-white/10 ring-white/20 hover:bg-white hover:text-from'
                          : 'text-main bg-main/10 ring-main/20 hover:bg-main hover:text-mainText',
                      ]"
                      :disabled="form.Leaves.length >= maxLeaves"
                      @click="selectDoor"
                    >
                      {{
                        form.Leaves.length
                          ? "Adicionar porta"
                          : "Selecionar porta"
                      }}
                    </button>
                  </div>

                  <div
                    v-if="form.Leaves.length"
                    class="grid grid-cols-2 gap-2"
                  >
                    <div
                      v-for="(leaf, index) in form.Leaves"
                      :key="`${leaf.Model}-${index}`"
                      class="flex items-center gap-2 py-3 px-5 rounded-md ring-1 ring-white/5 bg-white/5"
                    >
                      <span
                        :class="[
                          'size-6 min-w-6 rounded flex items-center justify-center text-xs font-extrabold',
                          theme.grayscale
                            ? 'text-white bg-white/10'
                            : 'text-main bg-main/10',
                        ]"
                      >
                        {{ index + 1 }}
                      </span>
                      <div class="min-w-0">
                        <p class="text-sm font-semibold">
                          Modelo {{ leaf.Model }}
                        </p>
                        <p class="text-xs text-white/40 truncate">
                          {{ Number(leaf.Coords.x).toFixed(2) }},
                          {{ Number(leaf.Coords.y).toFixed(2) }},
                          {{ Number(leaf.Coords.z).toFixed(2) }}
                        </p>
                      </div>
                      <button
                        v-tooltip="'Remover'"
                        type="button"
                        class="ml-auto text-white/40 transition-colors hover:text-red-500"
                        @click="form.Leaves.splice(index, 1)"
                      >
                        <Trash class="size-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div
                  v-else-if="activeTab === 'passports'"
                  class="stagger flex flex-col gap-5 size-full"
                >
                  <div class="w-full flex items-center gap-2">
                    <div class="flex-1">
                      <SearchInput
                        v-model="passportSearch"
                        placeholder="Buscar por nome ou passaporte..."
                      />
                    </div>
                    <button
                      v-tooltip="'Adicionar usuário'"
                      type="button"
                      :class="[
                        'size-10 min-w-10 rounded-md flex items-center justify-center transition-colors',
                        theme.grayscale
                          ? 'bg-white text-from hover:bg-neutral-300'
                          : 'bg-main text-mainText hover:bg-mainHover',
                      ]"
                      @click="openAddUser"
                    >
                      <Plus class="size-4 min-w-4" />
                    </button>
                  </div>
                  <div
                    v-if="filteredPassports.length"
                    class="flex-1 grid grid-cols-2 auto-rows-min gap-2"
                  >
                    <div
                      v-for="user in filteredPassports"
                      :key="user.Passport"
                      class="flex items-center gap-2 py-3 px-5 rounded-md ring-1 ring-white/5 bg-white/5"
                    >
                      <span
                        :class="[
                          'size-6 min-w-6 rounded flex items-center justify-center text-xs font-extrabold',
                          theme.grayscale
                            ? 'text-white bg-white/10'
                            : 'text-main bg-main/10',
                        ]"
                      >
                        #
                      </span>
                      <div class="min-w-0">
                        <p class="text-sm font-semibold truncate">
                          {{ user.Name }}
                        </p>
                        <p class="text-xs text-white/40 truncate">
                          {{ user.Passport }}
                        </p>
                      </div>
                      <button
                        v-tooltip="'Remover'"
                        type="button"
                        class="ml-auto text-white/40 transition-colors hover:text-red-500"
                        @click="
                          form.Passports = form.Passports.filter(
                            (item) => item.Passport !== user.Passport,
                          )
                        "
                      >
                        <Trash class="size-4" />
                      </button>
                    </div>
                  </div>
                  <Empty
                    v-else
                    class="flex-1"
                    :text="
                      form.Passports.length
                        ? 'Nenhum usuário encontrado na busca.'
                        : 'O acesso ainda pode ser concedido por grupo ou senha.'
                    "
                  />
                </div>

                <div v-else class="stagger space-y-5">
                  <SearchInput
                    v-model="groupSearch"
                    placeholder="Buscar grupo..."
                  />
                  <div class="grid grid-cols-3 gap-2">
                    <div
                      v-for="group in filteredGroups"
                      :key="group"
                      :class="[
                        'flex items-center gap-2.5 py-3 px-5 rounded-md ring-1 cursor-pointer transition-colors',
                        form.Groups.includes(group)
                          ? theme.grayscale
                            ? 'ring-white/25 bg-white/10'
                            : 'ring-main/25 bg-main/5'
                          : 'ring-white/5 bg-white/5 hover:bg-white/10',
                      ]"
                      @click="toggleGroup(group)"
                    >
                      <span
                        :class="[
                          'size-7 min-w-7 rounded flex items-center justify-center text-xs font-extrabold',
                          form.Groups.includes(group)
                            ? theme.grayscale
                              ? 'text-white bg-white/10'
                              : 'text-main bg-main/10'
                            : 'text-white/50 bg-white/5',
                        ]"
                      >
                        {{
                          groupName(group)
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join("")
                            .toUpperCase()
                        }}
                      </span>
                      <span class="min-w-0 flex flex-col gap-0.5">
                        <strong class="text-sm truncate block">
                          {{ groupName(group) }}
                        </strong>
                        <small class="text-xs text-white/40 truncate block">
                          {{ group }}
                        </small>
                      </span>
                      <div
                        :class="[
                          'ml-auto size-5 min-w-5 flex items-center justify-center ring-1 rounded-md transition',
                          form.Groups.includes(group)
                            ? theme.grayscale
                              ? 'bg-white text-from'
                              : 'bg-main text-mainText'
                            : 'ring-white/10 bg-white/5',
                        ]"
                      >
                        <CheckSmall
                          :class="[
                            'size-3.5 transition-opacity',
                            { 'opacity-0': !form.Groups.includes(group) },
                          ]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <button
                    v-if="form.Id"
                    type="button"
                    class="py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold text-red-500 bg-red-500/10 ring-1 ring-red-500/20 hover:bg-red-500 hover:text-white transition-colors"
                    @click="showDelete = true"
                  >
                    <Trash class="size-4 min-w-4" />
                    <span>Excluir porta</span>
                  </button>
                  <button
                    v-if="form.Id"
                    type="button"
                    :class="[
                      'py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors',
                      theme.grayscale
                        ? 'text-white bg-white/10 ring-white/20 hover:bg-white hover:text-from'
                        : 'text-main bg-main/10 ring-main/20 hover:bg-main hover:text-mainText',
                    ]"
                    @click="goToDoor"
                  >
                    <Location class="size-4 min-w-4" />
                    <span>Ir até o local</span>
                  </button>
                </div>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold ring-1 transition-colors text-white/50 bg-white/5 ring-white/10 hover:bg-white/10 hover:text-white/75"
                    @click="cancel"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    :class="[
                      'py-3 px-4 rounded-md flex items-center gap-2 text-sm font-bold transition disabled:opacity-50',
                      theme.grayscale
                        ? 'bg-white text-from hover:bg-neutral-300'
                        : 'bg-main text-mainText hover:bg-mainHover',
                    ]"
                    :disabled="saving"
                    @click="save"
                  >
                    {{ saving ? "Salvando" : "Salvar porta" }}
                  </button>
                </div>
              </div>
            </div>

            <div v-else class="flex-1">
              <Empty
                class="stagger"
                text="Selecione uma porta na lista para editar ou crie uma nova configuração."
              >
                <button
                  :class="[
                    'rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-bold py-2 px-4',
                    theme.grayscale
                      ? 'bg-white text-from hover:bg-neutral-300'
                      : 'bg-main text-mainText hover:bg-mainHover',
                  ]"
                  @click="setForm()"
                >
                  <Plus class="size-4 min-w-4" />
                  <span>Criar nova porta</span>
                </button>
              </Empty>
            </div>
          </Transition>
        </section>
      </div>
    </Transition>

    <Dialog
      :show="showDelete"
      title="Excluir porta"
      :icon="Trash"
      confirm-text="Excluir porta"
      @close="showDelete = false"
      @confirm="removeDoor"
    >
      <p class="text-sm text-white/60 text-center">
        Excluir “{{ form.Name }}”? A porta deixará de ser controlada
        imediatamente. Essa ação não pode ser desfeita.
      </p>
    </Dialog>

    <Dialog
      :show="showAddUser"
      title="Adicionar usuário"
      :icon="Plus"
      confirm-text="Adicionar"
      :loading="addingUser"
      @close="showAddUser = false"
      @confirm="addUser"
    >
      <div class="space-y-3">
        <p class="text-sm text-white/60 text-center">
          Digite o passaporte do usuário que terá acesso individual a esta
          porta.
        </p>
        <Input
          v-model="passport"
          label="Passaporte (ID)"
          number
          @keydown.enter.prevent="addUser"
        />
      </div>
    </Dialog>
    <Toasts />
  </div>
</template>
