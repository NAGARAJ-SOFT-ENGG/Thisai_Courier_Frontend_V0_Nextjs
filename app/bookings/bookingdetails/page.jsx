"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { API_BASE } from "@/utils/config";

export default function BookingDetailsReview() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BookingReview />
    </Suspense>
  );
}

function BookingReview() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  const [bookingDetails, setBookingDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!bookingId) {
      setError("No booking ID provided.");
      setLoading(false);
      return;
    }


    async function fetchBookingDetails() {
      try {
        const response = await fetch(
          `${API_BASE}/bookings/allbookingslist/?booking_id=${encodeURIComponent(bookingId)}`
        );
        if (!response.ok) throw new Error(" Failed to fetch booking details");

        const data = await response.json();
        if (data.bookings && data.bookings.length > 0) {
          setBookingDetails(data.bookings[0]);
        } else {
          setError("No booking details found.");
        }
      } catch (error) {
        setError("Failed to fetch booking details.");
      } finally {
        setLoading(false);
      }
    }

    fetchBookingDetails();
  }, [bookingId]);

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

  return (
    <div className="w-full h-full flex flex-col gap-4 bg-[#ffffff] px-4 py-4 rounded-xl overflow-y-auto overflow-hidden no-scrollbar">
      <button
        onClick={() => router.back()}
        className="absolute top-20 right-8 text-gray-600 hover:text-red-500 text-2xl font-bold"
        aria-label="Close"
      >
        &times;
      </button>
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
            {bookingDetails?.ship_from_address?.name || "-"} <br />
            {bookingDetails?.ship_from_address?.address || "-"}, <br />
            {bookingDetails?.ship_from_address?.city || "-"},{" "}
            {bookingDetails?.ship_from_address?.state || "-"} <br />
            {bookingDetails?.ship_from_address?.pincode || "-"},{" "}
            {bookingDetails?.ship_from_address?.country || "-"}
          </p>

          <h1 className="text-[#718096] text-lg font-bold font-Inria pl-32">
            To
          </h1>
          <p className="text-gray-900">
            {bookingDetails?.ship_to_address?.name || "-"} <br />
            {bookingDetails?.ship_to_address?.address || "-"}, <br />
            {bookingDetails?.ship_to_address?.city || "-"},{" "}
            {bookingDetails?.ship_to_address?.state || "-"} <br />
            {bookingDetails?.ship_to_address?.pincode || "-"},{" "}
            {bookingDetails?.ship_to_address?.country || "-"}
          </p>
        </div>
      </div>

      {/* Package & Instructions */}
      <div className="flex w-full justify-between">
        <div className="flex flex-col w-[35%] gap-[16px]">
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Package
          </h1>
          <div className="flex flex-col gap-[10px]">

            <div className="flex gap-[120px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Date of Booking
              </p>
              <p className="text-gray-900">
                {bookingDetails?.package_details?.[0]?.booking_date
                  ? new Date(bookingDetails.package_details[0].booking_date).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata", // 🛠️ This ensures it shows IST
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })
                  : "-"}
              </p>

            </div>

            <div className="flex gap-[120px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                No. of Packages
              </p>
              <p className="text-gray-900">{bookingDetails?.package_details?.[0]?.package_items?.length ?? "-"}</p>
            </div>
            <div className="flex gap-[148px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Pickup Date
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">{bookingDetails?.package_details?.[0]?.pickup_date
                ? new Date(bookingDetails.package_details[0].pickup_date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })
                : "-"}
              </p>
            </div>
            <div className="flex gap-[144px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Pickup Time
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {bookingDetails?.package_details?.[0]?.pickup_time
                  ? new Date(`1970-01-01T${bookingDetails.package_details[0].pickup_time}Z`).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                    timeZone: "America/New_York", // or your specific US time zone
                  })
                  : "-"}
              </p>

            </div>
            <div className="flex gap-[130px]">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Package Type
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono px-2 rounded">
                {bookingDetails?.package_details?.[0]?.package_items?.[0]?.package_type ?? "-"}
              </p>
            </div>
          </div>
        </div>

        {/* Carrier Plan */}
        <div className="flex flex-col w-[35%] gap-[16px]">
          <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
            Carrier
          </h1>
          <div className="flex flex-col gap-[10px]">
            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Carrier Name
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">{bookingDetails?.package_details?.[0]?.carrier_plans?.[0]?.carrier_name || "-"}</p>
            </div>
            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Carrier Plan
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">{bookingDetails?.package_details?.[0]?.carrier_plans?.[0]?.carrier_plan || "-"}</p>
            </div>
            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Est. Cost
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">${bookingDetails?.package_details?.[0]?.carrier_plans?.[0]?.total_cost || "-"}</p>
            </div>
            <div className="flex justify-between">
              <p className="text-[#718096] text-lg font-normal font-Inria">
                Est. Delivery Date
              </p>
              <p className="text-gray-900 text-base font-normal font-Mono">
                {bookingDetails?.package_details?.[0]?.carrier_plans?.[0]?.est_delivery_date
                  ? new Date(bookingDetails.package_details[0].carrier_plans[0].est_delivery_date).toLocaleDateString("en-IN", {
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
            Instructions
          </div>
        </div>
      </div>


      {/* Item Details */}

      <h1 className="text-[#4972b4] text-[22px] font-bold font-Condensed">
        Item
      </h1>
      <div className="w-full flex gap-3 bg-[#edf2fa] p-4 rounded-xl shadow-md">
        {bookingDetails?.package_details?.[0]?.package_items?.length > 0 ? (
          bookingDetails.package_details[0].package_items.map((item, index) => (
            <div key={index} className="w-[320px] bg-white p-4 rounded-xl shadow-md flex flex-col gap-2">
              <h1 className="text-[#4972b4] text-[18px] font-bold font-Condensed">
                Item {index + 1}
              </h1>
              <div className="w-full flex flex-col gap-2 pb-2">
                <div className="flex justify-between">
                  <p className="text-[#718096] font-Mono">Length:</p>
                  <p className="text-gray-900 font-Mono">
                    {item.length ? `${item.length} ${item.length_unit || "cm"}` : "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] font-Mono">Width:</p>
                  <p className="text-gray-900 font-Mono">
                    {item.width ? `${item.width} ${item.width_unit || "cm"}` : "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] font-Mono">Height:</p>
                  <p className="text-gray-900 font-Mono">
                    {item.height ? `${item.height} ${item.height_unit || "cm"}` : "-"}
                  </p>
                </div>
                <div className="flex justify-between">
                  <p className="text-[#718096] font-Mono">Weight:</p>
                  <p className="text-gray-900 font-Mono">
                    {item.weight ? `${item.weight} ${item.weight_unit || "kg"}` : "-"}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No items found.</p>
        )}

      </div>
    </div>
  );
};
