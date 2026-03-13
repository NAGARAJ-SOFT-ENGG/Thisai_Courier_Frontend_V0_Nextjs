"use client";

import React from "react";
import { FaCheckCircle, FaArrowLeft } from "react-icons/fa";
import { formatUPSDateTime } from "../utils/upsDateTimeFormatter";

const TrackingStepper = ({ trackingData, onBackClick }) => {
  const activities = (
    trackingData?.trackResponse?.shipment?.[0]?.package?.[0]?.activity || []
  ).slice().reverse(); // Reverse for newest on top

  if (!activities.length) {
    return (
      <div className="text-gray-500 text-center mt-4">
        No tracking activity available.
      </div>
    );
  }

  return (
    <div className="relative ml-10">
      {/* Back button */}
      <button
        onClick={onBackClick}
        className="flex items-center text-blue-600 mb-4 gap-2"
      >
        <FaArrowLeft />
        <span>Back to Booking</span>
      </button>

      {/* Persistent vertical line behind all steps */}
      <div
        className="absolute left-3 w-0.5 bg-blue-500 rounded"
        style={{
          top: '3.5rem', // moved down slightly to start below the back button
          bottom: '1.5rem',
        }}
      />

      {/* Steps */}
      <div className="flex flex-col gap-10 py-4">
        {activities.map((activity, index) => {
  const {
    status: { description, code } = {},
    date,
    time,
    gmtOffset,
    location: { address } = {},
    statusCode,
  } = activity;

  const locationString = [address?.city, address?.stateProvince, address?.countryCode]
    .filter(Boolean)
    .join(", ");

  const formattedDateTime = formatUPSDateTime(date, time, gmtOffset);

  const isPositiveCode = (code) => {
    // Define the short codes that indicate success/movement
    const positiveCodes = ["AR", "DP", "OR", "PU", "RZ", "BB", "DA"];
    return positiveCodes.includes(code);
  };

  return (
    <div key={index} className="relative flex items-start gap-4">
      {/* Icon */}
      <div className="relative z-20 flex items-center justify-center w-6 h-6 bg-white rounded-full border border-blue-500">
        {isPositiveCode(code) && (
          <FaCheckCircle className="text-blue-600 w-4 h-4" />
        )}
      </div>

      {/* Step content */}
      <div className="bg-white p-4 rounded-md shadow-sm border w-full">
        <p className="text-gray-900 font-semibold">{description}</p>
        <p className="text-sm text-gray-600">
          {locationString || "Location Not Mentioned"}
        </p>
        <p className="text-xs text-gray-500">{formattedDateTime}</p>
        <p className="text-xs text-gray-400">{code}</p>
      </div>
    </div>
  );
})}

      </div>
    </div>
  );
};

export default TrackingStepper;


