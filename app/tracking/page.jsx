// "use client";
// import React, { useState, useEffect, useCallback } from "react";
// import dynamic from "next/dynamic";
// import useSWR from "swr";
// import { API_BASE } from "@/utils/config";

// const TrackingList = dynamic(() => import("../components/trackingList"), { ssr: false });
// const TrackingStepper = dynamic(() => import("../components/Stepper"), { ssr: false });

// const fetcher = (url) => fetch(url).then((res) => res.json());

// export default function TrackingPage() {
//   const { data, error } = useSWR(`${API_BASE}/tracking/bookinglistfortracking/`, fetcher);
//   const [selectedTracking, setSelectedTracking] = useState(null);
//   const [trackingDetails, setTrackingDetails] = useState(null);
//   const [userData, setUserData] = useState(null);
//   const [isTrackingDetailsLoading, setIsTrackingDetailsLoading] = useState(false);

//   useEffect(() => {
//     const stored = JSON.parse(localStorage.getItem("userData"));
//     if (stored) {
//       setUserData({
//         role: stored.role?.toLowerCase(),
//         id: stored.id || stored.email,
//         email: stored.email
//       });
//     }
//   }, []);

// const fetchTrackingDetails = useCallback(async (inquiryNumber) => {
//   setIsTrackingDetailsLoading(true); // Start loading
//   try {
//     const res = await fetch(`${API_BASE}/tracking/tracking/ups/${inquiryNumber}`);
//     if (!res.ok) {
//       console.error("Failed to fetch tracking data");
//       setTrackingDetails(null);
//       return;
//     }

//     const data = await res.json();
//     setTrackingDetails(data);
//   } catch (error) {
//     console.error("Error fetching tracking data:", error);
//     setTrackingDetails(null);
//   } finally {
//     setIsTrackingDetailsLoading(false); // Stop loading
//   }
// }, []);


//   const handleEntityClick = useCallback((trackingEntity) => {
//     const inquiryNumber = trackingEntity?.inquiry_number;
//     if (inquiryNumber) {
//       setSelectedTracking(trackingEntity);
//       fetchTrackingDetails(inquiryNumber);
//     }
//   }, [fetchTrackingDetails]);

// const transformedTrackingData = Array.isArray(data)
//   ? data.map((b) => {
//       const bookingDate = b.booking_date ? new Date(b.booking_date) : null;

//       const formattedDateTime = bookingDate
//         ? `${bookingDate.getDate().toString().padStart(2, '0')}/${
//             (bookingDate.getMonth() + 1).toString().padStart(2, '0')
//           }/${bookingDate.getFullYear()} | ${bookingDate
//             .getHours()
//             .toString()
//             .padStart(2, '0')}:${bookingDate
//             .getMinutes()
//             .toString()
//             .padStart(2, '0')}`
//         : "N/A";

//       const formatAddress = (addr) => {
//         if (!addr) return "N/A";
//         const { name, address, city, state, country, pincode } = addr;
//         return `${name || "Unknown"},${pincode || ""}`;
//       };

//       const fromAddress = formatAddress(b.from_address);
//       const toAddress = formatAddress(b.to_address);

//       return {
//         tracking_id: b.booking_id,
//         tracking_name: fromAddress,      // Previously tracking_number
//         tracking_email: toAddress,       // Previously booking_by
//         tracking_mobile: formattedDateTime,
//         tracking_category: "tier_1",
//         inquiry_number: b.tracking_number || null,
//       };
//     })
//   : [];


//   if (error) return <div className="text-red-500">Failed to load tracking inquiries: {error.message}</div>;
//   if (!data) return <div>Loading tracking inquiries...</div>;

//   return (
//     <div className="flex bg-white h-full w-full rounded-[12px] p-4 gap-5">
// <TrackingList
//   entityType="tracking"
//   customData={transformedTrackingData}
//   currentUser={userData}
//   selectedTracking={selectedTracking}
//   onTrackingClick={(item) => handleEntityClick(item)} // ✅ MATCHES!
// />
//      <div className="flex flex-col w-full h-full overflow-y-auto no-scrollbar">
//   {isTrackingDetailsLoading ? (
//     <div className="text-center text-blue-600 mt-10 animate-pulse">
//       Loading tracking details...
//     </div>
//   ) : trackingDetails ? (
//     <TrackingStepper trackingData={trackingDetails} />
//   ) : (
//     <div className="text-center text-gray-500 mt-10">
//       Select a tracking item to view its progress.
//     </div>
//   )}
// </div>

//     </div>
//   );
// }
"use client";
import React, { useState, useEffect, useCallback } from "react";
import { API_BASE } from "@/utils/config";
import useSWR from "swr";
import dynamic from "next/dynamic";

const TrackingList = dynamic(() => import("../components/trackingList"), { ssr: false });
const TrackingStepper = dynamic(() => import("../components/Stepper"), { ssr: false });
const BookingDetails = dynamic(() => import("../components/trackingBookingDetails"), { ssr: false });



const fetcher = (url) => fetch(url).then((res) => res.json());

export default function TrackingPage() {
  const { data: bookings, error } = useSWR(
    `${API_BASE}/tracking/bookinglistfortracking/`,
    fetcher
  );

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showTracking, setShowTracking] = useState(false);
  const [trackingDetails, setTrackingDetails] = useState(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);

  useEffect(() => {
    if (bookings?.length && !selectedBooking) {
      setSelectedBooking(bookings[0]);
    }
  }, [bookings, selectedBooking]);

  const fetchTrackingDetails = useCallback(async (inquiryNumber) => {
    setIsTrackingLoading(true);
    try {
      const response = await fetch(`${API_BASE}/tracking/tracking/ups/${inquiryNumber}`);
      if (!response.ok) throw new Error("Failed to fetch tracking info");
      const data = await response.json();
      setTrackingDetails(data);
    } catch (error) {
      console.error("Tracking fetch error:", error);
      setTrackingDetails(null);
    } finally {
      setIsTrackingLoading(false);
    }
  }, []);

  const handleBookingClick = (booking) => {
    setSelectedBooking(booking);
    setShowTracking(false);
  };

  const handleTrackClick = () => {
    const trackingNum = selectedBooking?.tracking_number;
    if (trackingNum) {
      fetchTrackingDetails(trackingNum);
      setShowTracking(true);
    }
  };

  const handleBackClick = () => {
    setShowTracking(false);
  };

  if (error) return <div className="text-red-500">Failed to load bookings.</div>;
  if (!bookings) return <div>Loading bookings...</div>;

  return (
    <div className="flex bg-white h-full w-full rounded-[12px] p-4 gap-5">
      <TrackingList
        customData={bookings}
        selectedTracking={selectedBooking}
        onTrackingClick={handleBookingClick}
      />

      <div className="flex flex-col w-full h-full overflow-y-auto no-scrollbar">
        {showTracking ? (
          isTrackingLoading ? (
            <div className="text-center text-blue-600 mt-10 animate-pulse">
              Loading tracking details...
            </div>
          ) : (
            <TrackingStepper trackingData={trackingDetails} onBackClick={handleBackClick} />
          )
        ) : selectedBooking ? (
          <BookingDetails booking={selectedBooking} onTrackClick={handleTrackClick} />
        ) : (
          <div className="text-center text-gray-500 mt-10">No booking selected.</div>
        )}
      </div>
    </div>
  );
}
