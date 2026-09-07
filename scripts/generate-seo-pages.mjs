import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const template = await readFile(path.join(root, "index.html"), "utf8");
const origin = "https://www.buhbase.kz";

const pages = {
  calendar: {
    title: "Налоговый календарь 2026 | BuhBase",
    description: "Календарь сроков сдачи отчётности и уплаты налогов в Казахстане на 2026 год: КПН, ИПН, НДС, СН, ОПВ и ОСМС.",
    heading: "Налоговый календарь",
    intro: "Дедлайны по сдаче отчётности и уплате налогов для бухгалтеров Казахстана.",
  },
  calculator: {
    title: "Калькулятор зарплаты и налога на транспорт | BuhBase",
    description: "Расчёт зарплаты, отпускных, больничных и налога на транспорт в Казахстане. Транспортный налог за 2025 и 2026 годы с учётом льгот и периода владения.",
    heading: "Калькулятор",
    intro: "Онлайн-расчёт зарплаты, отпускных, больничных и налога на транспорт по правилам Казахстана.",
  },
  ip: {
    title: "Калькулятор налогов ИП Казахстан | BuhBase",
    description: "Расчёт налогов ИП Казахстана и проверка порога НДС с учётом ОПВ, ОПВР, СО и ОСМС. Актуальные ставки 2026 года.",
    heading: "Инструменты для ИП",
    intro: "Расчёт налогов предпринимателя и контроль порога постановки на учёт по НДС.",
  },
  payroll: {
    title: "Расчётная ведомость зарплаты | BuhBase",
    description: "Пакетный расчёт зарплаты сотрудников, налогов и расходов работодателя с экспортом расчётной ведомости в Excel.",
    heading: "Расчётная ведомость",
    intro: "Расчёт начислений, удержаний и полной стоимости сотрудников для работодателя.",
  },
  rates: {
    title: "Налоговые ставки Казахстан 2026 | BuhBase",
    description: "Актуальные налоговые ставки Казахстана на 2026 год: МРП, МЗП, ИПН, КПН, НДС, ОПВ, ОПВР, ОСМС, СО и СН.",
    heading: "Справочник ставок",
    intro: "Налоговые ставки, обязательные взносы и расчётные показатели Казахстана.",
  },
  benefits: {
    title: "Калькулятор пособий Казахстан 2026 | BuhBase",
    description: "Расчёт пособий по безработице, беременности и родам, рождению ребёнка и уходу за ребёнком в Казахстане.",
    heading: "Калькулятор пособий",
    intro: "Расчёт социальных выплат и пособий Казахстана по актуальным показателям.",
  },
  about: {
    title: "О проекте | BuhBase",
    description: "BuhBase — бесплатный онлайн-сервис с налоговым календарём, калькуляторами и справочником ставок для Казахстана.",
    heading: "О проекте BuhBase",
    intro: "Инструменты для бухгалтеров и предпринимателей Казахстана в одном сервисе.",
  },
  privacy: {
    title: "Политика конфиденциальности | BuhBase",
    description: "Политика обработки персональных данных и использования файлов cookie в сервисе BuhBase.",
    heading: "Политика конфиденциальности",
    intro: "Правила обработки и защиты информации пользователей сервиса BuhBase.",
  },
  terms: {
    title: "Пользовательское соглашение | BuhBase",
    description: "Пользовательское соглашение BuhBase: условия доступа и использования бухгалтерских онлайн-инструментов сервиса.",
    heading: "Пользовательское соглашение",
    intro: "Условия использования сервиса BuhBase и размещённых в нём инструментов.",
  },
};

for (const [route, page] of Object.entries(pages)) {
  const canonical = `${origin}/${route}`;
  const seoTags = [
    `    <meta data-rh="true" name="description" content="${page.description}" />`,
    `    <link data-rh="true" rel="canonical" href="${canonical}" />`,
  ].join("\n");

  const staticContent = [
    '<main aria-label="Содержимое страницы">',
    `  <h1>${page.heading}</h1>`,
    `  <p>${page.intro}</p>`,
    "</main>",
  ].join("\n");

  const html = template
    .replace(/<title>.*?<\/title>/s, `<title data-rh="true">${page.title}</title>`)
    .replace('    <meta name="keywords"', `${seoTags}\n    <meta name="keywords"`)
    .replace('<meta property="og:url" content="https://www.buhbase.kz/" />', `<meta property="og:url" content="${canonical}" />`)
    .replace('<meta property="og:title" content="BuhBase — Сервис для бухгалтеров Казахстана" />', `<meta property="og:title" content="${page.title}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${page.description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${staticContent}</div>`);

  const directory = path.join(root, route);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, "index.html"), html, "utf8");
}
