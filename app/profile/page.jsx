'use client';

import React, { useEffect, useState } from 'react';
import Image from "next/image";
import { useRouter } from 'next/navigation';
import { FaArrowRight, FaEdit } from "react-icons/fa";
import { API_BASE } from "@/utils/config";

export default function Profile() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const getRoleBasedEndpoint = (role, email) => {
    switch (role) {
      case 'customer':
        return `/customers/${email}/profile`;
      case 'agent':
        return `/agents/${email}/profile`;
      case 'associate':
        return `/associates/${email}/profile`;
      default:
        return null;
    }
  };

  const transformProfileData = (role, data) => {
    switch (role) {
      case 'customer':
        return {
          Name: data.customer_name,
          Mobile: data.customer_mobile,
          Email: data.customer_email,
          Address: data.customer_address,
          City: data.customer_city,
          State: data.customer_state,
          Country: data.customer_country,
          Pincode: data.customer_pincode,
          Geolocation: data.customer_geolocation,
          Type: data.customer_type,
          Category: data.customer_category,
          Verification: data.verification_status,
          TaxID: data.tax_id,
          Designation: data.designation,
          Company: data.company_name,
        };
      case 'agent':
        return {
          Name: data.agent_name,
          Mobile: data.agent_mobile,
          Email: data.agent_email,
          Address: data.agent_address,
          City: data.agent_city,
          State: data.agent_state,
          Country: data.agent_country,
          Pincode: data.agent_pincode,
          Geolocation: data.agent_geolocation,
          Business: data.agent_businessname,
          TaxID: data.tax_id,
          Category: data.agent_category,
          Verification: data.verification_status,
        };
      case 'associate':
        return {
          Name: data.associates_name,
          Mobile: data.associates_mobile,
          Email: data.associates_email,
          Role: data.associates_role,
          Verification: data.verification_status,
          Remarks: data.remarks,
        };
      default:
        return {};
    }
  };

  useEffect(() => {
    const userRole = localStorage.getItem('userRole');
    const userData = localStorage.getItem('userData');

    if (!userRole || !userData) {
      router.push('/login');
      return;
    }

    const parsedData = JSON.parse(userData);
    const email = parsedData.email;
    const endpoint = getRoleBasedEndpoint(userRole, email);

    if (!endpoint) {
      console.error("Invalid user role");
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}${endpoint}`);
        if (!res.ok) throw new Error('Failed to fetch profile data');

        const data = await res.json();
        const transformed = transformProfileData(userRole, data);
        setProfileData(transformed);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) return <div className="text-center py-20 text-gray-600">Loading profile...</div>;

  return (
    <>
      <div className="flex flex-col bg-white h-full w-full rounded-[12px]">
        <div className="w-full h-[100px] bg-gradient-to-r from-[#DFF3FF] via-[#04B0F3] to-[#0070A9] rounded-t-xl"></div>

        <div className="flex flex-col h-full p-5 mt-13">
          {/* Top Bar */}
          <div className="flex w-full justify-between items-center mb-8">
            <div className="flex items-center gap-[22px]">
              <Image src="/avatar.jpg" alt="logo" width={70} height={70} />
              <div>
                <h1 className="text-gray-900 text-[25px] font-medium font-Roboto">{profileData?.Name || '-'}</h1>
                <p className="text-[#718096] text-lg font-normal font-Condensed">{profileData?.Email || '-'}</p>
              </div>
            </div>
            <button
              onClick={() => setShowConfirm(true)}
              className="flex justify-start items-center h-12 px-[22px] py-3 rounded-xl gap-3 text-white text-base font-medium font-Roboto bg-[#074e73]"
            >
              <FaArrowRight /> Logout
            </button>
          </div>

          {/* Information Card */}
          <div className="relative w-full px-4 py-5 bg-[#f1f4f7] rounded-[10px]">
            <div className="flex flex-col bg-white p-6">
              <h1 className="text-[#4972b4] text-xl font-bold font-Condensed mb-4">Information</h1>
              <div className="flex flex-wrap gap-[64px] mb-4">
                {Object.entries(profileData || {}).map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-1">
                    <p className="text-[#718096] text-[14px] font-normal font-Inria">{label}</p>
                    <h1 className="text-gray-900 text-[14px] font-normal font-Mono">{value || '-'}</h1>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Edit / Delete Buttons */}
          <div className="flex gap-4 mt-8 ml-auto">
            <button className="flex items-center h-12 px-[60px] py-3 rounded-xl gap-3 text-white text-base font-medium font-Roboto bg-[#074e73]">
              <FaEdit /> Edit
            </button>
            <button className="flex items-center h-12 px-[60px] py-3 rounded-xl gap-3 text-[#074e73] text-base font-medium font-Roboto border border-[#074e73]">
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-[90%] max-w-md">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Are you sure you want to logout?</h2>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-[#074e73] text-white rounded hover:bg-[#063f5a]"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
