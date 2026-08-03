<script setup>
import { ref } from "vue";
import { theme } from "@stores/theme";
import { notify } from "@stores/notifications";

// Utils
import { formatNumber } from "@utils/formatNumber";
import formatDate from "@utils/formatDate";
import formatTime from "@utils/formatTime";

// Componentes
import PageTitle from "@components/PageTitle.vue";
import Container from "@components/Container.vue";
import Input from "@components/Input.vue";
import Textarea from "@components/Textarea.vue";
import Editor from "@components/Editor.vue";
import Slider from "@components/Slider.vue";
import Button from "@components/Button.vue";
import ButtonNew from "@components/ButtonNew.vue";
import ActionButton from "@components/ActionButton.vue";
import Loading from "@components/Loading.vue";
import Empty from "@components/Empty.vue";
import Dialog from "@components/Dialog.vue";
import Dropdown from "@components/Dropdown.vue";
import Select from "@components/Select.vue";
import MenuLink from "@components/MenuLink.vue";
import Switch from "@components/Switch.vue";
import Checkbox from "@components/Checkbox.vue";
import Radio from "@components/Radio.vue";
import Card from "@components/Card.vue";
import Tabs from "@components/Tabs.vue";
import Badge from "@components/Badge.vue";
import ProgressBar from "@components/ProgressBar.vue";
import Skeleton from "@components/Skeleton.vue";
import Pagination from "@components/Pagination.vue";
import Avatar from "@components/Avatar.vue";

// Diretiva de máscara (lib maska)
import { maska as vMaska } from "@directives/maska";

// Composables
import { useClipboard } from "@composables/useClipboard";
import { useDebounce } from "@composables/useDebounce";

// Ícones
import ArrowDown from "@icons/ArrowDown.vue";
import ArrowLeft from "@icons/ArrowLeft.vue";
import ArrowRight from "@icons/ArrowRight.vue";
import ArrowUp from "@icons/ArrowUp.vue";
import Bank from "@icons/Bank.vue";
import Calendar from "@icons/Calendar.vue";
import Check from "@icons/Check.vue";
import ChevronDown from "@icons/ChevronDown.vue";
import ChevronLeft from "@icons/ChevronLeft.vue";
import ChevronRight from "@icons/ChevronRight.vue";
import Clock from "@icons/Clock.vue";
import Close from "@icons/Close.vue";
import Copy from "@icons/Copy.vue";
import Edit from "@icons/Edit.vue";
import Eye from "@icons/Eye.vue";
import Home from "@icons/Home.vue";
import Info from "@icons/Info.vue";
import Lock from "@icons/Lock.vue";
import Logout from "@icons/Logout.vue";
import Money from "@icons/Money.vue";
import NoSignal from "@icons/NoSignal.vue";
import Plus from "@icons/Plus.vue";
import Search from "@icons/Search.vue";
import Shield from "@icons/Shield.vue";
import Spinner from "@icons/Spinner.vue";
import Star from "@icons/Star.vue";
import Tag from "@icons/Tag.vue";
import Transfer from "@icons/Transfer.vue";
import Trash from "@icons/Trash.vue";
import Trophy from "@icons/Trophy.vue";
import User from "@icons/User.vue";
import UserAdd from "@icons/UserAdd.vue";
import Users from "@icons/Users.vue";
import Warning from "@icons/Warning.vue";

// Estados reativos dos controles
const textVal = ref("Texto digitado");
const cpfVal = ref("");
const phoneVal = ref("");
const textareaVal = ref("Comentário de exemplo no Textarea...");
const editorVal = ref(
  "<p>Texto <strong>rico</strong> e <em>editável</em> com <u>Tiptap</u>.</p>",
);
const singleVal = ref("opt2");
const multiVal = ref(["opt1", "opt3"]);
const sliderVal = ref(40);
const showDialog = ref(false);
const dialogLoading = ref(false);

// Novos controles
const switchVal = ref(true);
const checkVal = ref(true);
const radioVal = ref("medio");
const activeTab = ref("visao");
const progressVal = ref(65);
const currentPage = ref(1);
const searchVal = ref("");
const debounceLog = ref("(digite acima)");

const { copy, copied } = useClipboard();
const onDebouncedType = useDebounce((value) => {
  debounceLog.value = value ? `buscando: "${value}"` : "(vazio)";
}, 400);

const radioOptions = [
  { Value: "facil", Label: "Fácil" },
  { Value: "medio", Label: "Médio" },
  { Value: "dificil", Label: "Difícil" },
];

const tabsList = [
  { Value: "visao", Label: "Visão Geral", icon: Home },
  { Value: "membros", Label: "Membros", icon: Users },
  { Value: "config", Label: "Configurações", icon: Lock },
];

// Opções para o select
const selectOptions = [
  { Value: "opt1", Label: "Opção A (Fácil)" },
  { Value: "opt2", Label: "Opção B (Média)" },
  { Value: "opt3", Label: "Opção C (Difícil)" },
  { Value: "opt4", Label: "Opção D (Extrema)" },
];

// Exemplos dos utilitários de formatação
const utilExamples = [
  {
    name: "formatNumber",
    icon: Money,
    input: "1234567",
    output: formatNumber(1234567),
  },
  {
    name: "formatDate",
    icon: Calendar,
    input: "1735732800",
    output: formatDate(1735732800),
  },
  {
    name: "formatTime",
    icon: Clock,
    input: "3725",
    output: formatTime(3725),
  },
];

// Galeria completa de ícones
const allIcons = [
  { name: "ArrowDown", comp: ArrowDown },
  { name: "ArrowLeft", comp: ArrowLeft },
  { name: "ArrowRight", comp: ArrowRight },
  { name: "ArrowUp", comp: ArrowUp },
  { name: "Bank", comp: Bank },
  { name: "Calendar", comp: Calendar },
  { name: "Check", comp: Check },
  { name: "ChevronDown", comp: ChevronDown },
  { name: "ChevronLeft", comp: ChevronLeft },
  { name: "ChevronRight", comp: ChevronRight },
  { name: "Clock", comp: Clock },
  { name: "Close", comp: Close },
  { name: "Copy", comp: Copy },
  { name: "Edit", comp: Edit },
  { name: "Eye", comp: Eye },
  { name: "Home", comp: Home },
  { name: "Info", comp: Info },
  { name: "Lock", comp: Lock },
  { name: "Logout", comp: Logout },
  { name: "Money", comp: Money },
  { name: "NoSignal", comp: NoSignal },
  { name: "Plus", comp: Plus },
  { name: "Search", comp: Search },
  { name: "Shield", comp: Shield },
  { name: "Spinner", comp: Spinner },
  { name: "Star", comp: Star },
  { name: "Tag", comp: Tag },
  { name: "Transfer", comp: Transfer },
  { name: "Trash", comp: Trash },
  { name: "Trophy", comp: Trophy },
  { name: "User", comp: User },
  { name: "UserAdd", comp: UserAdd },
  { name: "Users", comp: Users },
  { name: "Warning", comp: Warning },
];

const copyExample = async () => {
  const ok = await copy("Texto copiado pelo useClipboard!");
  if (ok)
    triggerToast("verde", "Copiado", "Conteúdo na área de transferência.");
};

// Feedback
const triggerToast = (type, title, text) => {
  notify({ type, title, text });
};

const handleConfirmDialog = () => {
  dialogLoading.value = true;
  setTimeout(() => {
    dialogLoading.value = false;
    showDialog.value = false;
    notify({
      type: "verde",
      title: "Confirmado",
      text: "Ação realizada com sucesso no Dialog!",
    });
  }, 1500);
};

const closeDialog = () => {
  if (!dialogLoading.value) showDialog.value = false;
};

const toggleGrayscale = () => {
  theme.value.grayscale = !theme.value.grayscale;
  notify({
    type: "amarelo",
    title: "Tema alterado",
    text: `Grayscale agora está ${theme.value.grayscale ? "ATIVADO" : "DESATIVADO"}.`,
  });
};
</script>

<template>
  <div class="h-full flex flex-col gap-6 overflow-hidden">
    <!-- Cabeçalho -->
    <PageTitle
      :icon="Star"
      title="Galeria de Componentes NUI"
      description="Showcase interativo de tudo que o template já traz pronto para criar interfaces."
    >
      <template #append>
        <ButtonNew
          :text="theme.grayscale ? 'Desativar Grayscale' : 'Ativar Grayscale'"
          :icon="theme.grayscale ? Star : Warning"
          @click="toggleGrayscale"
        />
      </template>
    </PageTitle>

    <!-- Conteúdo scrollável -->
    <div class="flex-1 overflow-y-auto scrollbar-hide space-y-6 pr-1 pb-4">
      <!-- Linha 1: Formulários | Ações -->
      <div class="grid grid-cols-2 gap-6">
        <!-- Formulários e Controles -->
        <Container class="p-6 space-y-4">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Formulários e Controles
          </h2>

          <Input
            label="Campo de Texto"
            placeholder="Digite algo aqui..."
            v-model="textVal"
          />

          <Input
            v-maska="'###.###.###-##'"
            label="CPF (Input + diretiva v-maska)"
            placeholder="000.000.000-00"
            v-model="cpfVal"
          />

          <Input
            v-maska="'(##) #####-####'"
            label="Telefone (máscara)"
            placeholder="(00) 00000-0000"
            v-model="phoneVal"
          />

          <Textarea
            label="Textarea"
            placeholder="Escreva um comentário..."
            v-model="textareaVal"
            :rows="3"
          />

          <Select
            label="Seleção Única"
            :options="selectOptions"
            placeholder="Selecione um nível..."
            v-model="singleVal"
            hideSearch
          />

          <Select
            label="Seleção Múltipla"
            :options="selectOptions"
            placeholder="Selecione múltiplos..."
            v-model="multiVal"
            multiple
            hideSearch
          />

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-sm text-white/60">Slider</span>
              <span
                :class="[
                  'text-sm font-bold tabular-nums',
                  theme.grayscale ? 'text-white' : 'text-main',
                ]"
                >{{ sliderVal }}%</span
              >
            </div>
            <Slider v-model="sliderVal" :min="0" :max="100" />
          </div>

          <Dropdown>
            <template #trigger="{ isOpen }">
              <Container
                class="px-5 py-3.5 flex items-center justify-between cursor-pointer"
              >
                <span class="text-sm">Dropdown Customizado</span>
                <ChevronDown
                  :class="[
                    'w-4 h-4 transition-transform text-white/50',
                    isOpen ? 'rotate-180' : '',
                  ]"
                />
              </Container>
            </template>
            <template #content="{ close }">
              <div
                class="bg-from ring-1 ring-white/10 p-2 rounded-lg shadow-2xl flex flex-col w-full relative z-[9999]"
              >
                <button
                  @click="close"
                  class="text-left py-2 px-3 rounded-md hover:bg-white/5 transition-colors text-sm"
                >
                  Ação A
                </button>
                <button
                  @click="close"
                  class="text-left py-2 px-3 rounded-md hover:bg-white/5 transition-colors text-sm"
                >
                  Ação B
                </button>
                <button
                  @click="close"
                  class="text-left py-2 px-3 rounded-md hover:bg-red-500/10 transition-colors text-sm text-red-400"
                >
                  Ação Destrutiva
                </button>
              </div>
            </template>
          </Dropdown>
        </Container>

        <!-- Botões, Ações e Feedback -->
        <Container class="p-6 space-y-5">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Botões, Ações e Feedback
          </h2>

          <div class="flex flex-col gap-3">
            <div class="flex gap-3">
              <Button
                class="flex-1"
                @click="
                  triggerToast('verde', 'Sucesso!', 'Você clicou no botão!')
                "
                >Botão Normal</Button
              >
              <Button class="flex-1" disabled>Desabilitado</Button>
            </div>

            <div class="flex gap-3">
              <ButtonNew
                text="Adicionar"
                :icon="Plus"
                class="flex-1"
                @click="triggerToast('amarelo', 'Aviso', 'Usando ButtonNew')"
              />
              <ButtonNew
                text="Sair"
                :icon="Logout"
                class="flex-1 bg-red-500/20 text-red-500 hover:bg-red-500 hover:text-white"
                @click="triggerToast('vermelho', 'Erro', 'Saindo...')"
              />
            </div>
          </div>

          <div>
            <p class="text-xs text-white/40 mb-2 font-bold uppercase">
              ActionButtons
            </p>
            <div class="flex gap-2.5">
              <ActionButton type="primary" tooltip="Visualizar detalhes" />
              <ActionButton type="secondary" tooltip="Informações" />
              <ActionButton type="show" tooltip="Mostrar na tela" />
              <ActionButton type="edit" tooltip="Editar registro" />
              <ActionButton type="destroy" tooltip="Excluir" />
            </div>
          </div>

          <div>
            <p class="text-xs text-white/40 mb-2 font-bold uppercase">
              MenuLink
            </p>
            <div
              class="flex gap-2 bg-white/[0.015] p-2 rounded-lg border border-white/5 w-fit"
            >
              <MenuLink
                as="button"
                title="Início"
                :icon="Home"
                :onClick="() => triggerToast('amarelo', 'Menu', 'Início')"
              />
              <MenuLink
                as="button"
                title="Financeiro"
                :icon="Money"
                :onClick="() => triggerToast('verde', 'Menu', 'Dinheiro')"
              />
              <MenuLink
                as="button"
                title="Usuários"
                :icon="Users"
                :onClick="() => triggerToast('amarelo', 'Menu', 'Usuários')"
              />
              <MenuLink
                as="button"
                title="Cargos"
                :icon="Tag"
                :onClick="() => triggerToast('amarelo', 'Menu', 'Tags')"
              />
            </div>
          </div>

          <div>
            <p class="text-xs text-white/40 mb-2 font-bold uppercase">
              Notificações (Toasts)
            </p>
            <div class="flex gap-2.5">
              <button
                class="flex-1 py-2 rounded-md text-sm font-medium bg-green-500/15 text-green-400 hover:bg-green-500/25 transition-colors"
                @click="triggerToast('verde', 'Sucesso', 'Operação concluída.')"
              >
                Sucesso
              </button>
              <button
                class="flex-1 py-2 rounded-md text-sm font-medium bg-amber-500/15 text-amber-400 hover:bg-amber-500/25 transition-colors"
                @click="triggerToast('amarelo', 'Aviso', 'Atenção a isto.')"
              >
                Aviso
              </button>
              <button
                class="flex-1 py-2 rounded-md text-sm font-medium bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors"
                @click="triggerToast('vermelho', 'Erro', 'Algo deu errado.')"
              >
                Erro
              </button>
            </div>
          </div>

          <div class="pt-1">
            <Button class="w-full" @click="showDialog = true">
              <span class="font-bold">Abrir Modal (Dialog)</span>
            </Button>
          </div>
        </Container>
      </div>

      <!-- Editor de texto rico (Tiptap) -->
      <Container class="p-6 space-y-4">
        <h2
          class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
        >
          Editor de Texto Rico (Tiptap)
        </h2>
        <Editor
          v-model="editorVal"
          label="Conteúdo"
          placeholder="Escreva algo e use a barra de formatação..."
          :max="500"
        />
        <p class="text-xs text-white/40 font-mono break-all">
          v-model (HTML): {{ editorVal }}
        </p>
      </Container>

      <!-- Controles booleanos | Tabs -->
      <div class="grid grid-cols-2 gap-6">
        <Container class="p-6 space-y-5">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Controles Booleanos
          </h2>

          <div class="flex items-center justify-between">
            <span class="text-sm text-white/80">Switch / Toggle</span>
            <Switch v-model="switchVal" />
          </div>

          <Checkbox v-model="checkVal" label="Aceito os termos (Checkbox)" />

          <div class="space-y-2">
            <p class="text-xs text-white/40 font-bold uppercase">Radio</p>
            <Radio v-model="radioVal" :options="radioOptions" />
          </div>
        </Container>

        <Container class="p-6 space-y-4">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Tabs
          </h2>
          <Tabs v-model="activeTab" :tabs="tabsList" />
          <div
            class="text-sm text-white/60 bg-white/[0.015] rounded-lg p-4 border border-white/5 min-h-[5rem]"
          >
            <p v-if="activeTab === 'visao'">
              Conteúdo da <b class="text-white/80">Visão Geral</b>.
            </p>
            <p v-else-if="activeTab === 'membros'">
              Lista de <b class="text-white/80">Membros</b> do grupo.
            </p>
            <p v-else>
              <b class="text-white/80">Configurações</b> do resource.
            </p>
          </div>
        </Container>
      </div>

      <!-- Cards + Badges + Avatar -->
      <div class="grid grid-cols-3 gap-6">
        <Card title="Conquistas" :icon="Trophy">
          <template #header>
            <Badge type="success" text="Ativo" />
          </template>
          <p class="text-sm text-white/60">
            Componente <b class="text-white/80">Card</b> com header, ícone e
            slot livre de conteúdo.
          </p>
        </Card>

        <Card title="Segurança" :icon="Shield">
          <template #header>
            <Badge type="warning" text="Pendente" />
          </template>
          <div class="flex flex-wrap gap-1.5">
            <Badge type="success" text="success" />
            <Badge type="warning" text="warning" />
            <Badge type="danger" text="danger" />
            <Badge type="info" text="info" />
            <Badge text="default" />
          </div>
        </Card>

        <Card title="Jogador" :icon="User">
          <div class="flex items-center gap-3">
            <Avatar src="./images/user.svg" alt="Jogador" />
            <div>
              <p class="text-sm font-semibold">João Silva</p>
              <p class="text-xs text-white/40"
                >Avatar + fallback (imageError)</p
              >
            </div>
          </div>
        </Card>
      </div>

      <!-- Progresso/Skeleton | Paginação + Composables -->
      <div class="grid grid-cols-2 gap-6">
        <Container class="p-6 space-y-5">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Progresso e Skeleton
          </h2>

          <div class="space-y-2">
            <div class="flex justify-between text-sm">
              <span class="text-white/60">ProgressBar</span>
              <span class="text-white/80 tabular-nums">{{ progressVal }}%</span>
            </div>
            <ProgressBar :value="progressVal" :max="100" />
            <Slider v-model="progressVal" :min="0" :max="100" />
          </div>

          <div class="space-y-2 pt-1">
            <p class="text-xs text-white/40 font-bold uppercase">Skeleton</p>
            <div class="flex items-center gap-3">
              <Skeleton class="size-10 rounded-full" />
              <div class="flex-1 space-y-2">
                <Skeleton class="h-3 w-2/3" />
                <Skeleton class="h-3 w-1/2" />
              </div>
            </div>
          </div>
        </Container>

        <Container class="p-6 space-y-5">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-2"
          >
            Paginação e Composables
          </h2>

          <div class="space-y-2">
            <p class="text-xs text-white/40 font-bold uppercase">
              Pagination (página {{ currentPage }})
            </p>
            <Pagination v-model="currentPage" :total="5" />
          </div>

          <div class="space-y-2">
            <p class="text-xs text-white/40 font-bold uppercase">
              useClipboard
            </p>
            <button
              type="button"
              @click="copyExample"
              class="flex items-center gap-2 py-2 px-3 rounded-md text-sm bg-white/[0.025] ring-1 ring-white/5 hover:bg-white/5 transition-colors"
            >
              <Copy class="size-4" />
              {{ copied ? "Copiado!" : "Copiar texto" }}
            </button>
          </div>

          <div class="space-y-2">
            <p class="text-xs text-white/40 font-bold uppercase">
              useDebounce (400ms)
            </p>
            <Input
              label="Digite para buscar"
              placeholder="..."
              v-model="searchVal"
              @update:modelValue="onDebouncedType"
            />
            <p class="text-xs text-white/50 font-mono">{{ debounceLog }}</p>
          </div>
        </Container>
      </div>

      <!-- Linha 2: Loading | Empty -->
      <div class="grid grid-cols-2 gap-6">
        <Container class="p-6 flex flex-col justify-center min-h-[12rem]">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-4 text-center"
          >
            Loading
          </h2>
          <div class="flex-1 flex items-center justify-center">
            <Loading text="Carregando dados..." />
          </div>
        </Container>

        <Container class="p-6 flex flex-col justify-center min-h-[12rem]">
          <h2
            class="text-sm font-bold text-white/40 tracking-wider uppercase mb-4 text-center"
          >
            Empty / Sem Sinal
          </h2>
          <div class="flex-1 flex items-center justify-center">
            <Empty text="Nenhum dado encontrado." />
          </div>
        </Container>
      </div>

      <!-- Linha 3: Utilitários -->
      <Container class="p-6">
        <h2
          class="text-sm font-bold text-white/40 tracking-wider uppercase mb-4"
        >
          Utilitários de Formatação
        </h2>
        <div class="grid grid-cols-3 gap-4">
          <div
            v-for="util in utilExamples"
            :key="util.name"
            class="p-4 rounded-lg bg-white/[0.01] border border-white/5 space-y-3"
          >
            <div class="flex items-center gap-2">
              <component
                :is="util.icon"
                :class="[
                  'w-4 h-4',
                  theme.grayscale ? 'text-white/60' : 'text-main',
                ]"
              />
              <span class="text-sm font-mono text-white/80">{{
                util.name
              }}</span>
            </div>
            <div class="text-xs space-y-1">
              <p class="text-white/40 font-mono">in: {{ util.input }}</p>
              <p class="text-white/80 font-mono">out: {{ util.output }}</p>
            </div>
          </div>
        </div>
      </Container>

      <!-- Linha 4: Galeria de ícones -->
      <Container class="p-6">
        <h2
          class="text-sm font-bold text-white/40 tracking-wider uppercase mb-4"
        >
          Galeria de Ícones (Total: {{ allIcons.length }})
        </h2>
        <div class="grid grid-cols-5 md:grid-cols-10 gap-4">
          <div
            v-for="icon in allIcons"
            :key="icon.name"
            class="flex flex-col items-center justify-center p-3 rounded-lg bg-white/[0.01] hover:bg-white/[0.04] transition-colors border border-white/5 text-center group"
          >
            <component
              :is="icon.comp"
              :class="[
                'w-6 h-6 mb-2 transition-transform group-hover:scale-110',
                theme.grayscale ? 'text-white' : 'text-main',
              ]"
            />
            <span
              class="text-[0.65rem] text-white/40 truncate w-full"
              :title="icon.name"
              >{{ icon.name }}</span
            >
          </div>
        </div>
      </Container>
    </div>

    <!-- Modal Dialog -->
    <Dialog
      :show="showDialog"
      title="Exemplo de Operação"
      :icon="Warning"
      confirmText="Processar"
      :loading="dialogLoading"
      @close="closeDialog"
      @confirm="handleConfirmDialog"
    >
      <div class="space-y-4 text-sm text-white/70">
        <p>
          Dialog/Modal encapsulado: previne fechamento por clique externo
          acidental e suporta estado de carregamento no confirmar.
        </p>
        <p
          class="bg-white/5 p-3 rounded-lg border border-white/5 text-xs text-white/50"
        >
          Select e Dropdown abertos aqui dentro não disparam o fechamento do
          modal (lista de exclusão compartilhada via provide/inject).
        </p>
      </div>
    </Dialog>
  </div>
</template>
