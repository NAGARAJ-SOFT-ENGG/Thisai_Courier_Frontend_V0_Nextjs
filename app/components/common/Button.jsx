import React from "react";

export default function Button({
  onClick,
  disabled = false,
  selected = false,
  children,
  className = "",
  type = "button",
}) {
  const baseClasses = 'btn';

  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : "";
  const selectedClasses = selected ? "ring-2 ring-blue-500" : "";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${disabledClasses} ${selectedClasses} ${className}`}
    >
      {children}
    </button>
  );
}
