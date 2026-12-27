const languageToggle = document.querySelector("#language-toggle");
const questionForm = document.querySelector("#question-form");
const errorMessage = document.querySelector("#form-error");
const languageKey = "precalled-language";
let language = localStorage.getItem(languageKey) || "fr";

function setLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language;
  document.querySelectorAll("[data-fr][data-en]").forEach((element) => {
    const lines = element.dataset[language].split("|");
    if (lines.length === 1) {
      element.textContent = lines[0];
      return;
    }
    element.replaceChildren(...lines.flatMap((line, index) => [
      ...(index ? [document.createElement("br")] : []),
      document.createTextNode(line),
    ]));
  });
  document.querySelectorAll("[data-placeholder-fr][data-placeholder-en]").forEach((element) => {
    element.placeholder = element.dataset[`placeholder${language === "fr" ? "Fr" : "En"}`];
  });
  languageToggle.textContent = language === "fr" ? "EN" : "FR";
  languageToggle.setAttribute("aria-label", language === "fr" ? "Switch to English" : "Passer en français");
  localStorage.setItem(languageKey, language);
}

languageToggle.addEventListener("click", () => setLanguage(language === "fr" ? "en" : "fr"));
setLanguage(language);

document.querySelectorAll("[data-topic]").forEach((topicLink) => {
  topicLink.addEventListener("click", () => {
    const topic = document.querySelector("#topic").querySelector(`option[value="${topicLink.dataset.topic}"]`);
    if (topic) topic.selected = true;
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();

questionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.hidden = true;

  if (!questionForm.reportValidity()) return;

  const formData = new FormData(questionForm);
  const country = String(formData.get("country")).trim();
  const topic = document.querySelector("#topic").selectedOptions[0].textContent.trim();
  const question = String(formData.get("question")).trim();
  const title = `[${country || "Global"}] ${topic}`.slice(0, 200);
  const body = [
    `**Country / Pays:** ${country || "Not specified / Non précisé"}`,
    `**Topic / Sujet:** ${topic}`,
    "",
    "**Question / Question:**",
    question,
    "",
    "---",
    "Submitted through Precalled. Public contribution; please do not include sensitive personal information.",
  ].join("\n");
  const issueUrl = new URL("https://github.com/roybotboy6/Precalled/issues/new");
  issueUrl.searchParams.set("title", title);
  issueUrl.searchParams.set("body", body);
  issueUrl.searchParams.set("labels", "citizen-question");
  issueUrl.searchParams.set("template", "question.md");
  window.location.assign(issueUrl.toString());
});
