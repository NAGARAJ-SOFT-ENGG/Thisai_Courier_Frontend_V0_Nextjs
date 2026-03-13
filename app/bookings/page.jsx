
"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Barchart from "../components/charts/Barchart";
import Doughnut from "../components/charts/Doughnut";
import { FaPlus } from "react-icons/fa";
import { API_BASE } from "@/utils/config";

const Bookingtable = dynamic(() => import("../components/Bookingtable"), { ssr: false });
const CombinedCharts = dynamic(() => import("../components/charts/combinedcharts"), { ssr: false });

export default function BookingPage() {
  const [bookingData, setBookingData] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);


  useEffect(() => {
    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem("userData"));
    setCurrentUser(userData);
    
    fetchBookingData();
  }, []);

  const fetchBookingData = async () => {
  try {
    const response = await fetch(`${API_BASE}/bookings/allbookingslist/`);
    const data = await response.json();
    const bookings = Array.isArray(data) ? data : data.bookings || [];
    
    if (bookings.length === 0) {
      console.log("No bookings available");
    }
    
    setBookingData(bookings);
  } catch (error) {
    console.error("Network error fetching booking data:", error);
    setBookingData([]);
  }
};

  return (
    <div className="h-[100%] w-[100%] rounded-[12px] p-4">
      <div className="flex w-[100%] lg:w-[100%] lg:gap-2 md:w-[100%] bg-white p-4 rounded-xl sm:gap-4 h-[100%] flex-col overflow-y-auto no-scrollbar overflow-hidden md:gap-6">
        <CombinedCharts 
          entityType="booking" 
          bookings={bookingData}
          userRole={currentUser?.role?.toLowerCase() || "associate"}
          userId={currentUser?.id}
        />
        <Bookingtable 
          selectedEntity={{ bookings: bookingData }} 
          userType="booking" 
          className="max-w-full overflow-hidden"
        />
      </div>
    </div>
  );
}



