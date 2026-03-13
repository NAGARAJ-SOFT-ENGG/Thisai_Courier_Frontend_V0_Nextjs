"use client";
import React, { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import useSWR from "swr";
import { API_BASE } from "@/utils/config";


const fetcher = (url) => fetch(url).then((res) => res.json());

const EntityList = dynamic(() => import('../components/entitylist'), { ssr: false });
const Bookingtable = dynamic(() => import('../components/Bookingtable'), { ssr: false });
const CombinedCharts = dynamic(() => import('../components/charts/combinedcharts'), { ssr: false });

export default function Home() {
  const { data, error } = useSWR(`${API_BASE}/agents/agentsprofilelist/`, fetcher);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [bookingData, setBookingData] = useState([]);
  const [userRole, setUserRole] = useState("");
  const [userId, setUserId] = useState("");
  const [userData, setUserData] = useState(null);

  // Get user role and ID from localStorage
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

  const fetchAgentData = useCallback(async (agent) => {
    if (!agent?.agent_email) {
      console.error("No agent email provided");
      return;
    }

    const encodedEmail = encodeURIComponent(agent.agent_email);

    try {
      let bookingUrl = `${API_BASE}/agents/${encodedEmail}/bookings/?agent_name=${encodeURIComponent(agent.agent_name)}`;

      if (userRole !== 'admin') {
        bookingUrl += `&filter_by=${userRole}&filter_value=${encodeURIComponent(userId)}`;
      }

      const bookingRes = await fetch(bookingUrl);
      setBookingData([]); // Reset before fetching new data

      if (!bookingRes.ok) {
        const errorText = await bookingRes.text();
        console.error("Booking fetch error:", errorText);
        if (errorText.includes("No bookings found")) {
          setBookingData([]);
          return;
        }
        return;
      }
      const bookingData = await bookingRes.json();
      setBookingData(bookingData.bookings || []);
    } catch (error) {
      console.error("Network error fetching agent data:", error);
      setBookingData([]);
    }
  }, [userRole, userId]);

  // Set initial selected agent and fetch data
  useEffect(() => {
    if (data && data.length > 0) {
      let agents = data;

      // For associates (thisai), show all agents
      if (userRole === 'agent') {
        // Agents should only see themselves
        agents = data.filter(agent => agent.agent_email === userId);
      }

      const sortedAgents = agents.sort((a, b) => a.agent_name.localeCompare(b.agent_name));
      const firstAgent = sortedAgents[0];
      setSelectedAgent(firstAgent);
      fetchAgentData(firstAgent);
    }
  }, [data, userRole, userId, fetchAgentData]);

  const handleEntityClick = useCallback((agent) => {
    // Allow selection if admin, associate (thisai), or the agent themselves
    if (userRole === 'admin' || userRole === 'associate' || userId === agent.agent_email) {
      setSelectedAgent(agent);
      fetchAgentData(agent);
    }
  }, [fetchAgentData, userRole, userId]);

  if (error) return <div>Failed to load agents: {error.message}</div>;
  if (!data) return <div>Loading...</div>;

  return (
    <div className="flex bg-white h-[100%] w-[100%] rounded-[12px] p-4 gap-5">
      <EntityList
        endpoint={`${API_BASE}/agents/agentsprofilelist/`}
        entityType="agent"
        onEntityClick={handleEntityClick}
        currentUser={userData}
        selectedEntity={selectedAgent}
      />
      <div className="flex w-[100%] lg:w-[100%] lg:gap-2 md:w-[100%] sm:gap-4 h-[100%] md:flex-col overflow-y-auto no-scrollbar overflow-hidden md:gap-6">
        <CombinedCharts
          entityType="agent"
          entityName={selectedAgent?.agent_name || "Agent"}
          selectedEntity={selectedAgent}
          bookings={bookingData}
          userRole={userRole}
          userId={userId}
        />
        {selectedAgent?.agent_email ? (
          <Bookingtable
            selectedEntity={selectedAgent}
            userType="agent"
            currentUser={userId}
            userRole={userRole}
            initialBookings={bookingData}
          />
        ) : (
          <div>Loading Agent Data...</div>
        )}
      </div>
    </div>
  );
}