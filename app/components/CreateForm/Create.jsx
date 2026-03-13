// for seperate create form
import React, { useState } from "react";
import { FaTimesCircle, FaCaretDown } from "react-icons/fa";
import { API_BASE } from "@/utils/config";
import Input from "@/components/common/Input";
import Dropdown from "@/components/common/Dropdown";
import Button from "@/components/common/Button";
import {getRequiredFields} from "@/utils/getRequiredFieldUtil";
import { Country, State } from "country-state-city";
import { CountryStateCityPicker } from "@/components/CountryStateCityPicker";
 
const fieldValidators = {
  customer_name: {
    pattern: /^[^0-9]*$/,
    message: "Name cannot contain numbers",
  },
  agent_name: {
    pattern: /^[^0-9]*$/,
    message: "Name cannot contain numbers",
  },
  carrier_name: {
    pattern: /^[^0-9]*$/,
    message: "Name cannot contain numbers",
  },
  customer_email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Invalid email format",
  },
  agent_email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Invalid email format",
  },
  carrier_email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: "Invalid email format",
  },
  customer_mobile: {
    pattern: /^[0-9]{10}$/,
    message: "Mobile number must be 10 digits",
  },
  agent_mobile: {
    pattern: /^[0-9]{10}$/,
    message: "Mobile number must be 10 digits",
  },
  carrier_mobile: {
    pattern: /^[0-9]{10}$/,
    message: "Mobile number must be 10 digits",
  },
  customer_pincode: {
    pattern: /^[0-9]{5,6}$/,
    message: "Pincode must be 5 or 6 digits",
  },
  agent_pincode: {
    pattern: /^[0-9]{5,6}$/,
    message: "Pincode must be 5 or 6 digits",
  },
  carrier_pincode: {
    pattern: /^[0-9]{5,6}$/,
    message: "Pincode must be 5 or 6 digits",
  },
};

const entityConfigs = {
  customer: {
    title: "Create Customer",
    endpoint: "/customers/createcustomer/",
    fields: {
      firstSet: [
        "customer_name", "customer_email", "customer_mobile",
        "customer_address", "customer_country", "customer_state", "customer_city",
        "customer_pincode", "customer_category", "password"
      ],
      thirdSet: ["tax_id", "license_number", "designation", "company_name"], // Shown only if Business is selected
    },
  },
  agent: {
    title: "Create Agent",
    endpoint: "/agents/createagent/",
    fields: [
      "agent_name", "agent_email", "agent_mobile", "agent_address",
      "agent_country", "agent_state", "agent_city", "agent_pincode",
      "agent_category", "agent_businessname", "tax_id", "password"
    ],
  },
  carrier: {
    title: "Create Carrier",
    endpoint: "/carriers/createcarrier/",
    fields: [
      "carrier_name", "carrier_email", "carrier_mobile", "carrier_address",
      "carrier_country", "carrier_state", "carrier_city", "carrier_pincode",
      "account_name", "account_number"
    ],
  },
};

const fieldLabels = {
  customer_name: "Name",
  agent_name: "Name",
  carrier_name: "Name",
  customer_email: "Email",
  agent_email: "Email",
  carrier_email: "Email",
  customer_mobile: "Mobile",
  agent_mobile: "Mobile",
  carrier_mobile: "Mobile",
  customer_address: "Address",
  agent_address: "Address",
  carrier_address: "Address",
  customer_city: "City",
  agent_city: "City",
  carrier_city: "City",
  customer_state: "State",
  agent_state: "State",
  carrier_state: "State",
  customer_pincode: "Pincode",
  agent_pincode: "Pincode",
  carrier_pincode: "Pincode",
  customer_country: "Country",
  agent_country: "Country",
  carrier_country: "Country",
  // customer_geolocation: "Geolocation",
  customer_category: "Category",
  agent_category: "Category",
  agent_businessname: "Business Name",
  tax_id: "Tax ID",
  license_number: "License Number",
  designation: "Designation",
  company_name: "Company Name",
  account_name: "Account Name",
  account_number: "Account Number",
  password: "Password",

};

export default function EntityForm({ entityType, onClose }) {
  const config = entityConfigs[entityType] || {};
  const userData = JSON.parse(localStorage.getItem("userData") || "{}");
  const userRole = (userData.role || "").toLowerCase();

  const initialFormData = Array.isArray(config.fields)
    ? Object.fromEntries(config.fields.map((field) => [field, ""]))
    : {
        ...Object.fromEntries(
          [...(config.fields.firstSet || []), ...(config.fields.thirdSet || [])].map((field) => [field, ""])
        ),
        customer_personal: "",
      };

  const [formData, setFormData] = useState(initialFormData);
  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTypeSelection = (type) => {
    setFormData({ ...formData, customer_personal: type });
  };

  const handleLocationChange = (changes) => {
    const prefix = entityType;
    const updates = {};

    if (changes.country !== undefined) {
      updates[`${prefix}_country`] = changes.country.code;
      updates[`${prefix}_state`] = changes.state.code;
      updates[`${prefix}_city`] = changes.city;
    } else if (changes.state !== undefined) {
      updates[`${prefix}_state`] = changes.state.code;
      updates[`${prefix}_city`] = changes.city;
    } else if (changes.city !== undefined) {
      updates[`${prefix}_city`] = changes.city;
    }

    setFormData((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const categoryOptions = [
    { value: "tier_1", label: "Tier 1" },
    { value: "tier_2", label: "Tier 2" },
    { value: "tier_3", label: "Tier 3" },
  ];

  const validateForm = () => {
    const errors = {};
    let requiredFields = [...(config.fields?.firstSet || config.fields)];

    if (!["thisai", "associate"].includes(userRole)) {
      requiredFields = requiredFields.filter(
        (field) => field !== "customer_category" && field !== "agent_category"
      );
    }

    if (formData.customer_personal === "corporate") {
      requiredFields.push(...(config.fields?.thirdSet || []));
    }

    // Required field check
    requiredFields.forEach((field) => {
      if (!(entityType === "customer" && field === "customer_mobile") && !formData[field]?.trim()) {
        errors[field] = `${fieldLabels[field] || field} is required`;
      }
    });

    // Regex validation
    for (const [field, validator] of Object.entries(fieldValidators)) {
      const value = formData[field];
      if (value && !validator.pattern.test(value)) {
        errors[field] = validator.message;
      }
    }

    // Password check
    const hasPasswordField = Array.isArray(config.fields)
      ? config.fields.includes("password")
      : config.fields?.firstSet?.includes("password");

    if (hasPasswordField) {
      if (!formData.password || formData.password.length < 4 || formData.password.length > 6) {
        errors.password = "Password must be between 4 and 6 characters long";
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const authToken = localStorage.getItem("authToken");
    if (!authToken || !userData) {
      alert("Please log in first");
      return;
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    
    const transformedData = { ...formData };

    // Transform location codes to names for the payload
    const countryCode = transformedData[`${entityType}_country`];
    if (countryCode) {
        const countryData = Country.getCountryByCode(countryCode);
        transformedData[`${entityType}_country`] = countryData ? countryData.name : countryCode;
    }

    const stateCode = transformedData[`${entityType}_state`];
    if (stateCode && countryCode) {
        const stateData = State.getStateByCodeAndCountry(stateCode, countryCode);
        transformedData[`${entityType}_state`] = stateData ? stateData.name : stateCode;
    }

    const payload = {
      ...transformedData,
      created_by: userData.email,
      created_by_id: userData.id,
      updated_by: userData.role,
      updated_by_id: userData.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (!["thisai", "associate"].includes(userRole)) {
      delete payload.customer_category;
      delete payload.agent_category;
    }

    if (entityType === "customer") {
      payload.customer_type = formData.customer_personal === "corporate" ? "corporate" : "individual";
      delete payload.customer_personal;
    }

    try {
      const res = await fetch(`${API_BASE}${config.endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.detail || "Error creating entity");
        return;
      }

      setSuccessMessage(`Successfully created ${entityType}`);
      setFormData(initialFormData);
      onClose(); // Close the overlay on success
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    }
  };

const renderField = (field) => {
  const requiredFields = getRequiredFields(config, formData, userRole);
  const isRequired = requiredFields.includes(field);
  const error = formErrors[field];

  // Skip category field if not allowed
  if (field.includes("category") && !["thisai", "associate", "agent"].includes(userRole)) {
    return null;
  }

  // Render dropdown for category
  if (field.includes("category")) {
    return (
      <Dropdown
        key={field}
        name={field}
        value={formData[field]}
        onChange={handleChange}
        options={categoryOptions}
        placeholder="Select Category"
      />
    );
  }

  // Render Country/State/City Pickers
  const prefix = entityType;
  if (
    field === `${prefix}_country` ||
    field === `${prefix}_state` ||
    field === `${prefix}_city`
  ) {
    const renderType = field.substring(prefix.length + 1);
    return (
      <div key={field}>
        <CountryStateCityPicker
          render={renderType}
          value={formData[field]}
          onChange={handleLocationChange}
          countryValue={{ code: formData[`${prefix}_country`] }}
          stateValue={{ code: formData[`${prefix}_state`] }}
          req={isRequired}
          error={!!error}
        />
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div key={field}>
      <Input
        name={field}
        type={
          field === "password"
            ? "password"
            : field.includes("mobile") || field.includes("pincode") || field.includes("account_number")
            ? "number"
            : "text"
        }
        label={fieldLabels[field]}
        value={formData[field]}
        onChange={handleChange}
        req={isRequired}  // ✅ Use required flag
        error={!!error}
      />
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};




  return (
    <div className="fixed top-0 right-0 h-full w-[650px] bg-white rounded-md shadow-lg p-8 overflow-y-auto z-50">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-semibold">{config.title}</h2>
        <FaTimesCircle onClick={onClose} className="text-xl text-[#074E73] cursor-pointer" />
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-2 gap-4">
          {(Array.isArray(config.fields) ? config.fields : config.fields.firstSet).map(renderField)}
        </div>

{!Array.isArray(config.fields) && (
  <>
    <div className="mt-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>

      <div className="flex gap-4">
        {["individual", "corporate"].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleTypeSelection(type)}
            className={`px-6 py-2 rounded-xl transition-all bg-neutral-50 text-gray-700 border-2 placeholder-[#AABOBA] font-Mono text-xs
              ${formData.customer_personal === type
                ? "border-blue-500 text-[#AABOBA]"
                : "border-transparent"
              }`}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>
    </div>

    {formData.customer_personal === "corporate" && (
      <div className="grid grid-cols-2 gap-4 mt-4">
        {(config.fields.thirdSet || []).map(renderField)}
      </div>
    )}
  </>
)}
        <div className="flex justify-center mt-8">
          <Button type="submit">
            Create
          </Button>
        </div>

        {successMessage && (
          <p className="mt-6 text-green-600 text-center text-sm">{successMessage}</p>
        )}
      </form>
    </div>
  );
}
