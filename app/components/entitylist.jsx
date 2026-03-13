"use client"
import React, { useState, useEffect } from 'react';
import { FaCrown, FaSearch, FaUserTie, FaUsers } from 'react-icons/fa';
import Image from 'next/image';
import { API_BASE } from "@/utils/config";
import AVATAR from '../../public/avatar.jpg';

const EntityList = ({ endpoint, entityType, onEntityClick, currentUser, selectedEntity, customData = null }) => {
  const [entities, setEntities] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchEntities() {
      try {
        setLoading(true);
        const userData = currentUser || JSON.parse(localStorage.getItem('userData'));
        if (!userData) return;

        const response = await fetch(endpoint);
        if (!response.ok) throw new Error('Network response was not ok');

        const data = await response.json();
        // apply filtering here if needed...

        setEntities(data);
      } catch (error) {
        setError(error.message);
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    if (customData) {
      setEntities(customData);
      setLoading(false);
    } else if (endpoint) {
      fetchEntities();
    }
  }, [endpoint, entityType, currentUser, customData]);

  if (loading) {
    return <div className="text-center text-gray-500">Loading {entityType}...</div>;
  }

  if (error) {
    return (
      <div className="text-center text-red-600 bg-red-100 p-2 rounded-md">
        Failed to fetch {entityType}: {error}
      </div>
    );
  }

  const filteredEntities = entities.filter(
    (entity) =>
      entity[`${entityType}_name`] &&
      entity[`${entityType}_name`].toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-sm mx-auto lg:w-[70%] h-[100%] p-4 bg-[#F1F4F7] rounded-lg flex flex-col md:w-[50%] gap-4 items-center">
      <div className="w-full bg-[#F1F4F7] sticky top-0">
        <div className="flex items-center px-4 mb-4 h-12 w-full bg-white rounded-md">
          <FaSearch className="text-gray-700 text-xl mr-2" />
          <input
            type="text"
            placeholder={`Search ${entityType}`}
            className="flex-grow p-2 outline-none rounded-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
  
      <div className="w-full h-[700px] overflow-y-auto no-scrollbar">
        {filteredEntities.length === 0 ? (
          <div className="text-center text-gray-600">No {entityType.toLowerCase()} available</div>
        ) : (
          <ul className="entity w-full flex flex-col gap-2">
            {filteredEntities.map((entity) => (
              <EntityItem 
                key={entity[`${entityType}_id`]} 
                entity={entity} 
                entityType={entityType} 
                onClick={() => onEntityClick(entity)}
                currentUser={currentUser}
                isSelected={selectedEntity && selectedEntity[`${entityType}_id`] === entity[`${entityType}_id`]}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

const EntityItem = ({ entity, entityType, onClick, currentUser, isSelected }) => {
  const userData = currentUser || JSON.parse(localStorage.getItem('userData'));
  const userRole = userData?.role?.toLowerCase();
  const creatorType = entity.created_by_info?.type?.toLowerCase();

  const itemClasses = `relative flex flex-col px-4 py-3 border rounded-lg shadow-sm cursor-pointer ${
    isSelected ? 'bg-blue-50 border-blue-300' : 'bg-white'
  }`;

  // Determine dot color based on active_flag
  const isActive = entity?.active_flag === 1;
  const dotColor = isActive ? 'bg-green-500' : 'bg-yellow-400';

  return (
    <li className={itemClasses} onClick={onClick}>
      {/* Active Status Dot */}
      {/* <div className={`absolute left-2 top-2 w-3 h-3 rounded-full ${dotColor}`} /> */}

      <div className="flex items-start gap-1">
        <div className="w-12 h-12 mt-2 rounded-full overflow-hidden flex-shrink-0">
          <Image
            src={AVATAR}
            alt="Avatar"
            width={38}
            height={38}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex-1">
          <div className="text-gray-900 text-[1rem] font-bold font-Inria">
            {entity[`${entityType}_name`]}
          </div>
          <div className="text-[#718096] text-[1rem] font-normal font-Mono">
            {entity[`${entityType}_mobile`]}
          </div>
          <div className="text-[#718096] text-[1rem] font-normal font-Mono">
            {entity[`${entityType}_email`]}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 mt-2">
          {entity[`${entityType}_category`] === 'tier_1' && (
            <FaCrown className="text-[#4972b4] text-xl" />
          )}

          {userRole === 'associate' && entityType === 'customer' && creatorType && (
            creatorType === 'associate' ? (
              <Image
                src="/compassLogo.png"
                alt="Associate logo"
                width={20}
                height={20}
                className="object-contain"
              />
            ) : creatorType === 'agent' ? (
              <FaUserTie className="text-xl text-[#e879f9]" />
            ) : creatorType === 'customer' ? (
              <FaUsers className="text-2xl text-[#0ea5e9]" />
            ) : null
          )}
        </div>
      </div>
    </li>
  );
};
export default EntityList;