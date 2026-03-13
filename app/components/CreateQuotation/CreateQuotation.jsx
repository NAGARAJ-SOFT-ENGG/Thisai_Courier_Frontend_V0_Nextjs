"use client";

import React, { useState, useEffect } from "react";
import { FaTimesCircle, FaCaretDown, FaSpinner } from "react-icons/fa";
import ShippingTable from "@/components/Overlays/ShippingTable";
import { API_BASE } from "@/utils/config";
import { fetchLocationByPincode } from '@/utils/zippopotam';
import { CountryStateCityPicker } from "@/components/CountryStateCityPicker";
import Input from "../common/Input";
import Dropdown from "../common/Dropdown";
import Button from "../common/Button";


function getValidDateTimeValue(date, time) {
  if (!date) return "";
  let h = "00", m = "00";
  if (typeof time === "string") {
    // Extract first two numbers as hour and minute, ignore anything else
    const match = time.match(/^(\d{1,2}):?(\d{1,2})?/);
    if (match) {
      h = match[1].padStart(2, "0");
      m = match[2] ? match[2].padStart(2, "0") : "00";
    }
  }
  return `${date}T${h}:${m}`;
}

const validatePayload = (formData) => {
  const errors = {};

  if (!formData.to_pincode || !/^\d{4,6}$/.test(formData.to_pincode)) {
    errors.to_pincode = "Postal code must be 4 to 6 digits";
  }

  if (!formData.from_pincode || !/^\d{4,6}$/.test(formData.from_pincode)) {
    errors.from_pincode = "Postal code must be 4 to 6 digits";
  }

  if (!formData.package_count || formData.package_count < 1) {
    errors.package_count = "At least one package required";
  }

  if (!formData.package_type) {
    errors.package_type = "Package type required";
  }

  if (!formData.pickup_date) {
    errors.pickup_date = "Pickup date and time required";
  }
  return errors;
};

export default function QuotationForm({ onClose }) {
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState({ form: false, customers: false });
  const [carrierPlans, setCarrierPlans] = useState([]);
  const [selectedRate, setSelectedRate] = useState(null);
  const [showCarrierPlans, setShowCarrierPlans] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [error, setError] = useState('');
  const [userData, setUserData] = useState(null);

  const [formData, setFormData] = useState({
    from_pincode: '',
    from_city: '',
    from_state: '',
    from_country: '',
    to_pincode: '',
    to_city: '',
    to_state: '',
    to_country: '',
    quotation_id: "",
    ship_to_name: "",
    ship_to_mobile: "",
    ship_to_email: "",
    ship_to_address: "",
    ship_to_city: "",
    ship_to_state: "",
    ship_from_name: "",
    ship_from_mobile: "",
    ship_from_email: "",
    ship_from_address: "",
    ship_from_city: "",
    ship_from_state: "",
    pickup_date: "",
    pickup_time: "",
    from_pincode: "",
    to_pincode: "",
    package_type: "",
    package_count: "",
    package_details: [
      {
        weight: "",
        weight_unit: "lbs",
        length: "",
        length_unit: "in",
        width: "",
        width_unit: "in",
        height: "",
        height_unit: "in",
        pickup_date: "",
        package_type: "",
        status: "Saved"
      }
    ]

  });

  // Initialize user data on component mount
  useEffect(() => {
    const initializeUserData = () => {
      try {
        const storedData = localStorage.getItem('userData');
        if (!storedData) {
          throw new Error("Please log in to view data");
        }

        const parsedData = JSON.parse(storedData);
        setUserData(parsedData);

        // If user is a customer, set themselves as the customer
        if (parsedData.role === 'customer') {
          setSelectedCustomerId(parsedData.id);
          setFormData(prev => ({
            ...prev,
            customer_id: parsedData.id,
            ship_from_name: parsedData.name || "",
            ship_from_email: parsedData.email || "",
            ship_from_mobile: parsedData.phone || "",
            ship_from_address: parsedData.address || "",
            ship_from_city: parsedData.city || "",
            ship_from_state: parsedData.state || "",
            from_pincode: parsedData.pincode || ""
          }));
        }
      } catch (error) {
        console.error("Authentication error:", error);
        alert(`Authentication required: ${error.message}`);
        if (onClose) onClose();
      }
    };

    initializeUserData();
  }, [onClose]);

  // Fetch customers based on user role
  useEffect(() => {
    const fetchCustomers = async () => {
      if (!userData) return;

      console.log("Current user:", {
        email: userData.email,
        role: userData.role,
        token: userData.token ? "exists" : "missing"
      });

      setLoading(prev => ({ ...prev, customers: true }));
      setError('');

      try {
        // Allow these roles to fetch customers
        const allowedRoles = ['agent', 'Associate', 'associates', 'thisai'];
        if (!allowedRoles.includes(userData.role)) {
          console.log("User role doesn't require customer fetch");
          return;
        }

        console.log("Fetching customers for:", userData.email);

        const response = await fetch(`${API_BASE}/customers/customerprofilelist/`, {
          headers: {
            'Authorization': `Bearer ${userData.token}`
          }
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch customers: ${response.status} - ${errorText}`);
        }

        let customersData = await response.json();
        console.log("Raw customers data:", customersData);

        // Filter customers by creator email (case insensitive)
        customersData = customersData.filter(customer => {
          const matches = customer.created_by?.toLowerCase() === userData.email.toLowerCase();
          console.log(`Checking customer ${customer.customer_id}:`, {
            created_by: customer.created_by,
            matches: matches
          });
          return matches;
        });

        console.log("Filtered customers:", customersData);

        setCustomers(customersData);

        // If coming from quotation with customer_id, select it
        if (formData.customer_id && !selectedCustomerId) {
          console.log("Setting customer from form data:", formData.customer_id);
          setSelectedCustomerId(formData.customer_id.toString());
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError(err.message);
      } finally {
        setLoading(prev => ({ ...prev, customers: false }));
      }
    };

    if (userData) {
      fetchCustomers();
    }
  }, [userData, formData.customer_id, selectedCustomerId]);

  const handleCustomerChange = (e) => {
    const customerId = e.target.value;
    setSelectedCustomerId(customerId);

    const selectedCustomer = customers.find(c => c.customer_id.toString() === customerId);
    if (selectedCustomer) {
      setFormData(prev => ({
        ...prev,
        customer_id: customerId,
        ship_from_name: selectedCustomer.customer_name || "",
        ship_from_mobile: selectedCustomer.customer_mobile || "",
        ship_from_email: selectedCustomer.customer_email || "",
        // ship_from_address: selectedCustomer.customer_address || "",
        // ship_from_city: selectedCustomer.customer_city || "",
        // ship_from_state: selectedCustomer.customer_state || "",
        // from_pincode: selectedCustomer.customer_pincode || ""
      }));
    }
  };

  const handleLocationChange = (changes, prefix) => {
    const updates = {};
    if ("country" in changes) updates[`${prefix}_country`] = changes.country;
    if ("state" in changes) updates[`${prefix}_state`] = changes.state;
    if ("city" in changes) updates[`${prefix}_city`] = changes.city;

    setFormData((prev) => ({
      ...prev,
      ...updates,
    }));
  };


  const handlePackageChange = (index, e) => {
    const { name, value } = e.target;

    setFormData(prevState => {
      const newPackageDetails = [...prevState.package_details];

      if (name.includes("unit")) {
        const fieldName = name.replace('_unit', '');
        newPackageDetails[index][name] = value;
        // Also update the main unit field if it exists
        if (newPackageDetails[index][`${fieldName}_unit`] !== undefined) {
          newPackageDetails[index][`${fieldName}_unit`] = value;
        }
        newPackageDetails[index][name] = value;
      } else if (name === "pickup_date") {
        const [date, time] = value.split("T");
        newPackageDetails[index].pickup_date = date;
        newPackageDetails[index].pickup_time = time || newPackageDetails[index].pickup_time;
      } else {
        const numericValue = value.replace(/[^\d.]/g, ''); // keep numbers
        newPackageDetails[index][name] = numericValue || "";
      }

      return {
        ...prevState,
        package_details: newPackageDetails,
      };
    });
  };


const MAX_PACKAGES = 5;

const handlePackageCountChange = (e) => {
  const value = e.target.value;
  const numericValue = parseInt(value.replace(/\D/g, ''), 10) || 0;

  let cappedValue = numericValue;

  // If it's a document, enforce only 1 package
  if (formData.package_type === "Document") {
    cappedValue = 1;
  } else {
    cappedValue = Math.min(numericValue, MAX_PACKAGES);
  }

  // Set validation errors
  if (formData.package_type !== "Document" && numericValue > MAX_PACKAGES) {
    setErrors((prev) => ({
      ...prev,
      package_count: `Maximum ${MAX_PACKAGES} packages allowed.`,
    }));
  } else {
    setErrors((prev) => ({ ...prev, package_count: '' }));
  }

  // Build package details array
  const updatedPackageDetails = [...formData.package_details];

  while (updatedPackageDetails.length < cappedValue) {
    updatedPackageDetails.push({
      weight: "",
      weight_unit: "lbs",
      length: "",
      length_unit: "in",
      width: "",
      width_unit: "in",
      height: "",
      height_unit: "in",
      pickup_date: "",
      package_type: formData.package_type,
      status: "Saved",
    });
  }

  while (updatedPackageDetails.length > cappedValue) {
    updatedPackageDetails.pop();
  }

  setFormData((prevData) => ({
    ...prevData,
    package_count: cappedValue.toString(),
    package_details: updatedPackageDetails,
  }));
};


  const handleRateSelect = (rate) => {
    const updatedRate = {
      ...rate,
      carrier_name: rate.carrier_name || "UPS",
      carrier_plan: rate.carrier_plan || rate.service_name || "N/A",
      service_code: rate.service_code || "N/A",
      total_charges: parseFloat(rate.total_charges || 0),
    };
    setSelectedRate(updatedRate);
  };

const handleChange = (e) => {
  const { name, value } = e.target;

  setFormData((prevState) => {
    // Handle pickup_date formatting
    if (name === "pickup_date") {
      let formattedValue = value;
      if (value && value.length >= 8) {
        if (value.indexOf('-') === -1 && value.length === 8) {
          formattedValue = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
        }
        if (value.includes('T')) {
          const [datePart, timePart] = value.split('T');
          let time = timePart || '';
          if (time.length >= 4) {
            time = `${time.slice(0, 2)}:${time.slice(2, 4)}`;
            if (time.length > 5) {
              time = time.slice(0, 5); // Just keep hours and minutes
            }
          }
          formattedValue = `${datePart}T${time}`;
        }
      }

      const [date, time] = formattedValue.split('T');
      return {
        ...prevState,
        pickup_date: date || prevState.pickup_date,
        pickup_time: time || prevState.pickup_time,
      };
    }

    // Handle package_type selection
    if (name === "package_type") {
      const newState = {
        ...prevState,
        [name]: value,
      };

      // If switching to "Document", ensure only one item is present
      if (value === "Document") {
        newState.package_details = [
          {
            weight: "",
            weight_unit: "lbs"
          }
        ];
      }

      return newState;
    }

    // Default change handler
    return {
      ...prevState,
      [name]: value,
    };
  });

  // Clear any validation error for the changed field
  setErrors((prev) => ({
    ...prev,
    [name]: ""
  }));
};


  const handleNext = async () => {
    setLoading({ ...loading, form: true });
    setErrors({});

    const validationErrors = validatePayload(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setLoading({ ...loading, form: false });
      return;
    }

    const packageErrors = {};
    formData.package_details.forEach((pkg, index) => {
      if (!pkg.weight) {
        packageErrors[`package_${index}_weight`] = `Weight is required for package ${index + 1}`;
      }
      if (formData.package_type === 'Non-Document') {
        if (!pkg.length) packageErrors[`package_${index}_length`] = `Length is required for package ${index + 1}`;
        if (!pkg.width) packageErrors[`package_${index}_width`] = `Width is required for package ${index + 1}`;
        if (!pkg.height) packageErrors[`package_${index}_height`] = `Height is required for package ${index + 1}`;
      }
    });

    if (Object.keys(packageErrors).length > 0) {
      setErrors(packageErrors);
      setLoading({ ...loading, form: false });
      return;
    }

    try {
      // Format the date for the API
      let formattedPickupDate = formData.pickup_date || '';
      if (formattedPickupDate && formattedPickupDate.includes('-')) {
        // Convert from yyyy-MM-dd to yyyyMMdd
        formattedPickupDate = formattedPickupDate.replace(/-/g, '');
      } else if (formattedPickupDate && formattedPickupDate.length === 8) {
        // Already in yyyyMMdd format
        formattedPickupDate = formattedPickupDate;
      }

      let formattedPickupTime = '0000';
      if (formData.pickup_time) {
        // Accepts 'HH:mm' or 'H:mm'
        const [h, m] = formData.pickup_time.split(':');
        if (h && m) {
          formattedPickupTime = h.padStart(2, '0') + m.padStart(2, '0');
        } else if (formData.pickup_time.length === 4) {
          formattedPickupTime = formData.pickup_time;
        }
      }

      const payload = {
        ship_to_address: {
          Name: formData.ship_to_name || "Recipient",
          Mobile: formData.ship_to_mobile || "0000000000",
          Email: formData.ship_to_email || "recipient@example.com",
          Address: formData.ship_to_address || "123 Main St",
          City: formData.ship_to_city,
          StateProvinceCode: formData.ship_to_state,
          PostalCode: formData.to_pincode,
          CountryCode: formData.to_country || "US"

        },
        ship_from_address: {
          Name: formData.ship_from_name || "Sender",
          Mobile: formData.ship_from_mobile || "0000000000",
          Email: formData.ship_from_email || "sender@example.com",
          Address: formData.ship_from_address || "456 Oak Ave",
          City: formData.ship_from_city,
          StateProvinceCode: formData.ship_from_state,
          PostalCode: formData.from_pincode,
          CountryCode: formData.from_country || "US"
        },
        package_details: [{
          package_count: formData.package_count,
          pickup_date: formattedPickupDate,
          pickup_time: formattedPickupTime,
          package_details: formData.package_details.map(pkg => ({
            weight: Number(pkg.weight),
            weight_unit: pkg.weight_unit,
            length: formData.package_type === 'Non-Document' ? Number(pkg.length) : 0,
            length_unit: formData.package_type === 'Non-Document' ? pkg.length_unit : 'in',
            width: formData.package_type === 'Non-Document' ? Number(pkg.width) : 0,
            width_unit: formData.package_type === 'Non-Document' ? pkg.width_unit : 'in',
            height: formData.package_type === 'Non-Document' ? Number(pkg.height) : 0,
            height_unit: formData.package_type === 'Non-Document' ? pkg.height_unit : 'in',
            package_type: formData.package_type
          }))
        }]

      };

      const response = await fetch(`${API_BASE}/bookings/fetch-ups-rates/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${userData.token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to fetch rates");
      }

      const data = await response.json();

      if (!data || !Array.isArray(data)) {
        throw new Error("Invalid response format from server");
      }

      setCarrierPlans(data);
      setShowCarrierPlans(true);

      if (data.length > 0) {
        // Convert API date/time back to input format
        let pickupDate = formattedPickupDate;
        let pickupTime = formattedPickupTime;
        if (pickupDate && pickupDate.length === 8) {
          pickupDate = `${pickupDate.slice(0, 4)}-${pickupDate.slice(4, 6)}-${pickupDate.slice(6, 8)}`;
        }
        if (pickupTime && pickupTime.length >= 4) {
          pickupTime = `${pickupTime.slice(0, 2)}:${pickupTime.slice(2, 4)}`;
        }
        setFormData(prev => ({
          ...prev,
          quotation_id: data[0].quotation_id || "",
          pickup_date: pickupDate,
          pickup_time: pickupTime
        }));
      }

    } catch (error) {
      console.error("Error fetching UPS rates:", error);
      setErrors({
        fetch: error.message || "Failed to get rates. Please verify the addresses and try again."
      });
    } finally {
      setLoading({ ...loading, form: false });
    }
  };

  const handleSaveQuotation = async () => {
    if (!selectedRate) {
      setErrors({ carrier: "Please select a carrier plan first." });
      return;
    }

    if (!userData?.token) {
      alert("Session expired. Please log in again.");
      if (onClose) onClose();
      return;
    }

    setLoading(true);
    try {
      const customerId = userData.role === 'customer'
        ? userData.id
        : selectedCustomerId;

      const formatDeliveryDate = (dateString) => {
        if (!dateString) return "";
        try {
          const date = new Date(dateString);
          return isNaN(date.getTime()) ? "" : date.toISOString().split('T')[0];
        } catch {
          return "";
        }
      };

      const bookingDate = new Date().toISOString();

      let formattedPickupDate = formData.pickup_date || '';
      if (formattedPickupDate && formattedPickupDate.includes('-')) {
        formattedPickupDate = formattedPickupDate.replace(/-/g, '');
      }

      let formattedPickupTime = '0000';
      if (formData.pickup_time) {
        const [h, m] = formData.pickup_time.split(':');
        if (h && m) {
          formattedPickupTime = h.padStart(2, '0') + m.padStart(2, '0');
        } else if (formData.pickup_time.length === 4) {
          formattedPickupTime = formData.pickup_time;
        }
      }

      const payload = {
        customer_id: customerId || null,
        ship_to_address: {
          address_name: formData.ship_to_address,
          name: formData.ship_to_name,
          mobile: formData.ship_to_mobile,
          email: formData.ship_to_email,
          address: formData.ship_to_address,
          city: formData.ship_to_city,
          state: formData.ship_to_state,
          pincode: formData.to_pincode,
          country: formData.to_country || "US" 
        },
        ship_from_address: {
          address_name: formData.ship_from_address,
          name: formData.ship_from_name,
          mobile: formData.ship_from_mobile,
          email: formData.ship_from_email,
          address: formData.ship_from_address,
          city: formData.ship_from_city,
          state: formData.ship_from_state,
          pincode: formData.from_pincode,
          country: formData.from_country || "US"
        },
        package_details: [{
          pickup_date: formattedPickupDate,      // use formatted value here
          pickup_time: formattedPickupTime,
          booking_date: bookingDate,
          booking_by: userData.email,
          package_items: formData.package_details.map(pkg => ({
            weight: parseFloat(pkg.weight) || 0,
            weight_unit: pkg.weight_unit,
            length: formData.package_type === 'Non-Document' ? parseFloat(pkg.length) || 0 : 0,
            length_unit: formData.package_type === 'Non-Document' ? pkg.length_unit : 'in',
            width: formData.package_type === 'Non-Document' ? parseFloat(pkg.width) || 0 : 0,
            width_unit: formData.package_type === 'Non-Document' ? pkg.width_unit : 'in',
            height: formData.package_type === 'Non-Document' ? parseFloat(pkg.height) || 0 : 0,
            height_unit: formData.package_type === 'Non-Document' ? pkg.height_unit : 'in',
            package_type: formData.package_type,
            package_count: formData.package_count,
            package_cost: parseFloat(selectedRate.total_charges) / formData.package_count
          })),

          carrier_plans: [{
            carrier_name: selectedRate.carrier_name,
            carrier_plan: selectedRate.service_name || selectedRate.carrier_plan,
            est_cost: parseFloat(selectedRate.total_charges) || 0,
            total_cost: parseFloat(selectedRate.total_charges) || 0,
            est_delivery_date: formatDeliveryDate(selectedRate.estimated_arrival_date)
          }]
        }],
        status: "Saved"
      };

      const response = await fetch(`${API_BASE}/quotations/createquotation/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${userData.token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save quotation");
      }

      alert("Quotation saved successfully!");
      if (onClose) onClose();

    } catch (error) {
      console.error("Save error:", error);
      alert(`Failed to save quotation: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePincodeChange = e => {
    const digits = e.target.value.replace(/\D/g, '');
    if (digits.length <= 6) {
      setFormData(prev => ({ ...prev, [e.target.name]: digits }));
    }
  };

const handleFromPincodeBlur = async () => {
  const location = await fetchLocationByPincode(formData.from_pincode);
  if (location) {
    setFormData(prev => ({
      ...prev,
      from_city: location.city,
      from_state: location.state,
      from_country: location.country
    }));
  } else {
    // Clear fields on invalid pincode
    setFormData(prev => ({
      ...prev,
      from_city: '',
      from_state: '',
      from_country: ''
    }));
  }
};

const handleToPincodeBlur = async () => {
  const location = await fetchLocationByPincode(formData.to_pincode);
  if (location) {
    setFormData(prev => ({
      ...prev,
      to_city: location.city,
      to_state: location.state,
      to_country: location.country
    }));
  } else {
    setFormData(prev => ({
      ...prev,
      to_city: '',
      to_state: '',
      to_country: ''
    }));
  }
};

  const now = new Date().toISOString().slice(0, 16);

  return (
    <div className="overlay p-6 bg-white rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h1 className="CC">Create Quotation</h1>
        <FaTimesCircle
          onClick={onClose}
          className="text-xl text-[#074E73] cursor-pointer hover:text-[#063954]"
        />
      </div>

      <form>
        {!showCarrierPlans ? (
          <>
            {/* Customer Selection */}
            {userData && userData.role !== 'customer' && (
              <div className="mb-6">
                <h1 className="formTitle text-xl font-semibold mb-2">Select Customer</h1>
                <Dropdown
                  name="customer_id"
                  value={selectedCustomerId}
                  onChange={handleCustomerChange}
                  options={customers.map(c => ({
                    value: c.customer_id,
                    label: `${c.customer_name} (${c.customer_type === 'corporate' ? 'Business' : 'Individual'})`
                  }))}
                  placeholder={loading.customers ? "Loading..." : "Select Customer"}
                  isDisabled={loading.customers}
                />
              </div>
            )}

            {/* For customers, show their info */}
            {userData && userData.role === 'customer' && (
              <div className="mb-6">
                <h1 className="formTitle text-xl font-semibold mb-2">Customer</h1>
                <div className="p-2 bg-gray-100 rounded">
                  {userData.name || 'You'}
                </div>
                <input type="hidden" name="customer_id" value={userData.id || ''} />
              </div>
            )}

            {/* From/To Address Section */}
            <div className="grid grid-cols-2 gap-8">
              <div>
                <h1 className="formTitle text-xl font-semibold mb-4">From</h1>
                <div className="flex flex-col gap-4">
                  <CountryStateCityPicker
                    value={formData.from_country}
                    onChange={(loc) => handleLocationChange(loc, 'from')}
                    render="country"
                    countryValue={formData.from_country}
                    stateValue={formData.from_state}
                    req
                  />
                  <Input
                    type="number"
                    name="from_pincode"
                    label="From Postal Code"
                    value={formData.from_pincode}
                    onChange={handlePincodeChange}
                    onBlur={handleFromPincodeBlur}
                    error={!!errors.from_pincode}
                    req
                  />
                  {errors.from_pincode && <p className="text-red-500 text-xs -mt-2">{errors.from_pincode}</p>}
                </div>
              </div>
              <div>
                <h1 className="formTitle text-xl font-semibold mb-4">To</h1>
                <div className="flex flex-col gap-4">
                  <CountryStateCityPicker
                    value={formData.to_country}
                    onChange={(loc) => handleLocationChange(loc, 'to')}
                    render="country"
                    countryValue={formData.to_country}
                    stateValue={formData.to_state}
                    req
                  />
                  <Input
                    type="number"
                    name="to_pincode"
                    label="To Postal Code"
                    value={formData.to_pincode}
                    onChange={handlePincodeChange}
                    onBlur={handleToPincodeBlur}
                    error={!!errors.to_pincode}
                    req
                  />
                  {errors.to_pincode && <p className="text-red-500 text-xs -mt-2">{errors.to_pincode}</p>}
                </div>
              </div>
            </div>

            {/* Package Details */}
            <h2 className="text-lg font-semibold my-4">Package Details</h2>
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
                {errors.package_type && <p className="text-red-500 text-sm">{errors.package_type}</p>}
              </div>
              <div>
                <Input
                  type="number"
                  name="package_count"
                  label="Package Count"
                  value={formData.package_count}
                  onChange={handlePackageCountChange}
                  error={!!errors.package_count}
                  req
                />
                {errors.package_count && (
                  <p className="text-red-500 text-xs mt-2">{errors.package_count}</p>
                )}
              </div>
            </div>

            {/* Pickup Date */}
            <div className="mt-4">
              <h3 className="text-lg font-semibold mb-2">Pickup Date</h3>
              <Input
                type="datetime-local"
                name="pickup_date"
                label="Pickup Date and Time"
                min={now}
                value={getValidDateTimeValue(formData.pickup_date, formData.pickup_time)}
                onChange={handleChange}
                error={!!errors.pickup_date || !!errors.pickup_time}
              />
              {errors.pickup_date && <p className="text-red-500 text-sm">{errors.pickup_date}</p>}
              {errors.pickup_time && <p className="text-red-500 text-sm">{errors.pickup_time}</p>}
            </div>

            {/* Package Details (Loop) */}
            {formData.package_details.map((pkg, index) => (
              <div key={index} className="mb-5 mt-6 p-4 border rounded-lg">
                <h1 className="formTitle mt-15 mb-[15px] text-xl font-semibold font-['Roboto Condensed']">
                  Item {index + 1}
                </h1>

                {formData.package_type === "Document" ? (
                  // Document: Weight input only
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Input
                        type="number"
                        name="weight"
                        label="Weight"
                        value={pkg.weight || ""}
                        onChange={(e) => handlePackageChange(index, e)}
                        error={!!errors[`package_${index}_weight`]}
                      />
                      {errors[`package_${index}_weight`] && <p className="text-red-500 text-xs mt-1">{errors[`package_${index}_weight`]}</p>}
                    </div>
                    <div>
                      <Dropdown
                        name="weight_unit"
                        value={pkg.weight_unit || "lbs"}
                        onChange={(e) => handlePackageChange(index, e)}
                        options={[{ value: "lbs", label: "lbs" }, { value: "kg", label: "kg" }]}
                        placeholder="Unit"
                      />
                    </div>
                  </div>
                ) : (
                  // Non-Document: Length, Width, Height, Weight with units
                  <div className="grid grid-cols-2 gap-4">
                    {["length", "width", "height", "weight"].map((field) => (
                      <div key={field}>
                        <div className="flex items-start gap-2">
                          <div className="flex-grow">
                            <Input
                              type="number"
                              name={field}
                              label={field.charAt(0).toUpperCase() + field.slice(1)}
                              value={pkg[field] || ""}
                              onChange={(e) => handlePackageChange(index, e)}
                              error={!!errors[`package_${index}_${field}`]}
                            />
                          </div>
                          <div className="w-28">
                            <Dropdown
                              name={`${field}_unit`}
                              value={pkg[`${field}_unit`] || (field === 'weight' ? 'lbs' : 'in')}
                              onChange={(e) => handlePackageChange(index, e)}
                              options={
                                field === 'weight'
                                  ? [{ value: "lbs", label: "lbs" }, { value: "kg", label: "kg" }]
                                  : [{ value: "in", label: "in" }, { value: "cm", label: "cm" }]
                              }
                              placeholder="Unit"
                            />
                          </div>
                        </div>
                        {errors[`package_${index}_${field}`] && (
                          <p className="text-red-500 text-xs mt-1">{errors[`package_${index}_${field}`]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </>
        ) : null}

        {/* Carrier Plans Display */}
        {carrierPlans.length > 0 && showCarrierPlans && (
          <div className="my-6">
            <ShippingTable
              shippingRates={carrierPlans}
              selectedRate={selectedRate}
              handleRateSelect={handleRateSelect}
            />
          </div>
        )}

        {/* Buttons */}
        <div className={`flex mt-6 ${showCarrierPlans ? 'justify-between' : 'justify-end'}`}>
          {!showCarrierPlans ? (
            <Button
              type="button"
              onClick={handleNext}
              disabled={loading.form}
            >
              {loading.form ? (<span className="flex items-center">
                <FaSpinner className="animate-spin mr-2" />
                Fetching rates...
              </span>) : "Next"}
            </Button>
          ) : (
            <>
              <Button
                type="button"
                onClick={() => setShowCarrierPlans(false)}
                className="bg-gray-200 text-gray-800 hover:bg-gray-300"
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={handleSaveQuotation}
                disabled={loading.form || !selectedRate}
              >
                {loading.form ? (<span className="flex items-center">
                  <FaSpinner className="animate-spin mr-2" />
                  Saving...
                </span>) : "Save as Quotation"}
              </Button>
            </>
          )}
        </div>

        {errors.fetch && (
          <div className="mt-4 p-2 bg-red-100 text-red-700 rounded">
            {errors.fetch}
          </div>
        )}
        {errors.carrier && (
          <div className="mt-4 p-2 bg-red-100 text-red-700 rounded">
            {errors.carrier}
          </div>
        )}
      </form>
    </div>
  );
}
