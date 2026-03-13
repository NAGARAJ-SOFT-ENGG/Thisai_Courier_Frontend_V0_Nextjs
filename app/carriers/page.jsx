"use client";
import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";
import { API_BASE } from "@/utils/config";

const fetcher = (url) => fetch(url).then((res) => res.json());

const EntityList = dynamic(() => import('../components/entitylist'), { ssr: false });
const CombinedCharts = dynamic(() => import('../components/charts/combinedcharts'), { ssr: false });
const Bookingtable = dynamic(() => import('../components/Bookingtable'), { ssr: false });

export default function Home() {
  const { data, error } = useSWR(`${API_BASE}/carriers/carriersprofilelist/`, fetcher);

  const [selectedCarrier, setSelectedCarrier] = useState(null);
  const [carrierData, setCarrierData] = useState(null);
  const [bookingData, setBookingData] = useState([]);
  const [quotationsData, setQuotationsData] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [userId, setUserId] = useState("");
  const [userData, setUserData] = useState(null);

  // Get user role and ID
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    const id = localStorage.getItem("userId");
    setUserRole(role);
    setUserId(id);
  }, []);

  useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem('userData'));
    if (storedData) {
      setUserData({
        role: storedData.role?.toLowerCase(),
        id: storedData.id || storedData.email,
        email: storedData.email
      });
    }
  }, []);

  const fetchCarrierProfile = useCallback(async (carrier) => {
    if (!carrier?.carrier_email) return;

    try {
      const encodedEmail = encodeURIComponent(carrier.carrier_email);
      const res = await fetch(`${API_BASE}/carriers/${encodedEmail}/profile`);
      if (!res.ok) throw new Error(await res.text());
      const carrierProfile = await res.json();
      setCarrierData(carrierProfile);
    } catch (error) {
      console.error("Error fetching carrier profile:", error);
      setCarrierData(null);
    }
  }, []);

  const fetchBookingData = useCallback(async (carrierEmail, carrierName) => {
    try {
      const res = await fetch(`${API_BASE}/bookings/allbookingslist/`);
      if (!res.ok) throw new Error('Failed to fetch bookings');

      const data = await res.json();
      const allBookings = Array.isArray(data) ? data : data.bookings || [];
      const compareEmail = carrierEmail?.toLowerCase() || '';
      const compareName = carrierName?.toLowerCase() || '';

      const carrierBookings = allBookings.filter(booking => {
        const bookingEmail = booking.carrier_email?.toLowerCase() || '';
        const bookingName = booking.carrier_name?.toLowerCase() || '';
        const directMatch = bookingEmail === compareEmail || bookingName === compareName;

        const packageMatch = booking.package_details?.some(detail =>
          detail.carrier_email?.toLowerCase() === compareEmail ||
          detail.carrier_name?.toLowerCase() === compareName
        );

        const planMatch = booking.package_details?.some(detail =>
          detail.carrier_plans?.some(plan =>
            plan.carrier_email?.toLowerCase() === compareEmail ||
            plan.carrier_name?.toLowerCase() === compareName
          )
        );

        return directMatch || packageMatch || planMatch;
      });

      setBookingData(carrierBookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookingData([]);
    }
  }, []);

  // Initial carrier selection and data fetching
// Initial selection and data fetching
useEffect(() => {
  if (!data || data.length === 0 || !userRole || !userId || selectedCarrier) return;

  let carriers = [...data];

  if (userRole === 'carrier') {
    carriers = carriers.filter(c => c.carrier_email === userId);
  }

  const sortedCarriers = carriers.sort((a, b) =>
    (a.carrier_name || "").localeCompare(b.carrier_name || "")
  );

  const firstCarrier = sortedCarriers[0];

  if (firstCarrier) {
    setSelectedCarrier(firstCarrier); // Set it first
    fetchCarrierProfile(firstCarrier); // Then fetch profile
    fetchBookingData(firstCarrier.carrier_email, firstCarrier.carrier_name); // Then fetch bookings
  }
}, [data, userRole, userId, selectedCarrier, fetchCarrierProfile, fetchBookingData]);

  const handleEntityClick = useCallback((carrier) => {
    if (!carrier || !carrier.carrier_email) return;
    setSelectedCarrier(carrier);
    fetchCarrierProfile(carrier);
    fetchBookingData(carrier.carrier_email, carrier.carrier_name);
  }, [fetchCarrierProfile, fetchBookingData]);

  if (error) return <div>Failed to load carriers: {error.message}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div className="flex bg-white h-[100%] w-[100%] rounded-[12px] p-4 gap-5">
      <EntityList
        endpoint={`${API_BASE}/carriers/carriersprofilelist/`}
        entityType="carrier"
        onEntityClick={handleEntityClick}
        currentUser={userData}
        selectedEntity={selectedCarrier}
      />
      <div className="flex w-full lg:gap-2 md:flex-col overflow-y-auto no-scrollbar overflow-hidden md:gap-6">
        <CombinedCharts
          entityType="carrier"
          entityName={selectedCarrier?.carrier_name || "Carrier"}
          selectedEntity={selectedCarrier}
          bookings={bookingData}
          userRole={userRole}
          userId={userId}
          quotations={quotationsData}
          carrierData={carrierData}
        />
        {selectedCarrier?.carrier_email ? (
          <Bookingtable
            selectedEntity={selectedCarrier}
            bookings={bookingData}
            userType="carrier"
            currentUser={userId}
            userRole={userRole}
          />
        ) : (
          <div>Loading Carrier Data...</div>
        )}
      </div>
    </div>
  );
}
