"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ShipmentComponent from "@/components/ShipmentLable/ShipmentComponent";
import { API_BASE } from "@/utils/config";


const BookingReviewPage = ({ onClose, formData: initialFormData }) => {
  const router = useRouter();
  const [localFormData, setLocalFormData] = useState(initialFormData || null);
  const [labelPath, setLabelPath] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showShipment, setShowShipment] = useState(false);
  const [shipmentResponse, setShipmentResponse] = useState(null);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [customerId, setCustomerId] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem("userData"));
    const token = localStorage.getItem("authToken");

    if (userData && userData.id) {
      setCustomerId(userData.id);
    }

    if (token) {
      setAuthToken(token);
    }
    if (!initialFormData) {
      const storedFormData = localStorage.getItem("formData");
      console.log("Stored FormData:", storedFormData);
      if (storedFormData) {
        setLocalFormData(JSON.parse(storedFormData));
      }
    } else {
      setLocalFormData(initialFormData);
    }
  }, [initialFormData]);

  const formatAPIDate = (dateString) => {
    if (!dateString) return "";

    try {
      // Parse the displayed date string (e.g., "June 04, 2025")
      const date = new Date(dateString);

      // Convert to YYYY-MM-DD format in local timezone
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    } catch (e) {
      console.error("Error formatting date:", e);
      return "";
    }
  };

  useEffect(() => {
    if (
      localFormData &&
      localFormData.package_count > 0 &&
      (!localFormData.package_details || localFormData.package_details.length !== localFormData.package_count)
    ) {
      setLocalFormData((prevData) => {
        const updatedPackageDetails = Array.from({ length: prevData.package_count }, (_, index) => {
          return prevData.package_details?.[index] ?? {
            length: "",
            width: "",
            height: "",
            weight: "",
            package_type: "",
          };
        });
        return { ...prevData, package_details: updatedPackageDetails };
      });
    }
  }, [localFormData?.package_count]);

  useEffect(() => {
    if (localFormData && !localFormData.booking_date) {
      setLocalFormData(prev => ({
        ...prev,
        booking_date: new Date().toISOString(),
      }));
    }
  }, [localFormData]);



  useEffect(() => {
    if (shipmentResponse?.tracking_number) {
      setTrackingNumber(shipmentResponse.tracking_number);
    }
  }, [shipmentResponse]);

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (!localFormData) {
      alert("No booking data found.");
      setIsLoading(false);
      return;
    }

    if (!customerId) {
      alert("Please log in to complete booking.");
      router.push("/login");
      setIsLoading(false);
      return;
    }


    // Enhanced address validation
    const validateAddress = (address, addressType) => {
      const addressObj = address || {};
      const city = (addressObj.City || addressObj.city || "").trim();
      const state = (addressObj.StateProvinceCode || addressObj.state || "").trim(); // check for both
      const postalCode = (addressObj.PostalCode || addressObj.pincode || "").trim();

      if (!city || !state) {
        throw new Error(
          `${addressType} address is missing required fields: ` +
          `${!city ? 'city' : ''}${!city && !state ? ' and ' : ''}${!state ? 'state' : ''}`
        );
      }

      if (postalCode === '93063' && state !== 'CA') {
        throw new Error(
          `Postal code 93063 is invalid for ${state}. It belongs to California (CA).`
        );
      }
    };

    try {
      // Validate both addresses
      validateAddress(localFormData.ship_from_address, "Ship From");
      validateAddress(localFormData.ship_to_address, "Ship To");

      // Transform data for API
      const getAddressField = (address, field) => {
        const addressObj = address || {};
        return addressObj[field] ||
          addressObj[field.charAt(0).toUpperCase() + field.slice(1)] ||
          "";
      };

      const userData = JSON.parse(localStorage.getItem("userData"));
      const bookingBy = userData?.email || `Customer ${customerId}`;

      // Set default dimensions based on package type
      const packageItems = localFormData.package_details.map(item => {
        const isDocument = item.package_type === "Document";
        return {
          weight: Number(item.weight) || 0,
          length: isDocument ? 0 : Number(item.length) || 0, // Default 1 for documents
          width: isDocument ? 0 : Number(item.width) || 0,   // Default 1 for documents
          height: isDocument ? 0 : Number(item.height) || 0, // Default 1 for documents
          package_type: item.package_type || "Document",
          package_count: localFormData.package_count || 1,
          package_cost: Number(localFormData?.selectedRate?.total_charges) / (localFormData.package_count || 1) || 0
        };
      });

      const transformedData = {
        // customer_id: localFormData.customer_id || 198,
        // customer_id: localFormData.customer_id || customerId,
        customer_id: localFormData.customer_id ?? null,

        ship_to_address: {
          address_name: getAddressField(localFormData.ship_to_address, 'name'),
          name: getAddressField(localFormData.ship_to_address, 'name') || localFormData.to_name,
          mobile: getAddressField(localFormData.ship_to_address, 'mobile') || localFormData.to_mobile,
          email: getAddressField(localFormData.ship_to_address, 'email') || localFormData.to_email,
          address: getAddressField(localFormData.ship_to_address, 'address') || localFormData.to_address,
          city: getAddressField(localFormData.ship_to_address, 'city'),
          state: getAddressField(localFormData.ship_to_address, 'state') ||
            getAddressField(localFormData.ship_to_address, 'StateProvinceCode'), // Make sure to check both
          pincode: getAddressField(localFormData.ship_to_address, 'postalCode') ||
            getAddressField(localFormData.ship_to_address, 'pincode'),
          country: localFormData.ship_to_address.CountryCode,
        },
        ship_from_address: {
          address_name: getAddressField(localFormData.ship_from_address, 'name'),
          name: getAddressField(localFormData.ship_from_address, 'name') || localFormData.from_name,
          mobile: getAddressField(localFormData.ship_from_address, 'mobile') || localFormData.from_mobile,
          email: getAddressField(localFormData.ship_from_address, 'email') || localFormData.from_email,
          address: getAddressField(localFormData.ship_from_address, 'address') || localFormData.from_address,
          city: getAddressField(localFormData.ship_from_address, 'city'),
          state: getAddressField(localFormData.ship_from_address, 'state') ||
            getAddressField(localFormData.ship_from_address, 'StateProvinceCode'), // Make sure to check both
          pincode: getAddressField(localFormData.ship_from_address, 'postalCode') ||
            getAddressField(localFormData.ship_from_address, 'pincode'),
          country: localFormData.ship_from_address.CountryCode
        },
        package_details: [
          {
            pickup_date: localFormData.pickup_date,
            pickup_time: localFormData.pickup_time,
            booking_date: new Date().toISOString(),
            booking_by: bookingBy,
            package_items: packageItems,
            carrier_plans: [
              {
                carrier_name: localFormData?.selectedRate?.carrier_name,
                carrier_plan: localFormData?.selectedRate?.carrier_plan,
                est_cost: parseFloat(localFormData?.selectedRate?.total_charges),
                total_cost: parseFloat(localFormData?.selectedRate?.total_charges),
                est_delivery_date: localFormData?.selectedRate?.estimated_arrival_date
                  ? formatAPIDate(localFormData.selectedRate.estimated_arrival_date)
                  : ""
              }
            ]
          }
        ],
        booking_status: "Booked"
      };

      console.log("Final Data Before Submission:", transformedData);

      const response = await fetch(`${API_BASE}/bookings/create_booking/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authToken}`
        },
        body: JSON.stringify(transformedData),
      });

      if (!response.ok) {
        const errorResponse = await response.json().catch(e => ({}));
        console.error("Error Response from Backend:", errorResponse);
        throw new Error(errorResponse.message || "Failed to create booking");
      }

      const responseData = await response.json();
      console.log("Shipment Response: ", responseData);

      if (responseData.tracking_number) {
        setTrackingNumber(responseData.tracking_number);
        setShipmentResponse(responseData);
      }

      if (responseData.label_filename) {
        const fullPath = `/shipment_labels/${responseData.label_filename.split('/').pop()}`;
        setLabelPath(fullPath);
        setShowShipment(true);
        setHasSubmitted(true);
      } else {
        alert("Booking created successfully!");
        onClose?.();
      }
    } catch (error) {
      console.error("Error submitting booking:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };


  if (!localFormData) {
    return <p>Loading...</p>;
  }
  const bookings = localFormData ? [localFormData] : [];

  const {
    ship_from_address,
    ship_to_address,
    package_count,
    pickup_date,
    pickup_time,
    package_details,
    selectedRate,
    from_name,
    from_mobile,
    from_email,
    from_address,
    from_city,
    from_state,
    from_pincode,
    from_country,
    to_name,
    to_mobile,
    to_email,
    to_address,
    to_city,
    to_state,
    to_pincode,
    to_country,
  } = localFormData || {};

  console.log("Astafirgullah: : : : : ".localFormData);
  

  return (
    <div className="w-full h-full flex flex-col gap-4 bg-black px-4 py-4 rounded-xl overflow-y-auto no-scrollbar">
      <div className="absolute top-4 right-4 z-50">
        <button
          onClick={onClose}
          className="text-white hover:text-red-500 text-2xl font-bold"
          aria-label="Close"
        >
          &times;
        </button>

      </div>
      {hasSubmitted ? (
        <>
          <h2 className="text-[#4972b4] text-[24px] font-bold font-Condensed  ">
            Shipping Label
          </h2>
          {showShipment && labelPath && trackingNumber && (
            <ShipmentComponent
              labelPath={labelPath}
              trackingNumber={trackingNumber}
              onClose={() => setShowShipment(false)}
            />
          )}
        </>
      ) : (
        <>
          {/* Address Details */}
          <div className="flex flex-col w-[660px] mb-11">
            <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
              Address
            </h1>
            <div className="flex gap-[40px]">
              <h1 className="text-[#718096] text-lg font-bold font-Inria">
                From
              </h1>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {from_name || ship_from_address?.Name || "-"} <br />
                {from_address || ship_from_address?.Address || "-"}, <br />
                {from_city || ship_from_address?.City || "-"},{" "}
                {from_state || ship_from_address?.StateProvinceCode || "-"} <br />
                {from_pincode || ship_from_address?.PostalCode || "-"},{" "}
                {from_country || ship_from_address?.CountryCode || "-"}
              </p>

              <h1 className="text-[#718096] text-lg font-bold font-Inria pl-32">
                To
              </h1>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {to_name || ship_to_address?.Name || "-"} <br />
                {to_address || ship_to_address?.Address || "-"}, <br />
                {to_city || ship_to_address?.City || "-"},{" "}
                {to_state || ship_to_address?.StateProvinceCode || "-"} <br />
                {to_pincode || ship_to_address?.PostalCode || "-"},{" "}
                {to_country || ship_to_address?.CountryCode || "-"}
              </p>
            </div>
          </div>

          {/* Package & Instructions */}
          <div className="flex  w-full justify-between">
            <div className="flex flex-col w-[35%] gap-[16px]">
              <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
                Package
              </h1>
              <div className="flex flex-col gap-[10px]">

                <div className="flex gap-[120px]">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Date of Booking
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {localFormData.booking_date
                      ? (() => {
                        const date = new Date(localFormData.booking_date);
                        return `${date.toLocaleDateString("en-GB", {
                          timeZone: "Asia/Kolkata",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })} ${date.toLocaleTimeString("en-US", {
                          timeZone: "Asia/Kolkata",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}`;
                      })()
                      : "N/A"}
                  </p>

                </div>

                <div className="flex gap-[120px]">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    No. of Packages
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {localFormData?.package_count ?? "-"}

                  </p>
                </div>
                <div className="flex gap-[148px]">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Pickup Date
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {pickup_date
                      ? (() => {
                        const date = new Date(pickup_date);
                        const day = date.getDate();
                        const month = date.toLocaleString("en-US", { month: "long" });
                        const year = date.getFullYear();
                        return `${day} ${month} ${year}`;
                      })()
                      : "Not Set"}

                  </p>
                </div>
                <div className="flex gap-[144px]">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Pickup Time
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {pickup_time
                      ? new Date(`1970-01-01T${pickup_time}Z`).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                        timeZone: "UTC", // Use UTC if your pickup_time is stored in HH:mm:ss format without timezone info
                      })
                      : "Not Set"}

                  </p>
                </div>
                <div className="flex gap-[130px]">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Package Type
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono px-2 rounded">
                    {package_details[0]?.package_type || "-"}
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
                    {selectedRate?.carrier_name || "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Carrier Plan
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {selectedRate?.carrier_plan || "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Est. Cost
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    ${selectedRate?.total_charges || "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] text-lg font-normal font-Inria">
                    Est. Delivery Date
                  </p>
                  <p className="text-gray-900 text-base font-normal font-Mono">
                    {selectedRate?.estimated_arrival_date
                      ? (() => {
                        const date = new Date(selectedRate.estimated_arrival_date);
                        const day = date.getDate();
                        const month = date.toLocaleString("en-US", { month: "long" });
                        const year = date.getFullYear();
                        return `${day} ${month} ${year}`;
                      })()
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
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
                ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
                aliquip
              </div>
            </div>
          </div>

          {/* Item Details */}
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Item
          </h1>
          <div className="w-full flex gap-3 bg-[#edf2fa] p-4 rounded-xl shadow-md">
            {localFormData?.package_details?.map((item, index) => (
              <div key={index} className="w-[320px] bg-white p-4 rounded-xl shadow-md flex flex-col gap-2">
                <h1 className="text-[#4972b4] text-[18px] font-bold font-Condensed">
                  Item {index + 1}
                </h1>
                <div className="w-full flex flex-col gap-2 pb-2">
                  <div className="flex justify-between">
                    <p className="text-[#718096] font-Mono">Length:</p>
                    <p className="text-gray-900 font-Mono">
                      {item?.length ? `${item.length} cm` : "-"}
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-[#718096] font-Mono">Width:</p>
                    <p className="text-gray-900 font-Mono">
                      {item?.width ? `${item.width} cm` : "-"}
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-[#718096] font-Mono">Height:</p>
                    <p className="text-gray-900 font-Mono">
                      {item?.height ? `${item.height} cm` : "-"}
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <p className="text-[#718096] font-Mono">Weight:</p>
                    <p className="text-gray-900 font-Mono">
                      {item?.weight ? `${item.weight} kg` : "-"}
                    </p>
                  </div>
                </div>
              </div>
            ))}

          </div>
          <div className="flex justify-end">
            <button
              type="button"
              className="submit px-2 py-2 bg-red-500 text-white rounded-md"
              onClick={handleFinalSubmit}
              disabled={isLoading}
            >
              {isLoading ? "Processing..." : "Proceed"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default BookingReviewPage;