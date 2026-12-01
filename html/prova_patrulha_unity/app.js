import { firebaseConfig } from "./firebase-config.js";

const el = id => document.getElementById(id);
const answerIds = ["colliders", "reset", "resume"];
const answerField = id => el(id === "reset" ? "answer-reset" : id);
const checkboxes = [...document.querySelectorAll("fieldset input")];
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
    const labels = ["Colisores", "Reinício do contador", "Retomada do movimento"];
    answerIds.forEach((key, index) => {
      details.append(textElement("h3", labels[index]), textElement("p", data.answers[key]));
    });
    const checked = checkboxes.filter(box => data.tests.includes(box.value))
      .map(box => box.parentElement.textContent.trim());
    details.append(textElement("h3", "Testes marcados"),
      textElement("p", checked.join(" ") || "Nenhum teste marcado."));
    const button = textElement("button", "Baixar Inimigo.cs");
    button.onclick = () => downloadCode(data.code);
    details.append(button, textElement("pre", data.code));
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
      showStep(missing === "colliders" ? 0 : 1);
      answerField(missing).focus();
      status("Preencha os três campos de resposta para enviar.");
      return;
    }
    const file = el("file").files[0];
    if (!file || file.name !== "Inimigo.cs" || file.size === 0 || file.size > 32768) {
      status("Selecione um arquivo chamado Inimigo.cs com até 32 KB.");
      el("file").focus();
      return;
    }
    busy = true;
    el("submit").disabled = true;
    status("Enviando…");
    try {
      const code = await file.text();
      if (!code.trim()) { status("O arquivo está vazio."); return; }
      if (current !== generation) return;
      await dbSdk.setDoc(dbSdk.doc(db, "entregas", user.uid), {
        email: user.email, answers, code, filename: file.name,
        tests: checkboxes.filter(box => box.checked).map(box => box.value),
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
