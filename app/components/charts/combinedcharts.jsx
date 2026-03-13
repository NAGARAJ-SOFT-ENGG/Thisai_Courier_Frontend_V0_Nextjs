"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Barchart from './Barchart';
import Doughnut from './Doughnut';
import Modal from "../Overlays/modal";
import ProfileTab from '../profileTab';
import { FaEye, FaPlus, FaWallet } from 'react-icons/fa';

function CombinedCharts({ 
  entityType, 
  entityName, 
  selectedEntity: initialSelectedEntity, 
  bookings = [], 
  quotations = [], 
  userRole, 
  userId ,
  carrierData
}) {
  const [showProfile, setShowProfile] = useState(false);
  const [showCharts, setShowCharts] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [selectedEntity, setSelectedEntity] = useState({});

  useEffect(() => {
    setSelectedEntity(initialSelectedEntity || {});
  }, [initialSelectedEntity]);

  const getFieldNameByEntityType = useMemo(() => {
    const role = userRole?.toLowerCase();
    
    if (entityType === 'customer') return 'carrier_plan';
    if (entityType === 'agent') return role === 'agent' ? 'customer_name' : 'carrier_name';
    if (entityType === 'carrier') return 'carrier_plan';
    if (entityType === 'booking') return role === 'associate' ? 'booking_status' : 'carrier_name';
    return 'carrier_name';
  }, [entityType, userRole]);

  useEffect(() => {
    setShowProfile(false);
  }, [selectedEntity]);

  const handleEyeIconClick = () => {
    setShowProfile((prev) => !prev);
    setShowCharts(true);
  };

  const handleEdit = (isEditing, editData) => {
    setIsEditing(isEditing);
    setEditData(editData);
  };

  const closeModal = () => {
    setIsEditing(false);
    setEditData(null);
    setShowModal(false);
  };

  const filterDataByRole = useMemo(() => {
    return (data) => {
      if (!userRole || !userId) return data;
      
      const lowerRole = userRole.toLowerCase();
      const id = userId;
      
      let userEmail = '';
      try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        userEmail = userData?.email || '';
      } catch (e) {
        console.error('Error parsing user data:', e);
      }

      if (['admin', 'associate', 'thisai'].includes(lowerRole)) {
        return data;
      }
      
      if (lowerRole === 'agent') {
        if (entityType === 'customer') {
          return data;
        }
        return data.filter(item => {
          const agentMatch = item.agent_id == id ||
            item.agent_email === userEmail ||
            item.created_by == id ||
            item.booking_by == id;

          const packageMatch = item.package_details?.some(detail =>
            detail.agent_id == id ||
            detail.agent_email === userEmail ||
            detail.created_by == id
          );

          return agentMatch || packageMatch;
        });
      }

      if (lowerRole === 'customer') {
        return data.filter(item => {
          return item.customer_id == id ||
                 item.customer_email === userEmail ||
                 item.booking_by == id ||
                 item.package_details?.some(detail => 
                   detail.customer_id == id || 
                   detail.customer_email === userEmail
                 );
        });
      }
      
      return data;
    };
  }, [userRole, userId, entityType]);

  const filteredBookings = useMemo(() => {
    const result = filterDataByRole(Array.isArray(bookings) ? bookings : []);
    return result;
  }, [bookings, filterDataByRole]);

  const filteredQuotations = useMemo(() => {
    const result = filterDataByRole(Array.isArray(quotations) ? quotations : []);
    return result;
  }, [quotations, filterDataByRole]);

  useEffect(() => {
    if (entityType === 'customer') {
      if (userRole?.toLowerCase() === 'agent') {
        const agentCustomers = filteredBookings.filter(booking => 
          booking.created_by == userId || 
          booking.agent_id == userId ||
          booking.agent_email === userId
        );
        
        if (agentCustomers.length > 0 && !selectedEntity.customer_id) {
          setSelectedEntity(agentCustomers[0]);
        }
      } else if (initialSelectedEntity?.customer_id) {
        setSelectedEntity(initialSelectedEntity);
      }
    } else {
      setSelectedEntity(initialSelectedEntity || {});
    }
  }, [initialSelectedEntity, filteredBookings, userRole, userId, entityType]);

  const countOccurrences = (items, key) => {
    const counts = {};
    items.forEach(item => {
      const value = item[key];
      if (value) {
        counts[value] = (counts[value] || 0) + 1;
      }
      
      if (item.package_details) {
        item.package_details.forEach(detail => {
          const detailValue = detail[key];
          if (detailValue) {
            counts[detailValue] = (counts[detailValue] || 0) + 1;
          }
        });
      }
    });
    return counts;
  };

  
// ...existing code...

const getChartData = useMemo(() => {
  // --- CARRIER PAGE: Bar chart shows plan names/counts from carrier_plans ---
  if (entityType === 'carrier') {
    const plansArr = selectedEntity?.carrier_plans?.length
      ? selectedEntity.carrier_plans
      : carrierData?.carrier_plans?.length
        ? carrierData.carrier_plans
        : [];
    const planCounts = {};
    plansArr.forEach(plan => {
      const planName = plan.carrier_plan || 'Unnamed Plan';
      planCounts[planName] = (planCounts[planName] || 0) + 1;
    });
    const sortedEntries = Object.entries(planCounts)
      .sort((a, b) => b[1] - a[1]);
    return {
      labels: sortedEntries.length > 0 ? sortedEntries.map(([label]) => label) : ['No Plans'],
      values: sortedEntries.length > 0 ? sortedEntries.map(([_, count]) => count) : [0]
    };
  }

  // --- CUSTOMER & AGENT: Bar chart shows carrier names ---
  let combinedData = entityType === 'booking' ? [...bookings] : [...filteredBookings, ...filteredQuotations];
  if (entityType === 'customer' && selectedEntity?.customer_id) {
    combinedData = combinedData.filter(item =>
      item.customer_id === selectedEntity.customer_id ||
      item.customer_email === selectedEntity.customer_email
    );
  }
  let labels = [];
  let values = [];
  if (entityType === 'customer' || entityType === 'agent') {
    const carrierNames = [];
    combinedData.forEach(item => {
      if (item.carrier_name) carrierNames.push(item.carrier_name);
      if (item.package_details) {
        item.package_details.forEach(detail => {
          if (detail.carrier_plans) {
            detail.carrier_plans.forEach(plan => {
              if (plan.carrier_name) carrierNames.push(plan.carrier_name);
            });
          }
          if (detail.carrier_name) carrierNames.push(detail.carrier_name);
        });
      }
    });
    const counts = carrierNames.reduce((acc, name) => {
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});
    labels = Object.keys(counts).length ? Object.keys(counts) : ['No Carriers'];
    values = Object.keys(counts).length ? Object.values(counts) : [0];
  } else if (entityType === 'booking') {
    // --- BOOKING: Bar chart shows carrier plans ---
    const plans = [];
    combinedData.forEach(item => {
      if (item.carrier_plan) plans.push(item.carrier_plan);
      if (item.package_details) {
        item.package_details.forEach(detail => {
          if (detail.carrier_plan) plans.push(detail.carrier_plan);
          if (detail.carrier_plans) {
            detail.carrier_plans.forEach(plan => {
              if (plan.carrier_plan) plans.push(plan.carrier_plan);
            });
          }
        });
      }
    });
    const counts = plans.reduce((acc, plan) => {
      acc[plan] = (acc[plan] || 0) + 1;
      return acc;
    }, {});
    labels = Object.keys(counts).length ? Object.keys(counts) : ['No Plans'];
    values = Object.keys(counts).length ? Object.values(counts) : [0];
  } else {
    labels = ['No Data Available'];
    values = [0];
  }
  return { labels, values };
}, [filteredBookings, filteredQuotations, bookings, entityType, selectedEntity, carrierData]);

const getDoughnutData = useMemo(() => {
  let labels = [];
  let counts = [];
  let colors = [];

  if (entityType === 'carrier') {
    // Get the carrier name from either selectedEntity or carrierData
    const carrierName = selectedEntity?.carrier_name || carrierData?.carrier_name;

    if (!carrierName) {
      return {
        pageType: entityType,
        data: {
          labels: ['Select a Carrier'],
          counts: [0],
          colors: ['#f0f0f0'],
          isEmpty: true
        }
      };
    }

    // Initialize counters
    let bookedCount = 0;
    let pendingCount = 0;
    let completedCount = 0;

    // Count bookings for this carrier by status
    bookings.forEach(booking => {
      // Only count if this booking is for the selected carrier
      let matched = false;
      if (booking.carrier_name === carrierName) matched = true;
      if (booking.package_details) {
        booking.package_details.forEach(detail => {
          if (detail.carrier_name === carrierName) matched = true;
          if (detail.carrier_plans) {
            detail.carrier_plans.forEach(plan => {
              if (plan.carrier_name === carrierName) matched = true;
            });
          }
        });
      }
      if (matched) {
        if (booking.booking_status === 'Booked') bookedCount++;
        else if (booking.booking_status === 'Pending') pendingCount++;
        else if (booking.booking_status === 'Completed') completedCount++;
      }
    });

    const totalBookings = bookedCount + pendingCount + completedCount;

    if (totalBookings > 0) {
      labels = ['Booked', 'Pending', 'Completed'];
      counts = [bookedCount, pendingCount, completedCount];
      colors = ['#36A2EB', '#FFCE56', '#4BC0C0'];
    } else {
      return {
        pageType: entityType,
        data: {
          labels: [`${carrierName} has no bookings yet`],
          counts: [0],
          colors: ['#f5f5f5'],
          isEmpty: true
        }
      };
    }
  } else if (entityType === 'customer') {
    const allowed = ['Booked', 'Pending', 'Cancelled'];
    const statusCounts = allowed.reduce((acc, label) => {
      acc[label] = 0;
      return acc;
    }, {});
    let combinedData = entityType === 'booking' ? [...bookings] : [...filteredBookings, ...filteredQuotations];
    if (entityType === 'customer' && selectedEntity?.customer_id) {
      combinedData = combinedData.filter(item =>
        item.customer_id === selectedEntity.customer_id ||
        item.customer_email === selectedEntity.customer_email
      );
    }
    combinedData.forEach(item => {
      if (allowed.includes(item.booking_status)) statusCounts[item.booking_status]++;
    });
    labels = allowed;
    counts = allowed.map(label => statusCounts[label]);
    colors = ['#36a2eb', '#ffce56', '#ff6384'];
  } else if (entityType === 'agent') {
    const allowed = ['Document', 'Non-Document'];
    const typeCounts = allowed.reduce((acc, label) => {
      acc[label] = 0;
      return acc;
    }, {});
    let combinedData = entityType === 'booking' ? [...bookings] : [...filteredBookings, ...filteredQuotations];
    combinedData.forEach(item => {
      if (item.package_details) {
        item.package_details.forEach(detail => {
          if (detail.package_items) {
            detail.package_items.forEach(pkg => {
              if (allowed.includes(pkg.package_type)) typeCounts[pkg.package_type]++;
            });
          }
        });
      }
    });
    labels = allowed;
    counts = allowed.map(label => typeCounts[label]);
    colors = ['#FFCE56', '#36A2EB'];
  } else if (entityType === 'booking') {
  // Show booking status breakdown for all bookings
  const allowed = ['Booked', 'Pending', 'Cancelled'];
  const statusCounts = allowed.reduce((acc, label) => {
    acc[label] = 0;
    return acc;
  }, {});
  bookings.forEach(item => {
    if (allowed.includes(item.booking_status)) statusCounts[item.booking_status]++;
  });
  labels = allowed;
  counts = allowed.map(label => statusCounts[label]);
  colors = ['#36a2eb', '#ffce56', '#ff6384'];
} else {
    labels = ['No Data Available'];
    counts = [0];
    colors = ['#cccccc'];
  }

  return {
    pageType: entityType,
    data: {
      labels,
      counts,
      colors,
    }
  };
}, [bookings, entityType, selectedEntity, carrierData, filteredBookings, filteredQuotations]);
// ...existing code...
  const handleCreateClick = () => {
    setShowModal(true);
    setEditData(null);
  };

  const canCreate = (
    ['admin', 'associate', 'thisai'].includes(userRole?.toLowerCase()) ||
    (userRole?.toLowerCase() === 'agent' && entityType !== 'agent') ||
    (userRole?.toLowerCase() === 'customer' && entityType === 'booking')
  );

  const isProfileEnabled = ['customer', 'agent', 'associate', 'carrier'].includes(entityType) && 
    (selectedEntity?.customer_id || selectedEntity?.agent_id || selectedEntity?.associates_id || selectedEntity?.carrier_id);

  return (
    <div className="w-[600px] flex gap-5 md:w-[100%]">
      <div className='flex flex-col items-center gap-2 w-full'>
        <div className='w-full h-full flex justify-between mb-4 gap-4'>
          <div className='flex items-center gap-4'>
            <h1 className="text-gray-900 text-xl font-bold font-Mono">
              {entityName}
            </h1>

            {isProfileEnabled && (
              <div className="flex gap-4">
                <FaEye className="text-xl text-[#074E73] cursor-pointer" onClick={handleEyeIconClick} />
                <FaWallet className="text-xl text-[#074E73] cursor-pointer" />
              </div>
            )}
          </div>

          {canCreate && (
            <button 
              onClick={handleCreateClick} 
              className="flex items-center gap-2 h-12 text-white px-[22px] py-4 bg-[#074E73] rounded-xl"
            >
              <FaPlus style={{ fontSize: '18px', color: 'white' }} /> Create
            </button>
          )}
        </div>

        <div className={`flex ${showProfile ? 'flex-col' : 'flex-row'} w-full gap-10`}>
          {showProfile && isProfileEnabled && (
            <div className="w-full">
              <ProfileTab
                selectedEntity={selectedEntity}
                entityType={entityType}
                setSelectedEntity={setSelectedEntity}
                userRole={userRole}
                showProfile={showProfile}
              />
            </div>
          )}

          <div className="w-full flex gap-5">
            {showCharts && (
              <>
                <Doughnut 
                  pageType={getDoughnutData.pageType}
                  carrierData={getDoughnutData.data} 
                />
                <Barchart
                  entityType={entityType}
                  chartLabels={getChartData.labels}
                  chartValues={getChartData.values}
                  userRole={userRole}
                />
              </>
            )}
          </div>
        </div>

        <Modal
          isVisible={isEditing || showModal}
          onClose={() => {
            setIsEditing(false);
            setShowModal(false);
          }}
          entityType={entityType}
          initialData={isEditing ? editData : null}
        />
      </div>
    </div>
  );
}

export default CombinedCharts;