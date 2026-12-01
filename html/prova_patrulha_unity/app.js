import { grupos, questoesInimigoAnteriores } from "./questoes.js?v=5";
import { firebaseConfig } from "./firebase-config.js";

const el = id => document.getElementById(id);
const answerIds = ["colliders", "scripts"];
const answerField = el;
const testLabels = {
  nome: "O nome apareceu na interface.",
  painel: "O painel iniciou com 0 pontos, 4 vidas e 2 poções.",
  moeda: "A moeda desapareceu e a pontuação passou para 1.",
  pocao: "A quantidade de poções passou para 3.",
  dano: "O toque no inimigo descontou uma vida e registrou a mensagem no Console.",
  patrulha: "O inimigo parou por cerca de 2 segundos nos dois pontos."
};
const panels = [...document.querySelectorAll("[data-panel]")];
const status = message => { el("status").textContent = message; };

function showStep(index) {
  panels.forEach((panel, i) => { panel.hidden = i !== index; });
  document.querySelectorAll("nav button").forEach(button => {
    if (Number(button.dataset.step) === index) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  });
}

document.querySelectorAll("[data-step]").forEach(button => {
  button.onclick = () => {
    const index = Number(button.dataset.step);
    showStep(index);
    const heading = panels[index].querySelector("h2");
    heading.tabIndex = -1;
    heading.focus();
  };
});

for (const id of answerIds) {
  const field = answerField(id);
  for (const event of ["copy", "cut", "paste", "drop"]) {
    field.addEventListener(event, e => {
      e.preventDefault();
      status("Digite a resposta diretamente no campo.");
    });
  }
  field.addEventListener("beforeinput", e => {
    if (["insertFromPaste", "insertFromDrop", "insertFromYank"].includes(e.inputType)) {
      e.preventDefault();
    }
  });
}

function textElement(tag, value) {
  const node = document.createElement(tag);
  node.textContent = value;
  return node;
}

function showScript(index) {
  [...el("script-panels").children].forEach((panel, i) => { panel.hidden = i !== index; });
  [...el("script-tabs").children].forEach((button, i) => {
    button.setAttribute("aria-pressed", String(i === index));
  });
}

grupos.forEach((grupo, index) => {
  const button = textElement("button", grupo.arquivo);
  button.type = "button";
  button.onclick = () => showScript(index);
  el("script-tabs").append(button);

  const panel = document.createElement("div");
  panel.append(textElement("h3", grupo.arquivo));
  if (grupo.orientacao) panel.append(textElement("p", grupo.orientacao));
  if (grupo.iframe) {
    const iframe = document.createElement("iframe");
    iframe.className = "code-preview";
    iframe.src = grupo.iframe;
    iframe.title = "Modelo do Inimigo.cs com lacunas";
    iframe.loading = "lazy";
    const link = textElement("a", "Baixar Inimigo.cs");
    link.href = "Inimigo.cs";
    link.download = "Inimigo.cs";
    panel.append(iframe, link);
  } else {
    const preview = document.createElement("pre");
    for (const [index, line] of grupo.trecho.split("\n").entries()) {
      if (index) preview.append("\n");
      preview.append(grupo.destacar?.some(lacuna => line.includes(lacuna))
        ? textElement("mark", line) : line);
    }
    panel.append(preview);
  }

  grupo.questoes.forEach(([id, pergunta, opcoes], number) => {
    const field = document.createElement("fieldset");
    field.append(textElement("legend", "Lacuna " + (number + 1) + " · " + pergunta));
    opcoes.forEach((opcao, n) => {
      const label = document.createElement("label");
      label.className = "code-option";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = id;
      radio.value = "ABCDE"[n];
      label.append(radio, textElement("code", radio.value + ". " + opcao));
      field.append(label);
    });
    panel.append(field);
  });
  el("script-panels").append(panel);
});

showScript(0);

function isDriveFolder(value) {
  return value.length <= 500 &&
    /^https:\/\/drive[.]google[.]com\/drive\/(?:u\/[0-9]+\/)?folders\/[A-Za-z0-9_-]+\/?(?:[?][^\s#]*)?$/.test(value);
}

function downloadCode(code) {
  const url = URL.createObjectURL(new Blob([code], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "Inimigo.cs";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function renderDeliveries(snapshot) {
  const list = el("deliveries");
  list.replaceChildren();
  if (snapshot.empty) list.append(textElement("p", "Nenhuma entrega registrada."));
  for (const record of snapshot.docs) {
    const data = record.data();
    const details = document.createElement("details");
    details.append(textElement("summary", data.email + " · " +
      (data.createdAt?.toDate().toLocaleString("pt-BR") ?? "")));
    const labels = ["Colisores", "Scripts dos prefabs", "Reinício do contador", "Retomada do movimento"];
    ["colliders", "scripts", "reset", "resume"].forEach((key, index) => {
      if (data.answers[key]) details.append(textElement("h3", labels[index]), textElement("p", data.answers[key]));
    });
    if (data.choices) {
      for (const grupo of grupos) {
        details.append(textElement("h3", grupo.arquivo));
        const questoes = grupo.arquivo === "Inimigo.cs" && !data.choices.inimigo4
        ? questoesInimigoAnteriores : grupo.questoes;
      questoes.forEach(([id, , opcoes], index) => {
          const previous = id === "jogadorItem1" && !data.choices[id];
          const letter = previous ? data.choices.jogador1 : data.choices[id];
          if (!letter) return;
          if (previous) {
            const oldOptions = ["vidas++;", "vidas--;", "pontos--;", "pocao--;", "vidas = 0;"];
            details.append(textElement("p", "Questão anterior sobre perda de vida · " + letter),
              textElement("pre", oldOptions["ABCDE".indexOf(letter)] ?? ""));
            return;
          }
          const code = opcoes["ABCDE".indexOf(letter)] ?? "";
          details.append(textElement("p", "Lacuna " + (index + 1) + " · " + letter),
            textElement("pre", code));
        });
      }
    }
    const checked = data.tests.map(key => testLabels[key]).filter(Boolean);
    if (checked.length) {
      details.append(textElement("h3", "Testes marcados"), textElement("p", checked.join(" ")));
    }
    if (data.driveFolderUrl && isDriveFolder(data.driveFolderUrl)) {
      const folder = textElement("a", "Abrir pasta da entrega no Google Drive");
      folder.href = data.driveFolderUrl;
      folder.target = "_blank";
      folder.rel = "noopener noreferrer";
      details.append(folder);
    } else if (typeof data.code === "string") {
      const button = textElement("button", "Baixar Inimigo.cs");
      button.onclick = () => downloadCode(data.code);
      details.append(button, textElement("pre", data.code));
    }
    list.append(details);
  }
}

async function start() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.authDomain || !firebaseConfig.appId) {
    status("Aguardando configuração do Firebase pela professora.");
    return;
  }
  const [appSdk, authSdk, dbSdk] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js")
  ]);
  const app = appSdk.initializeApp(firebaseConfig);
  const auth = authSdk.getAuth(app);
  const db = dbSdk.getFirestore(app);
  await authSdk.setPersistence(auth, authSdk.browserSessionPersistence);
  let generation = 0;
  let readyUser = null;
  let busy = false;
  el("google").disabled = false;
  el("google").onclick = async () => {
    el("google").disabled = true;
    try {
      await authSdk.signInWithPopup(auth, new authSdk.GoogleAuthProvider());
    } catch (error) {
      status(error.code === "auth/unauthorized-domain"
        ? "Este endereço ainda não foi autorizado no Firebase."
        : "O login não foi concluído. Tente entrar novamente.");
    } finally {
      el("google").disabled = false;
    }
  };
  el("logout").onclick = async () => {
    try { await authSdk.signOut(auth); }
    catch { status("Não foi possível sair. Tente novamente."); }
  };

  authSdk.onAuthStateChanged(auth, async user => {
    const current = ++generation;
    readyUser = null;
    el("form").reset();
    showStep(0);
    showScript(0);
    el("deliveries").replaceChildren();
    for (const id of ["student", "teacher", "receipt"]) el(id).hidden = true;
    el("logout").hidden = !user;
    el("login").hidden = !!user;
    el("account").textContent = user?.email ?? "";
    status(user ? "Carregando atividade…" : "");
    if (!user) return;
    try {
      const role = await dbSdk.getDoc(dbSdk.doc(db, "professores", user.uid));
      if (current !== generation) return;
      if (role.exists()) {
        const submissions = await dbSdk.getDocs(dbSdk.query(dbSdk.collection(db, "entregas"),
          dbSdk.orderBy("createdAt", "desc")));
        if (current !== generation) return;
        renderDeliveries(submissions);
        el("teacher").hidden = false;
      } else {
        const submission = await dbSdk.getDoc(dbSdk.doc(db, "entregas", user.uid));
        if (current !== generation) return;
        el(submission.exists() ? "receipt" : "student").hidden = false;
        readyUser = submission.exists() ? null : user;
      }
      status("");
    } catch {
      if (current === generation) status("Não foi possível carregar a atividade. Verifique a conexão ou entre novamente.");
    }
  });

  el("form").onsubmit = async event => {
    event.preventDefault();
    if (!readyUser || busy) return;
    const current = generation;
    const user = readyUser;
    const answers = Object.fromEntries(answerIds.map(id => [id, answerField(id).value.trim()]));
    const missing = answerIds.find(id => !answers[id]);
    if (missing) {
      showStep(0);
      answerField(missing).focus();
      status("Responda às duas perguntas abertas da Etapa 1.");
      return;
    }
    const choices = {};
    for (const [index, grupo] of grupos.entries()) {
      for (const [id] of grupo.questoes) {
        const selected = el("form").querySelector('input[name="' + id + '"]:checked');
        if (!selected) {
          showStep(1);
          showScript(index);
          el("form").querySelector('input[name="' + id + '"]').focus();
          status("Marque uma alternativa em cada lacuna antes de enviar.");
          return;
        }
        choices[id] = selected.value;
      }
    }
    const folderField = el("drive-folder");
    const driveFolderUrl = folderField.value.trim();
    if (!isDriveFolder(driveFolderUrl)) {
      showStep(2);
      status("Cole um link de pasta do Google Drive. Abra a pasta no Drive e use Compartilhar para copiar o link.");
      folderField.focus();
      return;
    }
    busy = true;
    el("submit").disabled = true;
    status("Enviando…");
    try {
      if (current !== generation) return;
      await dbSdk.setDoc(dbSdk.doc(db, "entregas", user.uid), {
        email: user.email, answers, choices, driveFolderUrl,
        tests: [],
        createdAt: dbSdk.serverTimestamp()
      });
      if (current !== generation) return;
      readyUser = null;
      el("form").reset();
      el("student").hidden = true;
      el("receipt").hidden = false;
      status("");
    } catch {
      if (current === generation) status("A entrega não foi confirmada. Verifique a conexão e tente novamente.");
    } finally {
      busy = false;
      el("submit").disabled = false;
    }
  };
}

start().catch(() => status("Não foi possível iniciar o login Google. Recarregue a página."));
