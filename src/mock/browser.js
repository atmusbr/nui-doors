/**
 * Mock do ambiente NUI/FiveM usado exclusivamente no navegador durante o dev.
 * Simula callbacks fetchNui, mensagens SendNUIMessage e a cena atrás da NUI.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {

  const notifyResult = (success, message, result = success) => {
    if (message) {
      window.postMessage({
        Action: "Notify",
        Payload: { Title: success ? "Sucesso" : "Atenção", Message: message, Type: success ? "verde" : "amarelo" },
      }, "*");
    }

    return result;
  };

  const RESOURCE = "doors";
  const THEME_URL = "https://cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.atmus.dev.br/favicon.png";

  const groups = {
    Admin: { Name: "Administração" },
    Police: { Name: "Polícia" },
    Paramedic: { Name: "Paramédicos" },
    Mechanic: { Name: "Mecânicos" },
    Burgershot: { Name: "Burger Shot" },
    Ballas: { Name: "Ballas" },
    Vagos: { Name: "Vagos" },
    Families: { Name: "Families" },
    Bloods: { Name: "Bloods" },
  };

  let nextId = 8;
  let doors = [
    {
      Id: 1,
      Name: "Entrada da delegacia",
      HasPassword: false,
      Password: "",
      AutoLock: 5,
      InteractionDistance: 2,
      ViewDistance: 5,
      HideLabel: false,
      Locked: true,
      Leaves: [
        {
          Model: 749848321,
          Coords: { x: 441.84, y: -982.05, z: 30.69 },
        },
        {
          Model: -1716946115,
          Coords: { x: 442.66, y: -981.98, z: 30.69 },
        },
      ],
      Passports: [
        { Passport: 1, Name: "João Silva" },
        { Passport: 12, Name: "Marina Costa" },
      ],
      Groups: ["Police", "Admin"],
    },
    {
      Id: 2,
      Name: "Garagem policial",
      HasPassword: false,
      Password: "",
      AutoLock: 10,
      InteractionDistance: 3,
      ViewDistance: 7,
      HideLabel: false,
      Locked: false,
      Leaves: [
        {
          Model: -1603817716,
          Coords: { x: 431.41, y: -1001.17, z: 26.71 },
        },
      ],
      Passports: [],
      Groups: ["Police"],
    },
    {
      Id: 3,
      Name: "Centro cirúrgico",
      HasPassword: true,
      Password: "",
      AutoLock: 3,
      InteractionDistance: 2,
      ViewDistance: 5,
      HideLabel: true,
      Locked: true,
      Leaves: [
        {
          Model: 854291622,
          Coords: { x: 312.06, y: -571.14, z: 43.28 },
        },
      ],
      Passports: [{ Passport: 24, Name: "Arthur Ribeiro" }],
      Groups: ["Paramedic"],
    },
    {
      Id: 4,
      Name: "Oficina principal",
      HasPassword: false,
      Password: "",
      AutoLock: 0,
      InteractionDistance: 2.5,
      ViewDistance: 6,
      HideLabel: false,
      Locked: false,
      Leaves: [
        {
          Model: -822900180,
          Coords: { x: -347.52, y: -133.41, z: 39.01 },
        },
      ],
      Passports: [],
      Groups: ["Mechanic"],
    },
    {
      Id: 5,
      Name: "Cofre administrativo",
      HasPassword: true,
      Password: "",
      AutoLock: 15,
      InteractionDistance: 1.5,
      ViewDistance: 4,
      HideLabel: true,
      Locked: true,
      Leaves: [
        {
          Model: -1716946115,
          Coords: { x: -105.42, y: 6472.16, z: 31.63 },
        },
      ],
      Passports: [{ Passport: 1, Name: "João Silva" }],
      Groups: ["Admin"],
    },
    {
      Id: 6,
      Name: "Entrada Burger Shot",
      HasPassword: false,
      Password: "",
      AutoLock: 8,
      InteractionDistance: 2,
      ViewDistance: 5,
      HideLabel: false,
      Locked: true,
      Leaves: [
        {
          Model: 1934064671,
          Coords: { x: -1196.54, y: -892.19, z: 14.0 },
        },
      ],
      Passports: [],
      Groups: ["Burgershot"],
    },
    {
      Id: 7,
      Name: "Depósito restrito",
      HasPassword: true,
      Password: "",
      AutoLock: 20,
      InteractionDistance: 2,
      ViewDistance: 5,
      HideLabel: false,
      Locked: true,
      Leaves: [
        {
          Model: -2023754432,
          Coords: { x: 1004.64, y: -2164.79, z: 30.55 },
        },
      ],
      Passports: [],
      Groups: ["Admin", "Police"],
    },
  ];

  const limits = {
    AutoLock: 86400,
    InteractionDistance: 10,
    ViewDistance: 10,
  };
  const defaults = {
    AutoLock: 0,
    InteractionDistance: 2,
    ViewDistance: 5,
  };
  const maxLeaves = 2;

  const clone = (value) => JSON.parse(JSON.stringify(value));
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");
  const openPayload = (Form) => ({
    Doors: clone(doors),
    Limits: limits,
    Defaults: defaults,
    MaxLeaves: maxLeaves,
    ...(Form ? { Form: clone(Form) } : {}),
  });

  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const response = await realFetch(THEME_URL);
      themeCache = await response.json();
    } catch (error) {
      console.warn("[mock] Falha ao buscar o tema; usando defaults.", error);
      themeCache = {};
    }
    return { ...themeCache, groups };
  };

  const callbacks = {
    Theme: getTheme,
    Close: (body) => {
      console.log("[mock] Close", body);
      return true;
    },
    SelectDoor: (body) => {
      const form = clone(body);
      if (form.Leaves.length < maxLeaves) {
        const offset = form.Leaves.length;
        form.Leaves.push({
          Model: offset ? -1716946115 : 749848321,
          Coords: {
            x: 441.84 + offset * 0.82,
            y: -982.05,
            z: 30.69,
          },
        });
      }
      setTimeout(() => send("Open", openPayload(form)), 25);
      return true;
    },
    SaveDoor: (body) => {
      const saved = {
        ...clone(body),
        Id: body.Id || nextId++,
        HasPassword:
          body.RemovePassword === true ? false : Boolean(body.HasPassword || body.Password),
        Password: "",
        RemovePassword: false,
        AutoLock: Number(body.AutoLock) || 0,
        InteractionDistance: Number(body.InteractionDistance) || 0,
        ViewDistance: Number(body.ViewDistance) || 0,
      };
      const index = doors.findIndex((door) => door.Id === saved.Id);
      if (index >= 0) doors.splice(index, 1, saved);
      else doors.push(saved);
      doors.sort((a, b) => a.Id - b.Id);
      return notifyResult(true, "Porta salva no ambiente mock.", clone(saved));
    },
    DeleteDoor: ({ Id }) => {
      doors = doors.filter((door) => door.Id !== Id);
      return true;
    },
    GoToDoor: ({ Id }) => {
      console.log(`[mock] Teleporte simulado para a porta #${Id}.`);
      return doors.some((door) => door.Id === Id);
    },
    PlayerName: ({ Passport }) => {
      const knownUsers = {
        1: "João Silva",
        12: "Marina Costa",
        24: "Arthur Ribeiro",
        42: "Camila Santos",
        77: "Pedro Oliveira",
      };
      const id = Number(Passport);
      if (!id || id > 99999) return false;
      return {
        Passport: id,
        Name: knownUsers[id] || `Usuário ${id}`,
      };
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:doors|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      // Corpo não-JSON: mantém objeto vazio.
    }

    const handler = callbacks[match[1]];
    const data = handler ? await handler(body) : {};
    console.log(`[mock] ${match[1]}`, body, data);
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const style = document.body.style;
    style.backgroundImage = `url("${BACKGROUND_URL}")`;
    style.backgroundSize = "cover";
    style.backgroundPosition = "center";
    style.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  window.nui = {
    send,
    open: (id) => {
      const form = id ? doors.find((door) => door.Id === Number(id)) : undefined;
      send("Open", openPayload(form));
    },
    close: () => send("Close"),
    create: () => send("Open", openPayload()),
    update: (id, patch = {}) => {
      const door = doors.find((item) => item.Id === Number(id));
      if (!door) return false;
      Object.assign(door, patch);
      send("DoorUpdated", { Id: door.Id, ...patch });
      return true;
    },
    remove: (id) => {
      const doorId = Number(id);
      doors = doors.filter((door) => door.Id !== doorId);
      send("DoorRemoved", doorId);
    },
    reset: () => window.location.reload(),
  };

  setTimeout(() => {
    send("Open", openPayload(doors[0]));
    console.log(
      [
        "%c[mock] doors pronto. Helpers disponíveis em window.nui:",
        "  nui.open()                    // abre a lista",
        "  nui.open(3)                   // abre uma porta para edição",
        "  nui.create()                  // abre um formulário novo",
        "  nui.close()                   // fecha a interface",
        "  nui.update(1, {Locked:false}) // simula DoorUpdated",
        "  nui.remove(2)                 // simula DoorRemoved",
        "  nui.send('Open', payload)     // envia qualquer evento",
        "  nui.reset()                   // restaura o seed",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
