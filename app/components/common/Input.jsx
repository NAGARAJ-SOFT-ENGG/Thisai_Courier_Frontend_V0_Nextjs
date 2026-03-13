import React, { useState } from "react";

export default function Input({
  name,
  label,
  value,
  onChange,
  disabled = false,
  type = "text",
  placeholder = "",
  error = false,
  req = false,
}) {
  const [isFocused, setIsFocused] = useState(false);

  const baseInputClass =
    "block w-full appearance-none bg-neutral-50 px-4 pt-4 pb-2 text-sm text-gray-800 rounded-xl focus:outline-none focus:ring-primary focus:border-primary peer";

  const borderClass = error
    ? "border border-red-500"
    : "border border-gray-300";

  const disabledClass = disabled ? "opacity-50 cursor-not-allowed" : "";

  const floatLabelClass =
    "absolute left-4 text-sm font-Mono text-gray-500 transition-all duration-200 transform origin-top-left bg-neutral-50 px-1";
  const floatLabelWhen =
    isFocused || value ? "-translate-y-3 scale-90 top-1" : "top-4";

  return (
    <div className="relative w-full">
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder=" "
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`${baseInputClass} ${borderClass} ${disabledClass}`}
      />
      {label && (
        <label
          htmlFor={name}
          className={`${floatLabelClass} ${floatLabelWhen}`}
        >
          {label}
          {req && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
    </div>
  );
}
