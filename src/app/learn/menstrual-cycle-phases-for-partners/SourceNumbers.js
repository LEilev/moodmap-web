import science from "./CycleScience.module.css";

// Expand ranges into links so every numbered source can be reached directly.
export default function SourceNumbers({ value }) {
  const numbers = value.split(/,\s*/).flatMap((part) => {
    const [start, end = start] = part.split(/[–-]/).map(Number);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  });
  return <sup className={science.cite}>[{numbers.map((number, i) => (
    <span key={number}>{i > 0 ? ", " : ""}<a href={`#ref-${number}`} aria-label={`Scientific reference ${number}`}>{number}</a></span>
  ))}]</sup>;
}

