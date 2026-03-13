import React from "react";
import Select from "react-select";

/**
 * Reusable dropdown component built on top of react-select
 */
export default function Dropdown({
  name,
  value,
  onChange,
  options = [],
  isDisabled = false,
  placeholder = "Select...",
  isClearable = false,
}) {
  const selectedOption = options.find((opt) => opt.value === value) || null;

  return (
    <Select
      name={name}
      value={selectedOption}
      onChange={(selected) => {
        // Normalize onChange to work like native inputs
        onChange({
          target: {
            name,
            value: selected?.value || ""
          }
        });
      }}
      options={options}
      isDisabled={isDisabled}
      isClearable={isClearable}
      placeholder={placeholder}
      classNamePrefix="custom-select"
      styles={{
        control: (provided, state) => ({
          ...provided,
          backgroundColor: "#FAFAFA",
          borderRadius: "12px",
          fontSize: "0.900rem",
          fontFamily: "monospace",
          color: "#374151",
          padding: "4px 4px",
           border: state.isFocused
      ? "1px solid #074E73"         // Tailwind: focus:border-primary
      : "1px solid #e0e0e0", 
        }),
        
        singleValue: (provided) => ({
          ...provided,
          color: "#374151", // text-gray-700
        }),
        placeholder: (provided) => ({
          ...provided,
          color: "#4B5563",
        }),
        menu: (provided) => ({
          ...provided,
          zIndex: 9999,
        }),
      }}
    />
  );
}
