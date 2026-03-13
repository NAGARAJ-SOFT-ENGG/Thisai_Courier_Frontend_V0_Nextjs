"use client";
import React from "react";

export default function BookingDetails({ booking, onTrackClick }) {
  if (!booking) return <div>No booking details available.</div>;

  return (
    <div className="w-full h-full flex flex-col gap-1 bg-[#ffffff] px-4 py-4 rounded-xl overflow-y-auto no-scrollbar">
      {/* Addresses */}
      <div className="flex flex-col w-full mb-8">
        <h1 className="text-[#4972b4] text-[22px] font-bold mb-4">Address</h1>
        <div className="flex justify-between gap-20">
          {/* From Address */}
          <div>
            <h2 className="text-[#718096] font-bold mb-2">From</h2>
            <p className="text-gray-900">
              {booking.from_address?.name || "-"}<br />
              {booking.from_address?.address || "-"}<br />
              {booking.from_address?.city || "-"}, {booking.from_address?.state || "-"}<br />
              {booking.from_address?.pincode || "-"}, {booking.from_address?.country || "-"}
            </p>
          </div>

          {/* To Address */}
          <div>
            <h2 className="text-[#718096] font-bold mb-2">To</h2>
            <p className="text-gray-900">
              {booking.to_address?.name || "-"}<br />
              {booking.to_address?.address || "-"}<br />
              {booking.to_address?.city || "-"}, {booking.to_address?.state || "-"}<br />
              {booking.to_address?.pincode || "-"}, {booking.to_address?.country || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Package Details & Carrier Plan side-by-side */}
      <div className="flex justify-between gap-20">
        {/* Package Details */}
        <div className="bg-blue-50 p-4 rounded-xl flex-1">
          <h2 className="text-[#4972b4] font-bold mb-4">Package Details</h2>
         {booking.booking_items?.length ? (
  <div className="text-gray-900 space-y-2">
    {booking.booking_items.map((item) => (
      <p key={item.item_id}>
        <strong>Type:</strong> {item.package_type} <br />
        <strong>Count:</strong> {item.package_count} <br />
        {/* <strong>Weight:</strong> {item.item_weight} kg <br />
        <strong>Length:</strong> {item.item_length || "-"} <br />
        <strong>Height:</strong> {item.item_height || "-"} <br />
        <strong>Width:</strong> {item.item_width || "-"} <br /> */}
      </p>
    ))}
  </div>
) : (
  <p className="text-gray-600">No package details available.</p>
)}

        </div>

        {/* Carrier Plan */}
        {booking.carrier_plan && (
          <div className="bg-blue-50 p-4 rounded-xl flex-1">
            <h2 className="text-[#4972b4] font-bold mb-4">Carrier Plan</h2>
            <p className="text-gray-900">
              <strong>Carrier:</strong> {booking.carrier_plan.carrier_name} <br />
              <strong>Plan:</strong> {booking.carrier_plan.carrier_plan} <br />
              {/* <strong>Estimated Cost:</strong> ${booking.carrier_plan.est_cost} <br />
              <strong>Estimated Delivery:</strong>{" "}
              {new Date(booking.carrier_plan.est_delivery_date).toLocaleDateString() || "-"} */}
            </p>
          </div>
        )}
      </div>

      {/* Track Button */}
      <div className="flex justify-end mt-2">
        <button
          onClick={onTrackClick}
          className="btn"
        >
          Track
        </button>
      </div>
    </div>
  );
}
