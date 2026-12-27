import { defineBlock, defineCatalog } from "@qubix-editor/editor/runtime";
import { field } from "@qubix-editor/editor/schema";
import { Orbit, Schedule, TestFlight } from "./Orbit";

import { createSectionQubixNodeDefaults } from "./utils/sectionDefaults";

export const customQubixNodesCatalog = defineCatalog([
  defineBlock({
    type: "orbitHero",
    name: "Орбита · Обложка",
    component: Orbit,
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
    props: { title: field.text({ label: "Заголовок", default: "Расписание рейсов" }) },
    createQubixNode: createSectionQubixNodeDefaults,
  }),
  defineBlock({
    type: "orbitQuiz",
    name: "Орбита · Тест",
    component: TestFlight,
    props: { title: field.text({ label: "Заголовок", default: "Куда вам лететь?" }) },
    createQubixNode: createSectionQubixNodeDefaults,
  }),
]);
