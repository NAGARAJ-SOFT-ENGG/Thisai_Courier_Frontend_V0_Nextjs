import React, { useState, useEffect } from 'react';
import ProgressBar from '@/components/Overlays/ProgressBar';
import Button from "@/components/common/Button";

import { FaTimesCircle } from 'react-icons/fa';
import ShippingTable from '@/components/Overlays/ShippingTable';


import { useRouter } from "next/navigation";
import { API_BASE } from "@/utils/config";




// Utility function to extract customer ID from the token
const getCustomerIdFromToken = (token) => {
  try {
    if (!token) return null;
    
    // Remove 'Bearer ' prefix if present
    const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    
    // Decode the token payload
    const payload = JSON.parse(atob(actualToken.split('.')[1]));
    
    // Check multiple possible ID fields
    return payload.sub || payload.user_id || payload.customer_id || 
           payload.id || payload.userId || null;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};

function OverlayThree({ onClose, formData, setFormData, setCurrentStep, shippingRates, onProceed }) {
  const steps = ['Address', 'Package', 'Carrier'];
  const [selectedRate, setSelectedRate] = useState(null);
  const router = useRouter();
  const [userData, setUserData] = useState(null);

   useEffect(() => {
    // Load user data from localStorage when component mounts
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    }
  }, []);

  const handlePrevious = () => setCurrentStep(1); // Navigate back to OverlayTwo

  const handleRateSelect = (rate) => {
    console.log("Selected Rate Before Setting:", rate);
    if (!rate) return;

    const updatedRate = {
      ...rate,
      carrier_name: rate.carrier_name || "UPS",
      carrier_plan: rate.carrier_plan || rate.service_name || "N/A",
      service_code: rate.service_code || "N/A",
      total_charges: parseFloat(rate.total_charges || 0),
    };
    setSelectedRate(updatedRate);
    setFormData((prev) => {
      const updatedFormData = {
        ...prev,
        selectedRate: updatedRate,
        package_details: prev.package_details.map((item) => ({
          ...item,
          carrier_name: updatedRate.carrier_name,
          carrier_plan: updatedRate.carrier_plan,
          service_code: updatedRate.service_code,
        })),
      };
      localStorage.setItem("formData", JSON.stringify(updatedFormData));
      return updatedFormData;
    });
  };

  useEffect(() => {
    console.log("Updated Selected Rate:", selectedRate);
  }, [selectedRate]);

  const formatBookingData = (type, creatorId, creatorType) => {
  if (!selectedRate) {
    alert("Please select a shipping rate before proceeding.");
    return null;
  }

  if (!creatorId) {
    alert("Unable to determine customer ID");
    return null;
  }

  if (!userData) {
      alert("User data not available");
      return null;
    }

  const formattedEstDeliveryDate = selectedRate.estimated_arrival_date
    ? new Date(selectedRate.estimated_arrival_date).toISOString().split("T")[0]
    : null;


    return {
    // customer_id: formData.customer_id || 198,
    creator_id: creatorId,
    creator_type: userData.role.toLowerCase(), // 'customer' or 'agent'
    customer_id: formData.customer_id || creatorId,

    ship_to_address: {
      address_name: formData.ship_to_address?.Name || "", // Note capital 'N'
      name: formData.ship_to_address?.Name || "",
      mobile: formData.ship_to_address?.Mobile || "",
      email: formData.ship_to_address?.Email || "",
      address: formData.ship_to_address?.Address || "",
      city: formData.ship_to_address?.City || "",
      state: formData.ship_from_address?.StateProvinceCode || "",
      pincode: formData.ship_to_address?.PostalCode || formData.to_pincode || "",
      country: formData.ship_to_address?.CountryCode || formData.country
    },
    ship_from_address: {
      address_name: formData.ship_from_address?.Name || "",
      name: formData.ship_from_address?.Name || "",
      mobile: formData.ship_from_address?.Mobile || "",
      email: formData.ship_from_address?.Email || "",
      address: formData.ship_from_address?.Address || "",
      city: formData.ship_from_address?.City || "",
      state: formData.ship_from_address?.StateProvinceCode || "",
      pincode: formData.ship_from_address?.PostalCode || formData.from_pincode || "",
      country: formData.ship_from_address?.CountryCode || formData.country,
    },
    package_details: [
      {
        pickup_date: formData.pickup_date,
        pickup_time: formData.pickup_time,
        booking_date: new Date().toISOString(),
        booking_by: userData.email, 
        package_items: Array.isArray(formData.package_details)
  ? formData.package_details.map(item => ({
      weight: parseFloat(item.weight || 0),
      length: parseFloat(item.length || 0),
      width: parseFloat(item.width || 0),
      height: parseFloat(item.height || 0),
      package_type: item.package_type || "Document",
      package_count: parseInt(item.package_count || 1, 10),
      package_cost: parseFloat(selectedRate.total_charges || 0),
    }))
  : [],
        carrier_plans: [
          {
            carrier_name: selectedRate.carrier_name || "UPS",
            carrier_plan: selectedRate.carrier_plan || selectedRate.service_name || "N/A",
            est_cost: parseFloat(selectedRate.total_charges || 0),
            total_cost: parseFloat(selectedRate.total_charges || 0),
            est_delivery_date: formattedEstDeliveryDate || "",
          },
        ]
      }
    ],
    status: type === "quotation" ? "Saved" : "Pending"
  };
};

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('onProceed function:', onProceed);

    if (!selectedRate) {
      alert("Please select a shipping rate before proceeding.");
      return;
    }
    onProceed();
    router.push("/bookings/reviewpage");
  };

  const handleSave = async () => {
    // First verify authentication
  const authToken = localStorage.getItem('authToken');
  if (!authToken) {
    alert('Please log in to save quotations');
    router.push('/login');
    return;
  }

    // Get current user data
  const userData = JSON.parse(localStorage.getItem('userData'));
  if (!userData) {
    alert('Session expired. Please log in again.');
    router.push('/login');
    return;
  }

  const creatorId = getCustomerIdFromToken(authToken) || userData.id;
  const quotationData = formatBookingData("quotation", creatorId);

  console.log("Final Quotation Data:", quotationData);


    if (!quotationData) return;

    try {
      // const updateUrl = `${API_BASE}/bookings/quotations/${formData.quotation_id}/updatequotation`; 
      // Use formData here
      const updateUrl = `${API_BASE}/quotations/createquotation/`; 

      const response = await fetch(updateUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" ,
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify(quotationData),
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log("Quotation updated successfully:", responseData);

        alert("Quotation created successfully")

      if (!response.ok) {
      const errorData = await response.json();
      console.error("Backend error details:", errorData);
      throw new Error(errorData.message || "Failed to create quotation");
    }  

        // Update formData with the new quotation_id if needed
      if (responseData.quotation_id) {
        setFormData(prev => ({
          ...prev,
          quotation_id: responseData.quotation_id
        }));
      }

        // Redirect to Quotations page with the new data
      // router.push(`/quotations?selectedEntity=${encodeURIComponent(JSON.stringify(responseData))}&userType=quotation`);

      router.push(`/quotations`);
      onClose();
    } else {
      const errorResponse = await response.json();
      console.error("Error Response from Backend:", errorResponse);
      alert("Error creating quotation: " + (errorResponse.message || JSON.stringify(errorResponse)));
    }
  } catch (error) {
    console.error("Full error:", error);
    alert(`Error: ${error.message}`);
  }

    if (typeof onProceed === "function") {
      onProceed();
    } else {
      console.error("onProceed is not a function");
    }
  };

  const handleProceed = () => {
    console.log('onProceed function:', onProceed);
    
    if (!formData || !formData.package_details || !formData.ship_to_address) {
      alert("Missing required booking details.");
      return;
    }

    const updatedFormData = {
      ...formData,
      selectedRate,
    };
    setFormData(updatedFormData)
    localStorage.setItem("formData", JSON.stringify(updatedFormData));

    console.log("Proceeding with FormData:", updatedFormData);

    router.push("/bookings/reviewpage");
  };

  return (
    <div className="overlay w-[1004px]">
      <div className="flex justify-between items-center">
        <h1 className="CC">Select Carrier Plan</h1>
        <FaTimesCircle onClick={onClose} className="text-xl text-[#074E73]" />
      </div>
      <div className="flex flex-col justify-center items-center">
        <div className="p-6">
          <ProgressBar steps={steps} currentStep={2} />
        </div>

        {shippingRates?.length > 0 ? (
          <ShippingTable
            shippingRates={shippingRates}
            selectedRate={selectedRate}
            handleRateSelect={handleRateSelect}
          />
        ) : (
          <p>No shipping rates available. Please try again later.</p>
        )}

        <div className="three">
          <Button type="button" onClick={handlePrevious} className="bg-gray-200 text-gray-800 hover:bg-gray-300">
            Previous
          </Button>
          <Button type="button" onClick={handleSave} className="bg-yellow-400 text-white hover:bg-yellow-500">
            Ship Later
          </Button>
          <Button type="button" onClick={handleProceed}>
            Ship Now
          </Button>
        </div>
      </div>
    </div>
  );
}

export default OverlayThree;
