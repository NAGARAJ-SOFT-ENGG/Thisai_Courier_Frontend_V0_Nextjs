"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";
import { API_BASE } from "@/utils/config";


const fetcher = (url) => fetch(url).then((res) => res.json());

const EntityList = dynamic(() => import('../components/entitylist'), { ssr: false });
const Bookingtable = dynamic(() => import('../components/Bookingtable'), { ssr: false });
const CombinedCharts = dynamic(() => import('../components/charts/combinedcharts'), { ssr: false });



export default function Home() {
  const { data, error } = useSWR(`${API_BASE}/customers/customerprofilelist/`, fetcher);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [bookingData, setBookingData] = useState([]);
  const [userData, setUserData] = useState(null);

  // Get user data once on component mount
 useEffect(() => {
    const storedData = JSON.parse(localStorage.getItem('userData'));
     const role = localStorage.getItem("userRole");
    if (storedData) {
      setUserData({
        role: role?.toLowerCase(),
        id: storedData.id || storedData.email,
        email: storedData.email 
      });
    }
  }, []);


  // Memoize filtered customers
  const filteredCustomers = useMemo(() => {
  if (!data) return [];
  
  let customers = [...data];
  
  if (userData?.role === 'agent') {
    customers = customers.filter(customer => 
      customer.created_by === userData.email || // Match created_by with agent's email
      customer.agent_email === userData.email    // Or match agent_email with agent's email
    );
  }
console.log('Filtered results:', customers); 
  return customers.sort((a, b) => a.customer_name.localeCompare(b.customer_name));
}, [data, userData]);

  // Fetch customer data
  const fetchCustomerData = useCallback(async (customer) => {
    if (!customer?.customer_email) return;

    const encodedEmail = encodeURIComponent(customer.customer_email);
    
    try {
      const bookingRes = await fetch(`${API_BASE}/customers/${encodedEmail}/bookinglist/`);

      let bookingData = [];
    
      if (bookingRes.ok) {
        const bookingData = await bookingRes.json();
        setBookingData(Array.isArray(bookingData?.bookings) ? bookingData.bookings : []);
      }
    } catch (error) {
      console.error("Failed to fetch booking data:", error);
      setBookingData([]);
    }
  }, []);

  // Set initial customer and fetch data
  useEffect(() => {
    if (filteredCustomers.length > 0) {
      const firstCustomer = filteredCustomers[0];
      setSelectedCustomer(firstCustomer);
      fetchCustomerData(firstCustomer);
    }
  }, [filteredCustomers, fetchCustomerData]);

  const handleEntityClick = useCallback((customer) => {
    setSelectedCustomer(customer);
    fetchCustomerData(customer);
  }, [fetchCustomerData]);

  useEffect(() => {
  console.log('Raw customer data:', data);
  console.log('Filtered customers:', filteredCustomers);
  console.log('User data:', userData);
}, [data, filteredCustomers, userData]);

  if (error) return <div>Failed to load customers: {error.message}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div className="flex bg-white h-[100%] w-[100%] rounded-[12px] p-4 gap-5">
      <EntityList
  endpoint={`${API_BASE}/customers/customerprofilelist/`}
  entityType="customer"
  onEntityClick={handleEntityClick}
  currentUser={userData}
  selectedEntity={selectedCustomer}
  preFilteredEntities={filteredCustomers}
/>
      <div className="flex w-[100%] lg:w-[100%] lg:gap-2 md:w-[100%] sm:gap-4 h-[100%] md:flex-col overflow-y-auto no-scrollbar overflow-hidden md:gap-6">
        <CombinedCharts 
          entityType="customer" 
          entityName={selectedCustomer?.customer_name || "Customer"} 
          selectedEntity={selectedCustomer} 
          bookings={bookingData}
          userRole={userData?.role}
          userId={userData?.id}
        />
        {selectedCustomer?.customer_email ? (
          <Bookingtable 
            selectedEntity={selectedCustomer} 
            bookings={bookingData} 
            userType="customer" 
            currentUser={userData}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            {userData?.role === 'agent' ? 
              "No customers available (only shows customers you created)" : 
              "No customer selected"}
          </div>
        )}
      </div>
    </div>
  );
}


