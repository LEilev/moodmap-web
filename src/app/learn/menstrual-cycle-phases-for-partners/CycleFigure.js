import Image from "next/image";
import { FIGURES, COCKTAIL_DATA } from "./figureData";
import science from "./CycleScience.module.css";

const HORMONES = ["Estradiol", "Progesterone", "LH"];

function HormoneData() {
  return (
    <>
      <div className={science.cocktailCards} aria-label="Measured subphase medians">
        {COCKTAIL_DATA.map(({ phase, description, n, values }) => (
          <div className={science.cocktailCard} key={phase}>
            <strong>{phase}</strong>
            <p className={science.cardNote}>{description}</p>
            <dl>{HORMONES.map((name, index) => (
              <div key={name}><dt>{name}</dt><dd>{values[index]}</dd></div>
            ))}</dl>
            <span className={science.cardNote}>{n}</span>
          </div>
        ))}
      </div>
      <details className={science.dataDetails}>
        <summary>Show study data and 5th–95th percentiles</summary>
        <div className={science.dataScroll} role="region" aria-label="Hormone study data table" tabIndex={0}>
          <table className={science.dataTable}>
            <thead><tr><th scope="col">Study bin</th><th scope="col">Estradiol (pmol/L)</th><th scope="col">Progesterone (nmol/L)</th><th scope="col">LH (IU/L)</th></tr></thead>
            <tbody>
              {COCKTAIL_DATA.map(({ phase, n, values, ranges }) => (
                <tr key={phase}>
                  <th scope="row">{phase}<small>{n}</small></th>
                  {values.map((value, index) => <td key={HORMONES[index]}>{value.split(" ")[0]}<small>{ranges[index]}</small></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Median (5th–95th percentile) of the study distribution. Not a universal clinical reference interval; assay-specific. Source: <a href="#ref-3">Anckaert et al. (2021), Table 1</a>.</p>
      </details>
    </>
  );
}

export default function CycleFigure({ name }) {
  const figure = FIGURES[name];
  const cocktail = name === "cocktail";
  return (
    <figure className={science.figure} data-cycle-figure={name}>
      <div className={cocktail ? science.cocktailDiagram : science.diagram} role="region" aria-label={figure.title} tabIndex={0}>
        <Image src={`/illustrations/cycle-phases/${name}.svg`} alt={figure.alt} width={figure.width} height={figure.height} unoptimized className={science.diagramImage} />
      </div>
      {cocktail && <HormoneData />}
      <figcaption>{figure.caption}</figcaption>
    </figure>
  );
}
