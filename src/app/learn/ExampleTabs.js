import { Fragment } from "react";
import ui from "./ExampleTabs.module.css";

// Native radios keep all examples in the HTML and work before hydration.
export default function ExampleTabs({ id, label, options, initial = 0 }) {
  return (
    <fieldset className={ui.tabs} data-example-tabs={id}>
      <legend className="sr-only">{label}</legend>
      {options.map(({ label: name, content }, index) => {
        const panel = id + "-panel-" + index;
        return (
          <Fragment key={name}>
            <label className={ui.choice}>
              <input type="radio" name={id} value={index} defaultChecked={index === initial} aria-controls={panel} />
              {name}
            </label>
            <div id={panel} className={ui.panel}>{content}</div>
          </Fragment>
        );
      })}
    </fieldset>
  );
}
