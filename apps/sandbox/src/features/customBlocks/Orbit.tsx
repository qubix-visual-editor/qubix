import { ArrowDown, ArrowUpRight, Orbit as Logo } from "lucide-react";
import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { Flights } from "./Flights";
import { Quiz } from "./Quiz";
import "./Orbit.css";

type Section = {
  title: string;
  layout?: DeviceLayout;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
};
function root(type: string, { layout, className, onClick }: Section) {
  return { ...getQubixRootProps(layout, { type }), className, onClick };
}
export function Schedule(props: Section) {
  return (
    <div {...root("orbitFlights", props)}>
      <Flights title={props.title} />
    </div>
  );
}
export function TestFlight(props: Section) {
  return (
    <div {...root("orbitQuiz", props)}>
      <Quiz title={props.title} />
    </div>
  );
}
export function Orbit(
  props: Section & { description: string; destination: string; image: string },
) {
  return (
    <div {...root("orbitHero", props)}>
      <div className="orbit-cover">
        <header>
          <strong>
            <Logo size={36} strokeWidth={2.2} />
            Орбита
          </strong>
          <nav>
            <a href="#flights">Расписание</a>
            <a href="#quiz">
              Куда лететь? <ArrowUpRight size={17} />
            </a>
          </nav>
        </header>
        <div className="orbit-grid">
          <div>
            <small>
              <i /> Сезон 2084
            </small>
            <h1>
              <span data-editable-text="title">{props.title}</span>{" "}
              <em data-editable-text="destination">{props.destination}</em>
            </h1>
            <p data-editable-text="description">{props.description}</p>
            <a className="orbit-go" href="#flights">
              Выбрать рейс <ArrowDown size={20} />
            </a>
          </div>
          <figure>
            <img src={props.image} alt="Сатурн над горами Титана" />
            <figcaption>
              <span>OR–01 / ТИТАН</span>
              <span>♄ &nbsp; СИСТЕМА САТУРНА</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
