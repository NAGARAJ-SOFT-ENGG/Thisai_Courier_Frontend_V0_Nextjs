import React, { useState, useEffect } from "react";
import { FaTimesCircle, FaCaretDown } from "react-icons/fa";
import { API_BASE } from "@/utils/config";
import Input from "../common/Input";
import Dropdown from "../common/Dropdown";
import Button from "../common/Button";
import { CountryStateCityPicker } from "../CountryStateCityPicker";
import { Country, State } from "country-state-city";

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
  customer_category: "Category",
  agent_category: "Category",
  agent_businessname: "Business Name",
  tax_id: "Tax ID",
  license_number: "License Number",
  designation: "Designation",
  company_name: "Company Name",
};

const entityConfigs = {
  customer: {
    title: "Edit Customer",
    endpoint: "/customers/updatecustomer/",
    fields: {
      firstSet: [
        "customer_name", "customer_email", "customer_mobile",
        "customer_address", "customer_country", "customer_state", "customer_city",
        "customer_pincode", "customer_category"
      ],
      thirdSet: ["tax_id", "license_number", "designation", "company_name"],
    },
  },
  agent: {
    title: "Edit Agent",
    endpoint: "/agents/updateagent/",
    fields: {
      firstSet: [
        "agent_name", "agent_email", "agent_mobile", "agent_address",
        "agent_country", "agent_state", "agent_city", "agent_pincode",
        "agent_category", "agent_businessname", "tax_id"
      ],
    },
  },
  carrier: {
    title: "Edit Carrier",
    endpoint: "/carriers/updatecarrier/",
    fields: {
      firstSet: [
        "carrier_name", "carrier_email", "carrier_mobile", "carrier_address",
        "carrier_country", "carrier_state", "carrier_city", "carrier_pincode",
        "account_name",
        "account_number"
      ],
    },
  },
};

export default function EntityForm({ entityType, onClose, initialData, userRole }) {

  const config = entityConfigs[entityType] || {};

  const [formData, setFormData] = useState({});
  const [formChanged, setFormChanged] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fields = Array.isArray(config.fields)
      ? config.fields
      : [...(config.fields?.firstSet || []), ...(config.fields?.thirdSet || [])];

    const newFormData = {};
    fields.forEach(field => {
      const value = initialData?.[field] ?? "";
      if (field.endsWith('_country')) {
        const country = Country.getAllCountries().find(c => c.name === value || c.isoCode === value);
        newFormData[field] = country ? country.isoCode : value;
      } else if (field.endsWith('_state')) {
        const countryCode = newFormData[`${entityType}_country`];
        if (countryCode) {
          const state = State.getStatesOfCountry(countryCode).find(s => s.name === value || s.isoCode === value);
          newFormData[field] = state ? state.isoCode : value;
        } else {
          newFormData[field] = value;
        }
      } else if (field.includes('category') && value) {
        newFormData[field] = value.replace('tier_', 'Tier');
      } else {
        newFormData[field] = value;
      }
    });

    if (entityType === "customer") {
      newFormData.customer_personal =
        initialData?.designation || initialData?.tax_id || initialData?.company_name
          ? "business"
          : "personal";
    }

    setFormData(newFormData);
    setFormChanged(false); // Reset changed status on new data
  }, [initialData, entityType, config.fields]);



  const isFieldEditable = (field) => {
    const protectedFields = {
      customer: ['customer_email', 'customer_mobile'],
      agent: ['agent_email', 'agent_mobile'],
      carrier: ['carrier_email', 'carrier_mobile']
    }[entityType] || [];

    if (protectedFields.includes(field)) return false;

    const currentUserRole = userRole?.toLowerCase();

    // Admin can edit everything except protected fields
    if (currentUserRole === 'admin') return true;

    // Associate/thisai permissions
    if (currentUserRole === 'associate' || currentUserRole === 'thisai') {
      return true;
    }

    // Agent permissions
    if (currentUserRole === 'agent') {
      // For customer entities, agent can edit all except protected fields and category
      if (entityType === 'customer') {
        return !['customer_email', 'customer_mobile', 'customer_category'].includes(field);
      }

      // For agent's own profile
      if (entityType === 'agent') {
        return !['agent_email', 'agent_mobile', 'agent_category'].includes(field);
      }

      return false;
    }

    // Customer permissions
    if (currentUserRole === 'customer') {
      // Can only edit their own profile (customer entity)
      if (entityType === 'customer') {
        return !['customer_email', 'customer_mobile', 'customer_category'].includes(field);
      }
      return false;
    }

    return false;
  };

  const getFieldsToRender = () => {
    return Array.isArray(config.fields) ? config.fields : config.fields?.firstSet || [];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (isFieldEditable(name)) {
      setFormData(prev => {
        const updatedForm = { ...prev, [name]: value };

        // Check if any field has changed from initial
        const hasChanged = Object.keys(updatedForm).some((key) => {
          const initial = initialData[key]?.replace('tier_', 'Tier') ?? "";
          const current = updatedForm[key];
          return initial !== current;
        });

        setFormChanged(hasChanged);
        return updatedForm;
      });
    }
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

    setFormData((prev) => ({ ...prev, ...updates }));
    setFormChanged(true);
  };

  const handleTypeSelection = (type) => {
    if (!isFieldEditable('customer_personal')) return;

    const newForm = {
      ...formData,
      customer_personal: type,
      ...(type === "business" ? {
        tax_id: formData.tax_id || "",
        license_number: formData.license_number || "",
        designation: formData.designation || "",
        company_name: formData.company_name || ""
      } : {
        tax_id: "",
        license_number: "",
        designation: "",
        company_name: ""
      })
    };

    setFormData(newForm);

    // Check for form changes
    const hasChanged = Object.keys(newForm).some((key) => {
      const initial = initialData[key]?.replace('tier_', 'Tier') ?? "";
      const current = newForm[key];
      return initial !== current;
    });

    setFormChanged(hasChanged);
  };


  const handleClose = () => {
    setSuccessMessage("");
    setFormErrors({});
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setSuccessMessage("");

    try {
      const payload = {
        [`${entityType}_id`]: initialData[`${entityType}_id`],
        updated_by: localStorage.getItem('userEmail') || 'system'
      };

      // Include required emails
      if (entityType === 'customer') {
        payload.customer_email = initialData.customer_email;
      } else if (entityType === 'agent') {
        payload.agent_email = initialData.agent_email;
      } else if (entityType === 'carrier') {
        payload.carrier_email = initialData.carrier_email;
      }

      const categoryField = entityType !== 'carrier' ? `${entityType}_category` : null;
      const role = userRole?.toLowerCase();

      // Determine editable fields based on role
      if (role === 'associate' || role === 'thisai') {
        // Associates can edit all fields
        Object.keys(formData).forEach((field) => {
          if (isFieldEditable(field)) {
            const original = initialData[field] ?? "";
            const updated = formData[field] ?? "";

            if (original !== updated) {
              if (field.endsWith('_country')) {
                const countryData = Country.getCountryByCode(updated);
                payload[field] = countryData ? countryData.name : updated;
              } else if (field.endsWith('_state')) {
                const countryCode = formData[`${entityType}_country`];
                const stateData = State.getStateByCodeAndCountry(updated, countryCode);
                payload[field] = stateData ? stateData.name : updated;
              } else if (field.includes("category")) {
                payload[field] = updated.toLowerCase().replace("tier", "tier_");
              }
              else {
                payload[field] = updated;
              }
            }
          }
        });
      } else {
        // Other roles can only edit category field
        if (
          isFieldEditable(categoryField) &&
          formData[categoryField] !== initialData[categoryField]
        ) {
          payload[categoryField] = formData[categoryField]
            .toLowerCase()
            .replace("tier", "tier_");
        }
      }

      // Skip category validation for carriers
      if (entityType !== 'carrier') {
        if (isFieldEditable(categoryField) && !formData[categoryField]) {
          setFormErrors({ [categoryField]: "Please select a category" });
          return;
        }
      }


      const endpoint = `${API_BASE}${config.endpoint}`.replace(/\/$/, '');

      const response = await fetch(endpoint, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem('authToken')}`
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend error:", errorData);

        let message = "Update failed";

        if (Array.isArray(errorData.detail)) {
          message = errorData.detail.map(d => d.msg).join(", ");
        } else if (typeof errorData.detail === 'string') {
          message = errorData.detail;
        } else if (typeof errorData.message === 'string') {
          message = errorData.message;
        }

        throw new Error(message);
      }


      const updatedData = await response.json();
      setSuccessMessage(`${entityType.charAt(0).toUpperCase() + entityType.slice(1)} updated successfully!`);

      setTimeout(() => {
        handleClose();
      }, 2000);
    } catch (error) {
      console.error("Update error:", error);
      setFormErrors({ apiError: error.message || "Failed to update. Please try again." });
    }
  };

  const renderField = (field) => {
    const isEditable = isFieldEditable(field);
    const error = formErrors[field];

    if (field.includes("category")) {
      return (
        <Dropdown
          key={field}
          name={field}
          value={formData[field]}
          onChange={handleChange}
          options={[
            { value: "Tier1", label: "Tier 1" },
            { value: "Tier2", label: "Tier 2" },
            { value: "Tier3", label: "Tier 3" },
          ]}
          placeholder="Select Category"
          isDisabled={!isEditable}
        />
      );
    }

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
            req={false} // Assuming not all edit fields are required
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
            field.includes("mobile") || field.includes("pincode") || field.includes("account_number")
              ? "number"
              : "text"
          }
          label={fieldLabels[field]}
          value={formData[field] || ""}
          onChange={handleChange}
          disabled={!isEditable}
          error={!!error}
        />
        {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      </div>
    );
  };

  return (
    <div className="modal-overlay">
      <div className="fixed top-0 right-0 h-full w-[650px] bg-white rounded-md shadow-lg p-8 overflow-y-auto z-50">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-semibold">{config.title}</h2>
          <FaTimesCircle onClick={handleClose} className="text-xl text-[#074E73] cursor-pointer" />
        </div>

        <form onSubmit={handleSubmit}>
          {/* Error Message */}
          {formErrors.apiError && (
            <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
              {formErrors.apiError}
            </div>
          )}

          {/* Success Message - placed right after error message */}
          {successMessage && (
            <div className="mb-4 p-2 bg-green-100 text-green-700 rounded">
              {successMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {getFieldsToRender().map(renderField)}
          </div>

          {entityType === 'customer' && (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">Type</label>
                <div className="flex gap-4">
                  {["personal", "business"].map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`px-6 py-2 rounded-xl transition-all bg-neutral-50 text-gray-700 border-2 font-mono text-xs ${formData.customer_personal === type ? "border-blue-500 text-[#AABOBA]" : "border-transparent"
                        } ${!isFieldEditable('customer_personal') ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={() => handleTypeSelection(type)}
                      disabled={!isFieldEditable('customer_personal')}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {formData.customer_personal === "business" && (
                <>
                  <h2 className="text-[#4972b4] text-base font-semibold font-Roboto mb-4">Business Details</h2>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {config.fields.thirdSet?.map(renderField)}
                  </div>
                </>
              )}
            </>
          )}
          <div className="flex justify-center">
            {formChanged ? (
              <Button
                type="submit"
              >
                Update
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleClose}
                className="bg-gray-300 text-gray-700 hover:bg-gray-400"
              >
                Close
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}