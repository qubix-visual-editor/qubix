import { useState } from "react";
import "./Quiz.css";

const destinations = {
  Луна: "Вам хочется сменить обстановку, но оставить дом в поле зрения. Из лунной обсерватории можно разглядеть даже очертания родного материка.",
  Марс: "Ваш идеальный отпуск начинается там, где кончается асфальт. На Марсе вас ждёт поездка на ровере вдоль каньонов долины Маринер.",
  Титан:
    "Вас тянет за пределы знакомого мира. На Титане вы увидите, как под оранжевым небом к берегу подступает жидкий метан.",
};

type Destination = keyof typeof destinations;

const questions: { prompt: string; answers: [Destination, string][] }[] = [
  {
    prompt: "Сколько времени у вас на отпуск?",
    answers: [
      ["Луна", "До понедельника"],
      ["Марс", "Весь сезон свободен"],
      ["Титан", "Обратный билет пока не нужен"],
    ],
  },
  {
    prompt: "Что положите в ручную кладь?",
    answers: [
      ["Титан", "Набор для сбора проб"],
      ["Луна", "Телеобъектив для съёмки Земли"],
      ["Марс", "Карту с пометками первого экипажа"],
    ],
  },
  {
    prompt: "Какой вид за иллюминатором вам ближе?",
    answers: [
      ["Марс", "Красные дюны и потухшие вулканы"],
      ["Титан", "Озёра в густой оранжевой дымке"],
      ["Луна", "Серебряные кратеры и голубая Земля"],
    ],
  },
];

export function Quiz({ title }: { title: string }) {
  const [votes, setVotes] = useState<Destination[]>([]);
  const question = questions[votes.length];
  // The preferred view breaks a three-way tie.
  const result = votes.find((vote, index) => votes.indexOf(vote) !== index) ?? votes.at(-1);

  return (
    <section id="quiz" className="orbita-quiz">
      <div className="orbita-quiz__layout">
        <div>
          <span className="orbita-quiz__label">✳ Тест для пассажиров</span>
          <h2 data-editable-text="title">{title}</h2>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {question ? (
            <>
              <span className="orbita-quiz__label">
                Вопрос 0{votes.length + 1} / 0{questions.length}
              </span>
              <h3>{question.prompt}</h3>
              {question.answers.map(([destination, label], index) => (
                <button type="button" key={index} onClick={() => setVotes([...votes, destination])}>
                  <span aria-hidden="true">0{index + 1}</span>
                  {label}
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </>
          ) : (
            result && (
              <>
                <span className="orbita-quiz__label">Ваше направление</span>
                <h3>{result}</h3>
                <p>{destinations[result]}</p>
                <button type="button" onClick={() => setVotes([])}>
                  <span aria-hidden="true">↺</span>
                  Пройти ещё раз
                </button>
              </>
            )
          )}
        </div>
      </div>
    </section>
  );
}
