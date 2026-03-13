// Final code
import React, { useState, useEffect } from 'react';
import { FaTimesCircle } from 'react-icons/fa';
import ProgressBar from './ProgressBar';
import { API_BASE } from "@/utils/config";
import Input from '../common/Input';
import Dropdown from '../common/Dropdown';
import Button from '../common/Button';


// Define validatePayload outside of the OverlayTwo component
const validatePayload = (formData) => {
  const errors = {};
  
  // Required fields validation
  if (!formData.pickup_date) errors.pickup_date = "Pickup date is required";
  if (!formData.pickup_time) errors.pickup_time = "Pickup time is required";
  if (!formData.package_type) errors.package_type = "Package type is required";
  
  formData.package_details.forEach((pkg, index) => {
    if (!pkg.weight || isNaN(parseFloat(pkg.weight))) errors[`weight_${index}`] = `Item ${index + 1}: Valid weight is required`;

    if (formData.package_type === 'Non-Document') {
      ['length', 'width', 'height'].forEach(dim => {
        if (!pkg[dim] || isNaN(parseFloat(pkg[dim]))) {
          errors[`${dim}_${index}`] = `Item ${index + 1}: Valid ${dim} is required`;
        }
      });
    }
  });

  return errors;
};

function OverlayTwo({ onClose, setCurrentStep, formData, setFormData, setShippingRates }) {
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const steps = ['Address', 'Package', 'Carrier'];
  

  const handleChange = (e, index) => {
  const { name, value } = e.target;

  setFormData((prevFormData) => {
    // Handle package_type for all packages
    if (name === "package_type") {
      return {
        ...prevFormData,
        package_type: value,
        package_details: prevFormData.package_details.map((packageDetail) => ({
          ...packageDetail,
          package_type: value,
        })),
      };
    }

    // Handle pickup_date (datetime-local input)
    if (name === "pickup_date") {
      const [date, time] = value.split("T");
      return {
        ...prevFormData,
        pickup_date: date,
        pickup_time: time || "00:00",
      };
    }

    // Handle pickup_time (if you ever have a separate input)
    if (name === "pickup_time") {
      return {
        ...prevFormData,
        pickup_time: value,
      };
    }

    // Handle package details fields
    const newDetails = prevFormData.package_details.map((packageDetail, i) =>
      i === index ? { ...packageDetail, [name]: value } : packageDetail
    );

    return {
      ...prevFormData,
      package_details: newDetails,
    };
  });
};

  useEffect(() => {
    if (
      formData.package_details &&
      formData.package_details.length > 0 &&
      (formData.isFromQuotation || !formData.package_type || !formData.pickup_date)
    ) {
      const firstPkg = formData.package_details[0];
      setFormData(prev => ({
        ...prev,
        package_type: prev.package_type || firstPkg.package_type || "",
        pickup_date: prev.pickup_date || firstPkg.pickup_date || "",
        pickup_time: prev.pickup_time || firstPkg.pickup_time || "",
      }));
    }
  }, [formData.package_details, formData.isFromQuotation, formData.package_type, formData.pickup_date, formData.pickup_time, setFormData]);

const handlePackageCountChange = (e) => {
  if (!e || !e.target) return;

  let inputValue = e.target.value;

  const numbersOnlyRegex = /^[0-9]*$/;

  if (inputValue === "") {
    setFormErrors(prev => ({ ...prev, package_count: "Package count cannot be empty." }));
    setFormData(prevFormData => ({
      ...prevFormData,
      package_count: ""
    }));
    return;
  }

  if (!numbersOnlyRegex.test(inputValue)) {
    setFormErrors(prev => ({ ...prev, package_count: "Package count must contain numbers only." }));
    return;
  }

  if (formData.package_type === "Non-Document" && parseInt(inputValue, 10) > 5) {
    setFormErrors(prev => ({ ...prev, package_count: "For Non-Document, count cannot exceed 5." }));
    return;
  }

  if (formData.package_type === "Document" && parseInt(inputValue, 10) > 1) {
    setFormErrors(prev => ({ ...prev, package_count: "For Document package, count cannot exceed 1." }));
    return;
  }

  setFormErrors(prev => {
    const newErrors = { ...prev };
    delete newErrors.package_count;
    return newErrors;
  });

  setFormData(prevFormData => ({
    ...prevFormData,
    package_count: inputValue
  }));
};




  const handlePrevious = () => {
    setCurrentStep(0);
  };

  const handleNext = async () => {
     const numbersOnlyRegex = /^[0-9]+$/;
    if (!formData.package_count || !numbersOnlyRegex.test(formData.package_count)) {
      setFormErrors(prev => ({ ...prev, package_count: "Package count must be numbers only and cannot be empty." }));
      return;
    }
    const validationErrors = validatePayload(formData);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

  setLoading(true);

  try {
    // Format package details - include all fields with defaults to satisfy server validation
    const formattedPackageDetails = formData.package_details.map(pkg => ({
      weight: parseFloat(pkg.weight) || 0,
      weight_unit: pkg.weight_unit || 'lbs',
      length: formData.package_type === 'Non-Document' ? (parseFloat(pkg.length) || 0) : 0,
      width: formData.package_type === 'Non-Document' ? (parseFloat(pkg.width) || 0) : 0,
      height: formData.package_type === 'Non-Document' ? (parseFloat(pkg.height) || 0) : 0,
      length_unit: pkg.length_unit || 'in',
      width_unit: pkg.width_unit || 'in',
      height_unit: pkg.height_unit || 'in',
      package_type: formData.package_type
    }));

    // Format dates (YYYYMMDD and HHMMSS)
    const formattedPickupDate = formData.pickup_date.replace(/-/g, '');
    const formattedPickupTime = formData.pickup_time.replace(/:/g, '').padEnd(6, '0');

    const payload = {
      ship_to_address: formData.ship_to_address,
      ship_from_address: formData.ship_from_address,
      package_details: [{
        package_count: formData.package_count || formData.package_details.length || 1,
        pickup_date: formattedPickupDate,
        pickup_time: formattedPickupTime,
        package_details: formattedPackageDetails
      }]
    };

    console.log("Final payload:", JSON.stringify(payload, null, 2));

    const response = await fetch(`${API_BASE}/bookings/fetch-ups-rates/`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Server error details:", errorData);
      
      // Extract meaningful error messages
      let errorMessages = [];
      if (Array.isArray(errorData.detail)) {
        errorMessages = errorData.detail.map(err => err.msg || `Missing field: ${err.loc.join('.')}`);
      } else if (errorData.detail) {
        errorMessages = [errorData.detail];
      } else {
        errorMessages = ["Failed to fetch shipping rates"];
      }
      
      throw new Error(errorMessages.join('\n'));
    }

    const rates = await response.json();
    
    if (!rates || rates.length === 0) {
      throw new Error("No shipping rates available");
    }

    setShippingRates(rates);
    setCurrentStep(2);

  } catch (error) {
    console.error("API Error:", error);
    setFormErrors({ 
      apiError: error.message,
      ...(error.details && { serverDetails: error.details })
    });
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="overlay no-scrollbar" id="packageOverlay">
      <div className="flex justify-between items-center">
        <h1 className="CC">Package Details</h1>
        <FaTimesCircle onClick={onClose} className="text-xl text-[#074E73]" />
      </div>
      <div className="p-6">
        <ProgressBar steps={steps} currentStep={1} />
      </div>
      <form>
        <div className="flex flex-col">
          <h1 className="formTitle mt-[26px] text-xl font-semibold font-['Roboto Condensed']">
            Package Details
          </h1>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Dropdown
              name="package_type"
              value={formData.package_type || ""}
              onChange={handleChange}
                options={[
                  { value: "Document", label: "Document" },
                  { value: "Non-Document", label: "Non-Document" },
                ]}
                placeholder="Package Type"
              />
              {formErrors.package_type && (
                <p className="text-red-500 text-xs mt-1">{formErrors.package_type}</p>
              )}
            </div>
            <div>
              <Input
                type="number"
                name="package_count"
                label="Package Count"
                value={formData.package_count}
                onChange={handlePackageCountChange}
                error={!!formErrors.package_count}
              />
              {formErrors.package_count && (
                <p className="text-red-500 text-xs mt-1">{formErrors.package_count}</p>
              )}
            </div>
          </div>
        </div>

        {/* Common Pickup Date Field */}
        <div className="my-5">
          {/* <h1 className="formTitle mt-15 mb-[15px] text-xl font-semibold font-['Roboto Condensed']">
            Pickup Date
          </h1> */}
          <Input
            type="datetime-local"
            name="pickup_date"
            label="Pickup Date and Time"
            value={formData.pickup_date ? `${formData.pickup_date}T${formData.pickup_time || "00:00"}` : ""}
            onChange={handleChange}
            error={!!formErrors.pickup_date}
          />
          {formErrors.pickup_date && (
            <p className="text-red-500 text-xs mt-1">{formErrors.pickup_date}</p>
          )}
        </div>

{Array.from({ length: Number(formData.package_count) || 1 }).map((_, index) => {
  const packageDetails = formData.package_details?.[index] || {};

  return (
    <div key={index} className="mb-5 mt-6 p-4 border rounded-lg">
      <h1 className="formTitle mt-15  text-xl font-semibold font-['Roboto Condensed']">
        Item {index + 1}
      </h1>

      {formData.package_type === "Document" ? (
        // Render ONLY weight input
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              type="number"
              name="weight"
              label="Weight"
              value={packageDetails.weight || ""}
              onChange={(e) => handleChange(e, index)}
              error={!!formErrors[`weight_${index}`]}
            />
            {formErrors[`weight_${index}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`weight_${index}`]}</p>}
          </div>
          <div>
            <Dropdown
              name="weight_unit"
              value={packageDetails.weight_unit || "lbs"}
              onChange={(e) => handleChange(e, index)}
              options={[{ value: "lbs", label: "lbs" }, { value: "kg", label: "kg" }]}
              placeholder="Unit"
            />
          </div>
        </div>
      ) : (
        // Render length, width, height, weight inputs for Non-Document
        <div className="grid grid-cols-2 gap-4">
          {["length", "width", "height", "weight"].map((field) => (
            <div key={field}>
              <div className="flex items-start gap-2">
                <div className="flex-grow">
                  <Input
                    type="number"
                    name={field}
                    label={field.charAt(0).toUpperCase() + field.slice(1)}
                    value={packageDetails[field] || ""}
                    onChange={(e) => handleChange(e, index)}
                    error={!!formErrors[`${field}_${index}`]}
                  />
                </div>
                <div className="w-28 pt-1">
                  <Dropdown
                    name={`${field}_unit`}
                    value={packageDetails[`${field}_unit`] || (field === 'weight' ? 'lbs' : 'in')}
                    onChange={(e) => handleChange(e, index)}
                    options={
                      field === 'weight'
                        ? [{ value: "lbs", label: "lbs" }, { value: "kg", label: "kg" }]
                        : [{ value: "in", label: "in" }, { value: "cm", label: "cm" }]
                    }
                    placeholder="Unit"
                  />
                </div>
              </div>
              {formErrors[`${field}_${index}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${field}_${index}`]}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
})}
        {formErrors.apiError && <p className="text-red-500 text-sm text-center mb-4">{formErrors.apiError}</p>}

        <div className="flex justify-evenly">
          <Button type="button" onClick={handlePrevious} className="bg-gray-200 text-gray-800 hover:bg-gray-300">
            Previous
          </Button>
          <Button type="button" onClick={handleNext} disabled={loading}>
            {loading ? 'Loading...' : 'Next'}
          </Button>
        </div>
      </form>
      </div>
  );
}

export default OverlayTwo;