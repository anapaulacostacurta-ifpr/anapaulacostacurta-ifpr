import { grupos, questoesInimigoAnteriores } from "./questoes.js?v=6";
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

const gabarito = {
  jogador1: "B", jogadorItem1: "C", jogadorItem2: "D",
  inimigo1: "D", inimigo2: "B", inimigo3: "C", inimigo4: "E",
  item1: "D", item2: "B", moeda1: "C", pocao1: "E"
};
const gabaritoInimigoAnterior = { inimigo1: "D", inimigo2: "A", inimigo3: "E" };

const gabaritoEtapaUm = { colliders: "CircleCollider2D", scripts: "Pocao.cs" };

const unityDocs = "https://docs.unity.com/en-us/engine/6000.0/";
const csharpDocs = "https://learn.microsoft.com/pt-br/dotnet/csharp/language-reference/";
const componentReference = ["Unity · GetComponentInParent", unityDocs + "script-reference/unityengine/component/getcomponentinparent"];
const timeReference = ["Unity · Time.deltaTime", unityDocs + "script-reference/unityengine/time/deltatime"];
const booleanReference = ["Microsoft Learn · Operadores lógicos", csharpDocs + "operators/boolean-logical-operators"];
const arithmeticReference = ["Microsoft Learn · Operadores aritméticos", csharpDocs + "operators/arithmetic-operators"];

const explanations = {
  colliders: ["O CircleCollider2D tem formato circular e acompanha o contorno da moeda.",
    ["Unity · CircleCollider2D", unityDocs + "script-reference/unityengine/circlecollider2d"]],
  scripts: ["Pocao.cs é o script que define o que a poção faz quando é coletada. Anexe-o ao prefab Poção pelo Inspector.",
    ["Unity · Scripts como componentes", unityDocs + "manual/scripting/get-started/fundamental-unity-types/class-mono-behaviour"]],
  reset: ["Ao chegar ao destino, zere o contador para começar uma nova pausa.", timeReference],
  resume: ["A espera termina quando o contador chega a 2 segundos ou ultrapassa esse valor.", timeReference],
  jogador1: ["O operador -- diminui o valor de vidas em 1.", arithmeticReference],
  jogadorItem1: ["A busca começa no objeto do colisor outro e sobe pelos objetos-pai até encontrar um Item. Isso funciona mesmo quando o colisor está em um objeto filho.", componentReference],
  jogadorItem2: ["Neste script, this é o próprio Jogador que tocou no item. Coletar(this) entrega essa referência ao item.",
    ["Microsoft Learn · Palavra-chave this", csharpDocs + "keywords/this"]],
  inimigo1: ["O contador começa em zero e aceita frações de segundo. tempoTerminou começa com true para o inimigo poder andar logo no início.", timeReference],
  inimigo2: ["O sinal ! inverte o valor de tempoTerminou. O bloco roda enquanto a pausa ainda estiver em andamento.", booleanReference],
  inimigo3: ["Quando o contador chega a 2 segundos, true indica que a espera acabou. O return encerra esse quadro e o movimento volta no quadro seguinte.", timeReference],
  inimigo4: ["Zerar tempoDecorrido reinicia a contagem. Definir tempoTerminou como false faz o inimigo esperar novamente ao chegar a A ou B.", timeReference],
  item1: ["A busca começa no objeto do colisor outro e sobe pelos objetos-pai até encontrar o componente Jogador.", componentReference],
  item2: ["O método abstract define o que as subclasses concretas devem implementar. public permite que outro script, como Jogador.cs, chame Coletar.",
    ["Microsoft Learn · Modificador abstract", csharpDocs + "keywords/abstract"]],
  moeda1: ["O operador ++ soma 1 ao campo pontos do jogador que coletou a moeda.", arithmeticReference],
  pocao1: ["O operador ++ soma 1 ao campo pocao do jogador que coletou a poção.", arithmeticReference]
};

const previousEnemyExplanations = {
  inimigo2: ["O código soma Time.deltaTime a cada quadro. Ao atingir 2 segundos, encerra a espera, e o return impede movimento nesse mesmo quadro.", timeReference],
  inimigo3: explanations.inimigo4
};

function explanationElement([message, [label, url]]) {
  const box = document.createElement("div");
  const link = textElement("a", label);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  box.append(textElement("h4", "Por que essa resposta está correta?"),
    textElement("p", message), link);
  return box;
}

function deliveryQuestions(data) {
  const questions = [];
  const labels = {
    colliders: "Etapa 1 · Colisor", scripts: "Etapa 1 · Script do prefab",
    reset: "Etapa 1 · Reinício do contador", resume: "Etapa 1 · Retomada do movimento"
  };
  for (const [id, label] of Object.entries(labels)) {
    if (data.answers[id]) questions.push({ id, label, response: data.answers[id] });
  }
  if (!data.choices) return questions;
  for (const grupo of grupos) {
    const previousEnemy = grupo.arquivo === "Inimigo.cs" && !data.choices.inimigo4;
    const entries = previousEnemy ? questoesInimigoAnteriores : grupo.questoes;
    entries.forEach(([id, prompt, options], number) => {
      const oldPlayer = id === "jogadorItem1" && !data.choices[id];
      const key = oldPlayer ? "jogador1" : id;
      const selected = data.choices[key];
      if (!selected) return;
      const alternatives = oldPlayer ? ["vidas++;", "vidas--;", "pontos--;", "pocao--;", "vidas = 0;"] : options;
      const expected = (previousEnemy ? gabaritoInimigoAnterior : gabarito)[key];
      const label = oldPlayer ? "Jogador.cs · Questão anterior sobre perda de vida" : grupo.arquivo +
        " · Lacuna " + (number + 1) + " — " + prompt;
      questions.push({ id: key, label, selected, expected,
        response: alternatives["ABCDE".indexOf(selected)],
        correction: alternatives["ABCDE".indexOf(expected)],
        explanation: (previousEnemy && previousEnemyExplanations[key]) || explanations[key] });
    });
  }
  return questions;
}

const conceptCriteria = [
  ["A", "95% a 100%", "Entregou todos os arquivos solicitados e o código funciona. Se houve erro em questão objetiva, ele é irrelevante no conjunto da atividade."],
  ["B", "70% a menos de 95%", "Entregou todos os arquivos solicitados e o código funciona ao menos parcialmente."],
  ["C", "50% a menos de 70%", "Entregou todos os arquivos solicitados e o código funciona ao menos parcialmente."],
  ["D", "Menos de 50%", "Insuficiente. A entrega dos arquivos está incorreta ou incompleta e o estudante errou mais de 50% das questões objetivas."]
];

function renderRubric() {
  const wrapper = document.createElement("div");
  wrapper.append(textElement("h3", "Rubrica de correção"));
  const table = document.createElement("table");
  const header = document.createElement("tr");
  for (const title of ["Conceito", "Acertos nas questões objetivas", "Critério da entrega"]) {
    const cell = textElement("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  const head = table.createTHead();
  head.append(header);
  const body = table.createTBody();
  for (const [concept, range, description] of conceptCriteria) {
    const row = body.insertRow();
    const label = textElement("th", concept);
    label.scope = "row";
    row.append(label, textElement("td", range), textElement("td", description));
  }
  const scroll = document.createElement("div");
  scroll.className = "rubric-table";
  scroll.append(table);
  wrapper.append(scroll, textElement("p", "A professora confere a entrega, os scripts e o vídeo antes de lançar o Conceito Final. Casos que não se encaixam integralmente na rubrica são analisados individualmente."));
  return wrapper;
}

function objectiveScore(questions) {
  const objective = questions.filter(question => question.expected);
  if (!objective.length) return "";
  const correct = objective.filter(question => question.selected === question.expected).length;
  const percent = (100 * correct / objective.length).toLocaleString("pt-BR", {
    maximumFractionDigits: 1
  });
  return "Correção automática: " + correct + " de " + objective.length + " acertos (" + percent + "%).";
}

function renderStudentResults(data) {
  const results = el("student-results");
  const questions = deliveryQuestions(data);
  results.replaceChildren(renderRubric(), textElement("h3", "Resultado por questão"));
  const score = objectiveScore(questions);
  if (score) results.append(textElement("p", score));
  const review = el("student-review");
  review.replaceChildren();
  for (const question of questions) {
    const detail = document.createElement("details");
    detail.dataset.answerState = question.expected ? (question.selected === question.expected ? "correct" : "incorrect") : "";
    detail.dataset.initialState = detail.dataset.answerState;
    const result = textElement("p", question.expected
      ? (question.selected === question.expected ? "Correta" : "Incorreta")
      : "Aguardando correção da professora");
    result.dataset.result = question.id;
    result.dataset.initialText = result.textContent;
    detail.append(textElement("summary", question.label), result);
    if (question.expected) {
      detail.append(textElement("p", "Sua alternativa: " + question.selected),
        responseElement("pre", question.response),
        textElement("p", "Alternativa correta: " + question.expected),
        textElement("pre", question.correction));
      if (question.explanation) detail.append(explanationElement(question.explanation));
    } else {
      detail.append(responseElement("p", "Sua resposta: " + question.response));
      if (explanations[question.id]) {
        const feedback = document.createElement("div");
        feedback.dataset.openFeedback = "";
        feedback.hidden = true;
        const expected = gabaritoEtapaUm[question.id];
        if (expected) feedback.append(textElement("p", "Resposta de referência do roteiro atual: " + expected));
        feedback.append(explanationElement(explanations[question.id]));
        detail.append(feedback);
      }
    }
    results.append(detail);
  }
}

function responseElement(tag, text) {
  const element = textElement(tag, text);
  element.className = "student-answer";
  return element;
}

function showTeacherReview(review) {
  for (const node of el("student-results").querySelectorAll("[data-result]")) {
    const id = node.dataset.result;
    const detail = node.parentElement;
    const state = review?.correct.includes(id) ? "correct" : review?.incorrect.includes(id) ? "incorrect" : "";
    detail.dataset.answerState = state || detail.dataset.initialState;
    const openFeedback = detail.querySelector("[data-open-feedback]");
    if (openFeedback) openFeedback.hidden = !state;
    node.textContent = state
      ? (state === "correct" ? "Correta" : "Incorreta") + " · conferida pela professora"
      : node.dataset.initialText;
  }
  const panel = el("student-review");
  panel.replaceChildren(textElement("h3", "Devolutiva da professora"));
  if (review?.concept) {
    const concept = document.createElement("p");
    concept.className = "final-concept";
    concept.append(textElement("span", "Conceito Final"), textElement("strong", review.concept));
    panel.append(concept);
  } else {
    panel.append(textElement("p", "Conceito Final aguardando avaliação manual"));
  }
  if (review?.comments) panel.append(textElement("p", review.comments));
}

function reviewForm(questions, review, save) {
  const form = document.createElement("form");
  const controls = new Map();
  const score = objectiveScore(questions);
  if (score) form.append(textElement("p", score));
  for (const question of questions) {
    const group = document.createElement("div");
    group.className = "review-question";
    const label = textElement("label", question.label);
    const select = document.createElement("select");
    for (const [value, title] of [["", "Pendente"], ["correct", "Correta"], ["incorrect", "Incorreta"]]) {
      const option = textElement("option", title);
      option.value = value;
      select.append(option);
    }
    if (review?.correct.includes(question.id)) select.value = "correct";
    else if (review?.incorrect.includes(question.id)) select.value = "incorrect";
    else if (question.expected) select.value = question.selected === question.expected ? "correct" : "incorrect";
    label.append(select);
    group.dataset.answerState = select.value;
    select.addEventListener("change", () => { group.dataset.answerState = select.value; });
    group.append(label, textElement("p", "Resposta do aluno"), responseElement(question.expected ? "pre" : "p",
      (question.selected ? question.selected + ". " : "") + question.response));
    if (question.expected) {
      group.append(textElement("p", "Resposta esperada: alternativa " + question.expected),
        textElement("pre", question.correction));
    } else if (gabaritoEtapaUm[question.id]) {
      group.append(textElement("p", "Resposta esperada no roteiro atual: " + gabaritoEtapaUm[question.id]));
    }
    form.append(group);
    controls.set(question.id, select);
  }
  const commentLabel = textElement("label", "Comentários da avaliação manual do vídeo e dos scripts");
  const comments = document.createElement("textarea");
  comments.rows = 4;
  comments.maxLength = 3000;
  comments.value = review?.comments ?? "";
  commentLabel.append(comments);
  const conceptLabel = textElement("label", "Conceito Final");
  const concept = document.createElement("select");
  const pending = textElement("option", "Pendente");
  pending.value = "";
  concept.append(pending);
  for (const [value] of conceptCriteria) {
    const option = textElement("option", value);
    option.value = value;
    concept.append(option);
  }
  const previousConcept = review?.concept ?? "";
  if (previousConcept && !conceptCriteria.some(([value]) => value === previousConcept)) {
    const legacy = textElement("option", previousConcept + " (registro anterior)");
    legacy.value = previousConcept;
    legacy.disabled = true;
    concept.append(legacy);
  }
  concept.value = previousConcept;
  conceptLabel.append(concept);
  const button = textElement("button", "Salvar correção e liberar devolutiva");
  const feedback = textElement("p", "");
  feedback.setAttribute("role", "status");
  form.prepend(commentLabel);
  form.append(renderRubric(), conceptLabel, button, feedback);
  form.onsubmit = async event => {
    event.preventDefault();
    if (concept.value && !conceptCriteria.some(([value]) => value === concept.value)) {
      feedback.textContent = "Escolha A, B, C, D ou Pendente para salvar.";
      return;
    }
    button.disabled = true;
    feedback.textContent = "Salvando…";
    const ids = value => [...controls].filter(([, input]) => input.value === value).map(([id]) => id);
    try {
      await save({ correct: ids("correct"), incorrect: ids("incorrect"),
        comments: comments.value.trim(), concept: concept.value.trim() });
      feedback.textContent = "Correção salva e disponível para o estudante.";
    } catch {
      feedback.textContent = "Não foi possível salvar a correção. Tente novamente.";
    } finally {
      button.disabled = false;
    }
  };
  return form;
}

function renderConceptSummary(snapshot, reviews) {
  const content = el("concept-summary-content");
  const students = snapshot.docs.map(record => ({
    email: record.data().email,
    concept: reviews.get(record.id)?.concept?.trim() || ""
  })).sort((a, b) => a.email.localeCompare(b.email, "pt-BR"));
  if (!students.length) {
    content.replaceChildren(textElement("p", "Nenhuma entrega registrada."));
    return;
  }

  const pending = students.filter(student => !student.concept).length;
  const counts = textElement("p", (students.length - pending) + " com conceito final · " +
    pending + " pendente(s) de devolutiva");
  counts.setAttribute("aria-live", "polite");
  const table = document.createElement("table");
  const header = table.createTHead().insertRow();
  for (const title of ["E-mail do aluno", "Conceito Final"]) {
    const cell = textElement("th", title);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  for (const { email, concept } of students) {
    const row = body.insertRow();
    const student = textElement("th", email);
    student.scope = "row";
    const result = textElement("td", concept || "Pendente de devolutiva");
    result.className = concept ? "concept-released" : "concept-pending";
    row.append(student, result);
  }
  const wrapper = document.createElement("div");
  wrapper.className = "rubric-table";
  wrapper.append(table);
  content.replaceChildren(counts, wrapper);
}

function renderDeliveries(snapshot, reviews, saveReview) {
  const list = el("deliveries");
  list.replaceChildren();
  if (snapshot.empty) list.append(textElement("p", "Nenhuma entrega registrada."));
  for (const record of snapshot.docs) {
    const data = record.data();
    const details = document.createElement("details");
    details.append(textElement("summary", data.email + " · " +
      (data.createdAt?.toDate().toLocaleString("pt-BR") ?? "")));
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
    details.append(reviewForm(deliveryQuestions(data), reviews.get(record.id),
      review => saveReview(record.id, review)));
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
  let unsubscribeReview;
  const reviewDoc = uid => dbSdk.doc(db, "correcoes", uid);
  function openReceipt(user, data) {
    renderStudentResults(data);
    showTeacherReview(null);
    el("receipt").hidden = false;
    unsubscribeReview?.();
    unsubscribeReview = dbSdk.onSnapshot(reviewDoc(user.uid),
      snapshot => showTeacherReview(snapshot.data()),
      () => { el("student-review").textContent = "Devolutiva indisponível. Tente recarregar a página."; });
  }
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
    unsubscribeReview?.();
    unsubscribeReview = undefined;
    readyUser = null;
    el("form").reset();
    showStep(0);
    showScript(0);
    el("deliveries").replaceChildren();
    el("concept-summary-content").replaceChildren();
    el("concept-summary").open = false;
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
        const reviews = await dbSdk.getDocs(dbSdk.collection(db, "correcoes"));
        if (current !== generation) return;
        const reviewsByStudent = new Map(reviews.docs.map(doc => [doc.id, doc.data()]));
        renderConceptSummary(submissions, reviewsByStudent);
        renderDeliveries(submissions, reviewsByStudent, async (uid, review) => {
          await dbSdk.setDoc(reviewDoc(uid), { ...review, updatedAt: dbSdk.serverTimestamp() });
          if (current !== generation) return;
          reviewsByStudent.set(uid, review);
          renderConceptSummary(submissions, reviewsByStudent);
        });
        el("teacher").hidden = false;
      } else {
        const submission = await dbSdk.getDoc(dbSdk.doc(db, "entregas", user.uid));
        if (current !== generation) return;
        if (submission.exists()) openReceipt(user, submission.data());
        else el("student").hidden = false;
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
      openReceipt(user, { answers, choices });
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
