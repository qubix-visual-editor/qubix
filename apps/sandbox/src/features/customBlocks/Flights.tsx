import { useId, useState } from "react";
import "./Flights.css";

const routes = [
  {
    code: "OR-01",
    name: "Титан",
    date: "12 июня 2084",
    duration: "18 дней",
    detail:
      "Пройдём над кольцами Сатурна и спустимся сквозь оранжевые облака Титана. На рассвете отправимся на дирижабле к берегам моря Кракена.",
  },
  {
    code: "OR-02",
    name: "Марс",
    date: "24 июля 2084",
    duration: "9 дней",
    detail:
      "Пересечём долины Маринер на марсоходе и встретим голубой закат у подножия вулкана Олимп. На обратном пути облетим Фобос.",
  },
  {
    code: "OR-03",
    name: "Луна",
    date: "8 августа 2084",
    duration: "3 дня",
    detail:
      "После посадки в Море Спокойствия примерим скафандры и выйдем на прогулку. С лунной орбиты увидим восход Земли.",
  },
];

export function Flights({ title }: { title: string }) {
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState("");
  const id = useId();

  return (
    <section className="orbita-flights" id="flights">
      <div className="of-wrap">
        <div className="of-header">
          <h2 data-editable-text="title">{title}</h2>
          <div className="of-filters" role="group" aria-label="Направление">
            {["", ...routes.map((route) => route.name)].map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={filter === name}
                onClick={() => {
                  if (filter !== name) {
                    setFilter(name);
                    setOpen("");
                  }
                }}
              >
                {name || "Все"}
              </button>
            ))}
          </div>
        </div>
        {routes
          .filter((route) => !filter || route.name === filter)
          .map((route) => {
            const expanded = open === route.code;
            const panelId = id + route.code;

            return (
              <div className="of-row" key={route.code}>
                <button
                  className="of-route"
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpen(expanded ? "" : route.code)}
                >
                  <span className="of-code">{route.code}</span>
                  <span className="of-name">
                    <i aria-hidden="true" data-body={route.code} />
                    {route.name}
                  </span>
                  <span className="of-date">{route.date}</span>
                  <span className="of-duration">{route.duration}</span>
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 32 32"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M5 16H27" />
                    {!expanded && <path d="M16 5V27" />}
                  </svg>
                </button>
                <p id={panelId} hidden={!expanded}>
                  {route.detail}
                </p>
              </div>
            );
          })}
      </div>
    </section>
  );
}
