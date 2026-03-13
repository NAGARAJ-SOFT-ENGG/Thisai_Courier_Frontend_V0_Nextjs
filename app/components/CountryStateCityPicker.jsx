// import { useState, useEffect } from "react";
// import Select from "react-select";
// import { Country, State, City } from "country-state-city";

// export const CountryStateCityPicker = ({
//   value,
//   onChange,
//   render,
//   countryValue,
//   stateValue,
//   error = false,
//   req = false,
// }) => {
//   const [countryOptions, setCountryOptions] = useState([]);
//   const [stateOptions, setStateOptions] = useState([]);
//   const [cityOptions, setCityOptions] = useState([]);
//   const [isFocused, setIsFocused] = useState(false);

//   // Load countries on mount
//   useEffect(() => {
//     const countries = Country.getAllCountries();
//     const countryList = countries.map((c) => ({
//       label: c.name,
//       value: c.isoCode,
//     }));
//     setCountryOptions(countryList);

//     // Default to US if none provided
//     if (!countryValue) {
//       const us = countryList.find((c) => c.value === "US");
//       if (us) {
//         onChange({
//           country: { code: us.value, name: us.label },
//           state: { code: "", name: "" },
//           city: "",
//         });
//       }
//     }
//   }, []);

//   // Load states when country changes
//   useEffect(() => {
//     if (countryValue?.code) {
//       const states = State.getStatesOfCountry(countryValue.code);
//       const stateList = states.map((s) => ({
//         label: s.name,
//         value: s.isoCode,
//       }));
//       setStateOptions(stateList);
//     } else {
//       setStateOptions([]);
//     }
//   }, [countryValue]);

//   // Load cities when state changes
//   useEffect(() => {
//     if (countryValue?.code && stateValue?.code) {
//       const cities = City.getCitiesOfState(countryValue.code, stateValue.code);
//       const cityList = cities.map((c) => ({
//         label: c.name,
//         value: c.name,
//       }));
//       setCityOptions(cityList);
//     } else {
//       setCityOptions([]);
//     }
//   }, [countryValue, stateValue]);

//   // Handle selection change
//   const handleSelectChange = (selectedOption, { name }) => {
//     if (name === "country") {
//       onChange({
//         country: {
//           code: selectedOption?.value || "",
//           name: selectedOption?.label || "",
//         },
//         state: { code: "", name: "" },
//         city: "",
//       });
//     } else if (name === "state") {
//       onChange({
//         state: {
//           code: selectedOption?.value || "",
//           name: selectedOption?.label || "",
//         },
//         city: "",
//       });
//     } else if (name === "city") {
//       onChange({
//         city: selectedOption?.value || "",
//       });
//     }
//   };

//   // Determine selected option
//   let selectedOption = null;
//   if (render === "country" && value && countryOptions.length > 0) {
//     selectedOption = countryOptions.find(
//       (c) =>
//           String(c.value).toLowerCase() === String(value?.code || value).toLowerCase()
//     );
//   } else if (render === "state" && value && stateOptions.length > 0) {
//     selectedOption = stateOptions.find(
//       (s) =>
//         String(s.value).toLowerCase() === String(value?.code || value).toLowerCase()
//     );
//   } else if (render === "city" && value && cityOptions.length > 0) {
//     selectedOption = cityOptions.find(
//       (c) =>
//         String(c.value).toLowerCase() === String(value).toLowerCase()
//     );
//   }

//   const label = render.charAt(0).toUpperCase() + render.slice(1);

//   // Floating label styles
//   const floatLabelClass =
//     "absolute left-4 text-sm font-Mono text-gray-500 transition-all duration-200 transform origin-top-left bg-neutral-50 px-1 z-10 pointer-events-none";
//   const floatLabelWhen =
//     isFocused || selectedOption ? "-translate-y-3 scale-90 top-1" : "top-4";

//   const customStyles = {
//     control: (provided, state) => ({
//       ...provided,
//       backgroundColor: "#FAFAFA",
//       borderRadius: "0.75rem",
//       minHeight: "38px",
//       border: error
//         ? "1px solid #EF4444"
//         : state.isFocused
//         ? "1px solid #074E73"
//         : "1px solid #D1D5DB",
//       boxShadow: "none",
//       "&:hover": {
//         borderColor: state.isFocused ? "#074E73" : "#9CA3AF",
//       },
//     }),
//     valueContainer: (provided) => ({
//       ...provided,
//       padding: "0.5rem 1rem 0.5rem",
//     }),
//     placeholder: () => ({
//       display: "none",
//     }),
//     singleValue: (provided) => ({
//       ...provided,
//       color: "#1F2937",
//       fontSize: "0.75rem",
//     }),
//     input: (provided) => ({
//       ...provided,
//       color: "#1F2937",
//       fontSize: "0.75rem",
//     }),
//     menu: (provided) => ({
//       ...provided,
//       zIndex: 9999,
//     }),
//     menuPortal: (base) => ({ ...base, zIndex: 9999 }),
//   };

//   return (
//     <div className="relative w-full">
//       {(render === "country" || render === "state" || render === "city") && (
//         <>
//           <Select
//             name={render}
//             options={
//               render === "country"
//                 ? countryOptions
//                 : render === "state"
//                 ? stateOptions
//                 : cityOptions
//             }
//             value={selectedOption}
//             onChange={handleSelectChange}
//             onFocus={() => setIsFocused(true)}
//             onBlur={() => setIsFocused(false)}
//             isDisabled={
//               render === "state"
//                 ? !stateOptions.length
//                 : render === "city"
//                 ? !cityOptions.length
//                 : false
//             }
//             placeholder=" "
//             classNamePrefix="react-select"
//             menuPortalTarget={
//               typeof window !== "undefined" ? document.body : null
//             }
//             menuPosition="fixed"
//             styles={customStyles}
//           />
//           <label
//             htmlFor={render}
//             className={`${floatLabelClass} ${floatLabelWhen}`}
//           >
//             {label}
//             {req && <span className="text-red-500 ml-1">*</span>}
//           </label>
//         </>
//       )}
//     </div>
//   );
// };


import { useState, useEffect } from "react";
import Select from "react-select";
import { Country, State, City } from "country-state-city";

export const CountryStateCityPicker = ({
  value,
  onChange,
  render,
  countryValue, // This prop now expects a string (ISO code)
  stateValue,   // This prop now expects a string (ISO code)
  error = false,
  req = false,
}) => {
  const [countryOptions, setCountryOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);
  const [cityOptions, setCityOptions] = useState([]);
  const [isFocused, setIsFocused] = useState(false);

  // Load countries on mount
  useEffect(() => {
    const countries = Country.getAllCountries();
    const countryList = countries.map((c) => ({
      label: c.name,
      value: c.isoCode,
    }));
    setCountryOptions(countryList);

    // Default to US if none provided
    if (!countryValue && render === "country") { // Only default if this is the country picker and no value is provided
      const us = countryList.find((c) => c.value === "US");
      if (us) {
        onChange({ // Use the new string-based onChange format
          countryCode: us.value,
          stateCode: "",
          city: "",
        });
      }
    }
  }, []);

  // Load states when country changes
  useEffect(() => {
    if (countryValue) { // Expecting countryValue to be the ISO code string
      const states = State.getStatesOfCountry(countryValue);
      const stateList = states.map((s) => ({
        label: s.name,
        value: s.isoCode,
      }));
      setStateOptions(stateList);
    } else {
      setStateOptions([]);
    }
  }, [countryValue]);

  // Load cities when state changes
  useEffect(() => {
    if (countryValue && stateValue) { // Expecting stateValue to be the ISO code string
      const cities = City.getCitiesOfState(countryValue, stateValue);
      const cityList = cities.map((c) => ({
        label: c.name,
        value: c.name,
      }));
      setCityOptions(cityList);
    } else {
      setCityOptions([]);
    }
  }, [countryValue, stateValue]);

  // Handle selection change
  const handleSelectChange = (selectedOption, { name }) => {
    if (name === "country") {
      onChange({ // Return string codes
        countryCode: selectedOption?.value || "",
        stateCode: "",
        city: "",
      });
    } else if (name === "state") {
      onChange({ // Return string codes
        countryCode: countryValue, // Keep current country code
        stateCode: selectedOption?.value || "",
        city: "",
      });
    } else if (name === "city") {
      onChange({ // Return string codes
        countryCode: countryValue, // Keep current country code
        stateCode: stateValue,     // Keep current state code
        city: selectedOption?.value || "",
      });
    }
  };

  // Determine selected option
  let selectedOption = null;
  if (render === "country" && value && countryOptions.length > 0) {
    selectedOption = countryOptions.find(
      (c) =>
          String(c.value).toLowerCase() === String(value).toLowerCase() // Compare directly with string value
    );
  } else if (render === "state" && value && stateOptions.length > 0) {
    selectedOption = stateOptions.find(
      (s) =>
        String(s.value).toLowerCase() === String(value).toLowerCase() // Compare directly with string value
    );
  } else if (render === "city" && value && cityOptions.length > 0) {
    selectedOption = cityOptions.find(
      (c) =>
        String(c.value).toLowerCase() === String(value).toLowerCase()
    );
  }

  const label = render.charAt(0).toUpperCase() + render.slice(1);

  // Floating label styles
  const floatLabelClass =
    "absolute left-4 text-sm font-Mono text-gray-500 transition-all duration-200 transform origin-top-left bg-neutral-50 px-1 z-10 pointer-events-none";
  const floatLabelWhen =
    isFocused || selectedOption ? "-translate-y-3 scale-90 top-1" : "top-4";

  const customStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: "#FAFAFA",
      borderRadius: "0.75rem",
      minHeight: "38px",
      border: error
        ? "1px solid #EF4444"
        : state.isFocused
        ? "1px solid #074E73"
        : "1px solid #D1D5DB",
      boxShadow: "none",
      "&:hover": {
        borderColor: state.isFocused ? "#074E73" : "#9CA3AF",
      },
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: "0.5rem 1rem 0.5rem",
    }),
    placeholder: () => ({
      display: "none",
    }),
    singleValue: (provided) => ({
      ...provided,
      color: "#1F2937",
      fontSize: "0.75rem",
    }),
    input: (provided) => ({
      ...provided,
      color: "#1F2937",
      fontSize: "0.75rem",
    }),
    menu: (provided) => ({
      ...provided,
      zIndex: 9999,
    }),
    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  };

  return (
    <div className="relative w-full">
      {(render === "country" || render === "state" || render === "city") && (
        <>
          <Select
            name={render}
            options={
              render === "country"
                ? countryOptions
                : render === "state"
                ? stateOptions
                : cityOptions
            }
            value={selectedOption}
            onChange={handleSelectChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            isDisabled={
              render === "state"
                ? !stateOptions.length
                : render === "city"
                ? !cityOptions.length
                : false
            }
            placeholder=" "
            classNamePrefix="react-select"
            menuPortalTarget={
              typeof window !== "undefined" ? document.body : null
            }
            menuPosition="fixed"
            styles={customStyles}
          />
          <label
            htmlFor={render}
            className={`${floatLabelClass} ${floatLabelWhen}`}
          >
            {label}
            {req && <span className="text-red-500 ml-1">*</span>}
          </label>
        </>
      )}
    </div>
  );
};
