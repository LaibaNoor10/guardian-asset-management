export function FormFields({ fields, formValues, handleChange }) {
  //Dynamic Form Rendering
  //foreach(var field in definition.fields)
  //{
  //  CreateInput(field);
  //}
  return fields.map((field) => (
    <label
      className="asset-modal-field"
      htmlFor={`asset-${field.name}`}
      key={field.name}>
      <span>{field.label}</span>
      {field.type === "select" ? (
        //creates dropdown
        <select
          id={`asset-${field.name}`}
          name={field.name}
          value={formValues[field.name] ?? ""}
          onChange={handleChange}
          required={field.required}>
          {field.options
            .filter(
              (option) =>
                option !== "Repaired" ||
                formValues.device_State === "Under Repair",
            )
            .map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
        </select>
      ) : field.type === "textarea" ? (
        //creates textarea
        <textarea
          id={`asset-${field.name}`}
          name={field.name}
          value={formValues[field.name] ?? ""}
          onChange={handleChange}
          required={field.required}
        />
      ) : (
        <input
          id={`asset-${field.name}`}
          name={field.name}
          //if type not supplied: "text", otherwise: number, date
          type={field.type || "text"}
          //react controls input values [e.g. formValues.assetNumber goes into textbox]
          value={formValues[field.name] ?? ""}
          //update state -> state updates UI -> this is called CONTROLLED FORM.
          onChange={handleChange}
          readOnly={field.readOnly}
          required={field.required}
          step={field.step}
          min={field.min}
        />
      )}
    </label>
  ));
}
