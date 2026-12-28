const $ = (selector) => document.querySelector(selector);
const menu = $(".menu");
const nav = $("#nav");
function showMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => {
  const opening = !nav.classList.contains("open");
  showMenu(opening);
  if (opening) nav.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) showMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});
$("header").addEventListener("focusout", (e) => {
  if (!e.currentTarget.contains(e.relatedTarget)) showMenu(false);
});

const letters = [
  {
    subject: "Лицензии для нового офиса",
    text: "Открываем филиал в Казани. Пришлите, пожалуйста, предложение на 25 лицензий с оплатой за год.",
    team: "Отдел продаж",
    task: "Рассчитать стоимость 25 лицензий на год",
    draft:
      "Добрый день! Подготовим годовой расчёт на 25 лицензий. Подскажите, когда планируете открыть филиал?",
  },
  {
    subject: "Не могу выгрузить отчёт",
    text: "Вчера пропала кнопка экспорта. Коллеги видят её, а у меня в разделе «Отчёты» пусто. Мой профиль № 4092.",
    team: "Поддержка",
    task: "Проверить права на экспорт у профиля № 4092",
    draft:
      "Здравствуйте! Проверим доступ к экспорту для профиля № 4092. Уточните, пожалуйста, в каком браузере вы открываете отчёты?",
  },
  {
    subject: "Акт за сентябрь",
    text: "Добрый день. Нужен закрывающий акт за сентябрь по договору № 718. Можно получить его через ЭДО?",
    team: "Бухгалтерия",
    task: "Подготовить акт за сентябрь по договору № 718",
    draft:
      "Добрый день! Подготовим акт за сентябрь. Пришлите, пожалуйста, ваш идентификатор участника ЭДО для отправки документа.",
  },
];
const choices = document.querySelectorAll(".options button");
const reply = $("#reply");
const statusText = $(".copy-status");
let selected = 0;
function selectLetter(index) {
  selected = index;
  const letter = letters[index];
  choices.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  $("#subject").textContent = letter.subject;
  $("#email").textContent = letter.text;
  $("#assigned").textContent = letter.team;
  $("#action").textContent = letter.task;
  reply.value = letter.draft;
  statusText.textContent = "";
  $("#copy").disabled = !reply.value.trim();
  $("#example").classList.add("changed");
}
choices.forEach((button, i) => button.addEventListener("click", () => selectLetter(i)));
$("#example").addEventListener("animationend", () => $("#example").classList.remove("changed"));
reply.addEventListener("input", () => {
  letters[selected].draft = reply.value;
  $("#copy").disabled = !reply.value.trim();
  statusText.textContent = "";
});
$("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(reply.value);
    statusText.textContent = "Ответ скопирован";
  } catch {
    reply.focus();
    reply.select();
    statusText.textContent = "Скопируйте выделенный текст";
  }
});
selectLetter(0);

const count = $("#count");
const annual = $("#annual");
const plans = [
  { limit: 1000, name: "Старт", price: 1900 },
  { limit: 5000, name: "Команда", price: 5900 },
  { limit: 20000, name: "Бизнес", price: 14900 },
];
const format = (value) => value.toLocaleString("ru-RU");
function calculate() {
  const yearly = annual.getAttribute("aria-checked") === "true";
  const plan = plans.find((p) => p.limit >= Number(count.value));
  const price = yearly ? plan.price * 0.8 : plan.price;
  $("#quantity").textContent = format(Number(count.value));
  $("#plan").textContent = "Тариф «" + plan.name + "»";
  $("#limit").textContent = "До " + format(plan.limit) + " писем в месяц";
  $("#price").textContent = format(price) + " ₽ в месяц";
  $("#total").textContent = yearly
    ? format(price * 12) + " ₽ за год одним платежом"
    : "При ежемесячной оплате";
}
annual.addEventListener("click", () => {
  annual.setAttribute("aria-checked", String(annual.getAttribute("aria-checked") !== "true"));
  calculate();
});
count.addEventListener("input", calculate);
$("#download").addEventListener("click", () => {
  const text = [
    "Aeris · Расчёт лицензии",
    "Ваш объём — " + $("#quantity").textContent + " писем в месяц",
    ...["#plan", "#limit", "#price", "#total"].map((id) => $(id).textContent),
    "",
    "Пример для портфолио. Компания и тарифы вымышлены.",
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }));
  link.download = "Aeris-" + count.value + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
calculate();

function showRoute() {
  const [mail, service] = Array.from(
    document.querySelectorAll(".systems [aria-pressed=true]"),
    (button) => button.dataset.in || button.textContent,
  );
  $(".route-info").textContent = "Агент сохранит черновик в " + mail + " и создаст задачу в " + service;
}
document.querySelectorAll(".systems button").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    button.parentElement.querySelector("[aria-pressed=true]").setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
    showRoute();
    $(".routing").classList.add("changed");
  });
});
$(".routing").addEventListener("animationend", () => $(".routing").classList.remove("changed"));
showRoute();
