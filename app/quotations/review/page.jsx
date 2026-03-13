"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ParentOverlayManager from "@/components/CreateBookings/CreateBooking";
import { API_BASE } from "@/utils/config";

const QuotationReview = ({ selectedQuotation, onClose, formData: initialFormData }) => {
  const router = useRouter();
  const [localFormData, setLocalFormData] = useState(initialFormData || {});
  const [isLoading, setIsLoading] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [selectedRate, setSelectedRate] = useState(null);
  const [showBookingFlow, setShowBookingFlow] = useState(false);

  // Improved address display function
  const renderAddress = (address, prefix = '') => {
    if (!address) return "-";
    return (
      <>
        {/* {address[`${prefix}name`] || address.Name || "-"} <br />
        {address[`${prefix}address`] || address.Address || "-"}, <br />
        {address[`${prefix}city`] || address.City || "-"},{" "} */}
        {/* {address[`${prefix}state`] || address.StateProvinceCode || "-"} <br /> */}
        {address[`${prefix}pincode`] || address.PostalCode || "-"},{" "}<br />
        {address[`${prefix}country`] || address.CountryCode || "-"}
      </>
    );
  };


  // In your QuotationReview component, modify the useEffect that loads form data:
  useEffect(() => {
    if (!initialFormData) {
      const storedFormData = localStorage.getItem("formData");
      if (storedFormData) {
        const parsedData = JSON.parse(storedFormData);
        // console.log("Stored FormData:", parsedData);

        // Ensure customer data is properly set
        const customerData = {
          customer_id: parsedData.customer_id || null,
          customer_name: parsedData.customer_name || "",
          customer_email: parsedData.customer_email || ""
        };

        setLocalFormData(prev => ({
          ...prev,
          ...parsedData,
          ...customerData,
          ship_to_address: parsedData.ship_to_address || {}, // Ensure it exists
        }));
      }
    } else {
      setLocalFormData(prev => ({
        ...prev,
        ...initialFormData,
        ship_to_address: initialFormData.ship_to_address || {}, // Ensure it exists
      }));
    }
  }, [initialFormData]);

  // Default to first shipping rate if no rate is selected
  useEffect(() => {
    if (!selectedRate && localFormData?.shipping_rates?.length > 0) {
      setSelectedRate(localFormData.shipping_rates[0]); // Default to first rate
    }

    // Log the values of localFormData and selectedRate
    console.log("Local Form Data:", localFormData);
    // console.log("Selected Rate:", selectedRate);
  }, [localFormData, selectedRate]);

  const handleProceedToBooking = () => {
    console.log("Proceeding with Quotation:", localFormData);

    // Ensure we pass the complete quotation data including customer info
    const quotationData = {
      ...localFormData,
      customer_id: localFormData.customer_id || null,
      customer_name: localFormData.customer_name || null,
      customer_email: localFormData.customer_email || null
    };

    setShowBookingFlow(true);
    // Store the complete quotation data in localStorage
    localStorage.setItem("quotationData", JSON.stringify(quotationData));
  };
  const handleCloseOverlay = () => {
    setShowBookingFlow(false); // closes overlay
  };

  // Ensure package details are properly structured
  useEffect(() => {
    if (localFormData?.package_count > 0) {
      setLocalFormData((prevData) => ({
        ...prevData,
        package_details: Array.from(
          { length: prevData.package_count || 0 },
          (_, index) => prevData?.package_details?.[index] ?? {
            length: "",
            width: "",
            height: "",
            weight: "",
            package_type: "",
          }
        ),
      }));
    }
  }, [localFormData?.package_count]);

  // Final form submission
  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!localFormData) {
      alert("No quotation data found.");
      setIsLoading(false);
      return;
    }

    localStorage.setItem("customer_id", userData.customer_id);

    const storedCustomerId = localStorage.getItem("customer_id");

    // Construct the API request payload with corrected structure
    const transformedData = {
      // customer_id: localFormData.customer_id || 198,
      customer_id: localFormData.customer_id || parseInt(storedCustomerId),
      from_pincode: localFormData.from_pincode,
      to_pincode: localFormData.to_pincode,
      ship_to_address: {
        to_name: localFormData.ship_to_address?.Name || "-",
        to_mobile: localFormData.ship_to_address?.Mobile || "-",
        to_email: localFormData.ship_to_address?.Email || "-",
        to_address: localFormData.ship_to_address?.Address || "-",
        to_city: localFormData.ship_to_address?.City || "-",
        to_state: localFormData.ship_to_address?.StateProvinceCode || "-",
        to_pincode: localFormData.to_pincode || "-",
        to_country: localFormData.ship_to_address?.CountryCode || "-",
      },
      ship_from_address: {
        from_name: localFormData.ship_from_address?.Name || "-",
        from_mobile: localFormData.ship_from_address?.Mobile || "-",
        from_email: localFormData.ship_from_address?.Email || "-",
        from_address: localFormData.ship_from_address?.Address || "-",
        from_city: localFormData.ship_from_address?.City || "-",
        from_state: localFormData.ship_from_address?.StateProvinceCode || "-",
        from_pincode: localFormData.from_pincode|| "-",
        from_country: localFormData.ship_from_address?.CountryCode || "-",
      },
      pickup_date: localFormData?.pickup_date || "",
      pickup_time: localFormData?.pickup_time || "",
      package_details: Array.isArray(localFormData.package_details)
        ? localFormData.package_details.map((item) => ({
          carrier_name: selectedRate?.service_name || "",
          service_code: selectedRate?.service_code || "",
          carrier_plan: selectedRate?.carrier_plan || "",
          package_count: localFormData.package_count || 1,
          est_cost: selectedRate?.total_charges || 50.0,
          total_cost: selectedRate?.total_charges || 50.0,
          est_delivery_date: selectedRate?.estimated_arrival_date
            ? new Date(selectedRate.estimated_arrival_date + " UTC").toISOString().split("T")[0]
            : "",
        }))
        : [],
      booking_items: localFormData.package_details.map((item) => ({
        weight: item.weight || 7,
        length: item.length || 20,
        width: item.width || 10,
        height: item.height || 10,
        package_type: item.package_type || "",
        package_cost: selectedRate?.total_charges || 50,
      })),
    };
          console.log("MeSSSSSSi:", transformedData);
          
    // console.log("Final Data Before Submission MAppingoes:", transformedData);
    await handleBookingSubmission(transformedData);
  };

  // Handle the final booking submission to the backend
  const handleBookingSubmission = async (finalFormData) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE}/bookings/create_booking/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalFormData),
      });

      if (!response.ok) {
        const errorResponse = await response.json();
        console.error("Error Response from Backend:", errorResponse);
        alert("Error: " + (errorResponse.message || JSON.stringify(errorResponse)));
        setIsLoading(false);
        return;
      }

      const responseData = await response.json();
      // console.log("Booking Created Successfully:", responseData);
      setShowOverlay(false);
      // router.push("/booking");

    } catch (error) {
      alert("An error occurred while submitting the booking.");
    } finally {
      setIsLoading(false);
    }
  };

  // Render package items - modified to show "-" for Document dimensions
  const renderPackageItems = () => {
    if (!localFormData?.package_details?.[0]?.package_items) {
      return <p>No items found</p>;
    }

    return localFormData.package_details[0].package_items.map((item, index) => (
      <div key={index} className="w-[320px] bg-white p-4 rounded-xl shadow-md flex flex-col gap-2">
        <h1 className="text-[#4972b4] text-[18px] font-bold font-Condensed">
          Item {index + 1}
        </h1>
        <div className="w-full flex flex-col gap-2 pb-2">
          <div className="flex justify-between">
            <p className="text-[#718096] font-Mono">Weight:</p>
            <p className="text-gray-900 font-Mono">
              {item?.weight ? `${item.weight} kg` : "-"}
            </p>
          </div>
          <div className="flex justify-between">
            <p className="text-[#718096] font-Mono">Length:</p>
            <p className="text-gray-900 font-Mono">
              {item?.package_type === 'Non-Document' ? (item?.length ? `${item.length} cm` : "-") : "-"}
            </p>
          </div>
          <div className="flex justify-between">
            <p className="text-[#718096] font-Mono">Width:</p>
            <p className="text-gray-900 font-Mono">
              {item?.package_type === 'Non-Document' ? (item?.width ? `${item.width} cm` : "-") : "-"}
            </p>
          </div>
          <div className="flex justify-between">
            <p className="text-[#718096] font-Mono">Height:</p>
            <p className="text-gray-900 font-Mono">
              {item?.package_type === 'Non-Document' ? (item?.height ? `${item.height} cm` : "-") : "-"}
            </p>
          </div>
        </div>
      </div>
    ));
  };

  if (!localFormData) {
    return <p>Loading...</p>;
  }

  return (
    <div className="w-full h-full flex flex-col gap-4 bg-[#ffffff] px-4 py-4 rounded-xl overflow-y-auto overflow-hidden no-scrollbar">
      <button
        onClick={() => router.back()}
        className="absolute top-20 right-8 text-gray-600 hover:text-red-500 text-2xl font-bold"
        aria-label="Close"
      >
        &times;
      </button>
      <div className="flex flex-col w-[660px] mb-11">
        <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
          Address
        </h1>
        <div className="flex gap-[40px]">
          {/* <div className="flex gap-[219px]"> */}
          <h1 className="text-[#718096] text-lg font-bold font-Inria">
            From
          </h1>
          <p className="text-gray-900 text-base font-normal font-Mono">
            {renderAddress(localFormData.address?.ship_from || localFormData.ship_from_address)}
            {localFormData.address?.ship_from?.country_code && (
              <>
                <br />
                {localFormData.address.ship_from.country_code}
               
                
              </>
            )}
             <br />
            {localFormData.from_pincode ? `Pincode: ${localFormData.from_pincode}` : ""}

          </p>
          {/* </div> */}

          <h1 className="text-[#718096] text-lg font-bold font-Inria pl-32">To</h1>
          <p className="text-gray-900 text-base font-normal font-Mono">
            {renderAddress(localFormData.address?.ship_to || localFormData.ship_to_address)}
            {localFormData.address?.ship_to?.country_code && (
              <>
                <br />
                {localFormData.address.ship_to.country_code}
               
                
              </>
            )}
             <br />
            {localFormData.to_pincode ? `Pincode: ${localFormData.to_pincode}` : ""}
          </p>
        </div>
      </div>

      {/* Package & Instructions */}
      <div className="flex w-full justify-between">
        <div className="flex flex-col w-[35%] gap-[16px]">
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Package Details
          </h1>
          <div className="flex flex-col gap-[10px]">

            <div className="flex gap-[120px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Date of Quote
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details &&
                  localFormData.package_details.length > 0 &&
                  localFormData.package_details[0].booking_date
                  ? (() => {
                    const date = new Date(localFormData.package_details[0].booking_date);

                    const optionsDate = {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      timeZone: "Asia/Kolkata",
                    };

                    const optionsTime = {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                      timeZone: "Asia/Kolkata",
                    };

                    const formattedDate = date.toLocaleDateString("en-GB", optionsDate);
                    const formattedTime = date.toLocaleTimeString("en-US", optionsTime);

                    return `${formattedDate} ${formattedTime}`;
                  })()
                  : "-"}
              </p>
            </div>

            <div className="flex gap-[120px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                No. of Packages
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.package_items?.length || localFormData.package_count || "-"}
              </p>
            </div>
            <div className="flex gap-[148px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Pickup Date
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.pickup_date
                  ? (() => {
                    // Format YYYY-MM-DD as DD MMM YYYY without Date object
                    const [year, month, day] = localFormData.package_details[0].pickup_date.split('-');
                    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                    return `${day} ${months[parseInt(month, 10) - 1]} ${year}`;
                  })()
                  : "-"}
              </p>
            </div>
            <div className="flex gap-[144px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Pickup Time
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.pickup_date
                  ? (() => {
                    const date = new Date(localFormData.package_details[0].pickup_date);
                    const options = {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                      timeZone: "America/New_York",
                    };
                    return date.toLocaleTimeString("en-US", options); // e.g., 08:31 PM
                  })()
                  : "-"}
              </p>
            </div>

            <div className="flex gap-[130px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Package Type
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono px-2 rounded">
                {localFormData.package_details?.[0]?.package_items?.[0]?.package_type || "-"}
              </p>
            </div>
          </div>
        </div>
        {/* carrier plan display */}
        <div className="flex flex-col w-[35%] gap-[16px]">
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Carrier
          </h1>
          <div className="flex flex-col gap-[10px]">
            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Carrier Name
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.carrier_plans?.[0]?.carrier_name || "-"}

              </p>
            </div>

            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Carrier Plan
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.carrier_plans?.[0]?.carrier_plan || "-"}

              </p>
            </div>

            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Est. Cost
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                ${localFormData.package_details?.[0]?.carrier_plans?.[0]?.total_cost || "-"}
              </p>
            </div>

            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Est. Arrival Date
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {localFormData.package_details?.[0]?.carrier_plans?.[0]?.est_delivery_date
                  ? new Date(localFormData.package_details[0].carrier_plans[0].est_delivery_date).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })
                  : "-"}
              </p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-1 w-[25%]">
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Instructions
          </h1>
          <div className="w-[290px] p-4 bg-neutral-50 rounded-xl shadow-[0px_0px_1px_0px_rgba(0,0,0,0.25)] justify-start items-start">
            Instruction
          </div>
        </div>
      </div>

      <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
        Item Details
      </h1>
      <div className="w-full flex gap-3 bg-[#edf2fa] p-4 rounded-xl shadow-md"> {renderPackageItems()}</div>

      <div className="flex justify-end">

        <button
          type="button"
          className="submit px-2 py-2 bg-red-500 text-white rounded-md"
          onClick={handleProceedToBooking} // Open overlay instead of submitting
          disabled={isLoading}
        >
          {isLoading ? "Processing..." : "Proceed"}
        </button>

        {showBookingFlow && (
          <div className="modal-overlay">
            <ParentOverlayManager
              onClose={handleCloseOverlay}
              startFromQuotation={true}
              quotationData={selectedQuotation || localFormData}
            />
          </div>
        )}


      </div>
    </div>
  );
};

export default QuotationReview;

