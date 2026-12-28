import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";
import { Orbit, Schedule, TestFlight } from "./Orbit";

import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";

export const customQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "orbitHero",
    name: "Орбита · Обложка",
    component: Orbit,
    ai: {
      description: "Первый экран лендинга космических туров с заголовком и постером.",
      usage: "В начале страницы перед расписанием и тестом.",
      capabilities: ["Заголовок из двух частей", "Описание тура", "Замена постера"],
      guidelines: [
        "Заголовок и направление должны читаться как одна фраза.",
        "Навигация ведёт к #flights и #quiz. Кнопка, сезон и подписи постера заданы в компоненте.",
      ],
      fields: {
        title: "Начало заголовка без названия направления.",
        destination: "Продолжение заголовка с предлогом, например «на Титане».",
        description: "Короткий анонс тура под заголовком.",
        image: "URL постера. Подпись и альтернативный текст относятся к Титану.",
      },
    },
    props: {
      title: field.text({ label: "Заголовок", default: "Каникулы" }),
      destination: field.text({ label: "Направление", default: "на Титане" }),
      description: field.textarea({
        label: "Описание",
        default:
          "18 дней среди ледяных гор и метановых морей. Встречайте рассвет под кольцами Сатурна.",
      }),
      image: field.url({
        label: "Постер",
        default: "/orbita.svg",
        accept: ["image/*"],
        responsive: false,
      }),
    },
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "orbitFlights",
    name: "Орбита · Рейсы",
    component: Schedule,
    ai: {
      description:
        "Расписание космических рейсов с фильтром по направлению и раскрывающимися карточками.",
      usage: "Секция #flights для перехода с обложки.",
      capabilities: ["Изменение заголовка расписания"],
      guidelines: ["Маршруты, даты и фильтры заданы в компоненте."],
    },
    props: { title: field.text({ label: "Заголовок", default: "Расписание рейсов" }) },
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "orbitQuiz",
    name: "Орбита · Тест",
    component: TestFlight,
    ai: {
      description: "Тест из трёх вопросов, который подбирает направление поездки.",
      usage: "Секция #quiz для перехода из навигации обложки.",
      capabilities: ["Изменение заголовка теста"],
      guidelines: ["Вопросы, варианты ответов и расчёт результата заданы в компоненте."],
    },
    props: { title: field.text({ label: "Заголовок", default: "Куда вам лететь?" }) },
    createQubixNode: createSectionQubixNodeDefaults,
  }),
]);
