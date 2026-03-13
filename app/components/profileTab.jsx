// for seperate edit form

import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { FaFileAlt, FaEdit } from "react-icons/fa";
import EditEntityForm from '@/components/EditForm/Edit';
import { API_BASE } from "@/utils/config";
import { ConfirmationDialog } from './Dialog'

const ProfileTab = ({ selectedEntity, entityType, setSelectedEntity, userRole, showProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [displayEntity, setDisplayEntity] = useState(null);
  const [userData, setUserData] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);


  useEffect(() => {
    // Get user data from localStorage
    try {
      const storedData = JSON.parse(localStorage.getItem('userData'));
      setUserData(storedData);
    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  }, []);


  if (!showProfile) {
    return null;
  }

  useEffect(() => {
    if (!showProfile) {
      setDisplayEntity(null);
      return;
    }
    if (!selectedEntity) {
      setDisplayEntity(null);
      return;
    }
    const currentUserRole = userRole?.toLowerCase() || userData?.role?.toLowerCase();
    const currentUserEmail = userData?.email;

    if (currentUserRole === 'agent' && entityType === 'customer') {
      if (
        selectedEntity.created_by === currentUserEmail ||
        selectedEntity.agent_email === currentUserEmail ||
        selectedEntity.booking_by === currentUserEmail
      ) {
        setDisplayEntity(selectedEntity);
      } else {
        setDisplayEntity(null);
      }
    } else {
      setDisplayEntity(selectedEntity);
    }
  }, [selectedEntity, entityType, userRole, userData, showProfile]);

  if (!displayEntity) {
    return (
      <div className="w-[734px] h-[100%] rounded-[10px] p-4 bg-[#F1F4F7] overflow-auto">
        <div className="flex flex-col w-[100%] rounded-xl h-[100%] p-5 gap-[30px] bg-white justify-center items-center">
          <p className="text-gray-500">
            {userRole === 'agent'
              ? "No customer profile available (only shows customers you created)"
              : "No profile data available"}
          </p>
        </div>
      </div>
    );
  }

  // Define dynamic fields for different entity types
  const entityLabels = {
    customer: {
      name: "customer_name",
      mobile: "customer_mobile",
      email: "customer_email",
      city: "customer_city",
      state: "customer_state",
      country: "customer_country",
      pincode: "customer_pincode",
      geolocation: "customer_geolocation",
      address: "customer_address",
      type: "customer_type",
      taxId: "tax_id",
      licenseNumber: "license_number",
      designation: "designation",
      companyName: "company_name"
    },
    agent: {
      name: "agent_name",
      mobile: "agent_mobile",
      email: "agent_email",
      city: "agent_city",
      state: "agent_state",
      country: "agent_country",
      pincode: "agent_pincode",
      geolocation: "agent_geolocation",
      address: "agent_address"
    },
    carrier: {
      name: "carrier_name",
      mobile: "carrier_mobile",
      email: "carrier_email",
      city: "carrier_city",
      state: "carrier_state",
      country: "carrier_country",
      pincode: "carrier_pincode",
      geolocation: "carrier_geolocation",
      address: "carrier_address",
      account_number: "account_number",
      account_name: "account_name"
    }
  };

  const labels = entityLabels[entityType] || {};
  const customerType = displayEntity[labels.type] || "Personal";

  const toggleActiveStatus = async () => {
    try {
      let newActiveFlag;
      let updateData = {};

      const entityEndpoints = {
        customer: { key: "customers", emailField: "customer_email" },
        agent: { key: "agents", emailField: "agent_email" },
        carrier: { key: "carriers", emailField: "carrier_email" },
        associate: { key: "associates", emailField: "associate_email" }
      };

      const entityData = entityEndpoints[entityType];
      if (!entityData) {
        console.error("Invalid entity type:", entityType);
        alert("Invalid entity type.");
        return;
      }

      const emailField = entityData.emailField;
      const entityKey = entityData.key;

      if (!displayEntity[emailField]) {
        alert(`Missing ${emailField} in selected entity.`);
        return;
      }

      if (["agent", "carrier", "associate"].includes(entityType)) {
        if (![0, 1, 2].includes(displayEntity.active_flag)) {
          alert(`Invalid active flag value. Use 0 (Initial), 1 (Activate), or 2 (Suspend) for ${entityType}.`);
          return;
        }

        newActiveFlag = displayEntity.active_flag === 1 ? 2 : 1;
        updateData = {
          [emailField]: displayEntity[emailField],
          active_flag: newActiveFlag,
          verification_status: newActiveFlag === 1 ? "Verified" : "Pending",
          remarks: `Status changed to ${newActiveFlag === 1 ? "Activated" : "Suspended"}`,
        };
      } else if (entityType === "customer") {
        newActiveFlag = displayEntity.active_flag === 1 ? 2 : 1;
        updateData = {
          customer_email: displayEntity.customer_email,
          active_flag: newActiveFlag,
          verification_status: newActiveFlag === 1 ? "Verified" : "Pending",
          remarks: `Status changed to ${newActiveFlag === 1 ? "Verified" : "Pending"}`,
        };
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${API_BASE}/${entityKey}/suspend-or-activate/`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! Status: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log("Response:", data);

      setSelectedEntity((prevEntity) => ({
        ...prevEntity,
        active_flag: newActiveFlag,
      }));

      // alert(`${newActiveFlag === 1 ? "Activated" : "Suspended"} ${entityType}`);

    } catch (error) {
      console.error("Error:", error);
      if (error.name === 'AbortError') {
        alert('Request timed out. Please check your network connection and try again.');
      } else {
        alert(`Failed to update status: ${error.message}`);
      }
    }
  };

  return (
    <div className="w-[734px] h-[100%] rounded-[10px] p-4 bg-[#F1F4F7] overflow-auto">
      <div className="flex flex-col w-[100%] rounded-xl h-[100%] p-5 gap-[30px] bg-white">
        {entityType === "carrier" ? (
          <div className="flex flex-wrap gap-12">
            <div className="flex flex-col gap-1.2">
              <p className="text-[#718096] text-xs font-normal font-Inria">Carrier Name</p>
              <h1 className="text-gray-900 text-xs font-bold font-Mono">
                {displayEntity.carrier_name || "N/A"}
              </h1>
            </div>

            <div className="flex flex-col gap-1.2">
              <p className="text-[#718096] text-xs font-normal font-Inria">Carrier Address</p>
              <h1 className="text-gray-900 text-xs font-bold font-Mono">
                {displayEntity.carrier_address || "N/A"}
              </h1>
            </div>

            <div className="flex flex-col gap-1.2">
              <p className="text-[#718096] text-xs font-normal font-Inria">Account Number</p>
              <h1 className="text-gray-900 text-xs font-bold font-Mono">
                {displayEntity.account_number || "N/A"}
              </h1>
            </div>

            <div className="flex flex-col gap-1.2">
              <p className="text-[#718096] text-xs font-normal font-Inria">Account Name</p>
              <h1 className="text-gray-900 text-xs font-bold font-Mono">
                {displayEntity.account_name || "N/A"}
              </h1>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-12">
              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-[12px] font-normal font-Inria">Name</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.name] || "N/A"}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-[12px] font-normal font-Inria">Mobile</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.mobile] || "N/A"}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">Email</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.email]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">City</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.city]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">State</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.state]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">Country</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.country]}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap gap-12">
              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">Pincode</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.pincode]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">Geolocation</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.geolocation]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-xs font-normal font-Inria">Address</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">
                  {displayEntity[labels.address]}
                </h1>
              </div>

              <div className="flex flex-col gap-1.2">
                <p className="text-[#718096] text-[12px] font-normal font-Inria">Type</p>
                <h1 className="text-gray-900 text-xs font-bold font-Mono">{customerType}</h1>
              </div>

              {entityType !== "carrier" && (
                <div className="flex flex-col gap-1.2">
                  <p className="text-[#718096] text-[12px] font-normal font-Inria">Category</p>
                  <h1 className="text-gray-900 text-xs font-bold font-Mono">
                    {displayEntity[`${entityType}_category`] || "N/A"}
                  </h1>
                </div>
              )}
            </div>

            {customerType === "corporate" && (
              <div className="flex flex-wrap gap-12">
                <div className="flex flex-col gap-1.2">
                  <p className="text-[#718096] text-xs font-normal font-Inria">Tax Id</p>
                  <h1 className="text-gray-900 text-xs font-bold font-Mono">
                    {displayEntity.tax_id || "N/A"}
                  </h1>
                </div>
                <div className="flex flex-col gap-1.2">
                  <p className="text-[#718096] text-xs font-normal font-Inria">License Number</p>
                  <h1 className="text-gray-900 text-xs font-bold font-Mono">
                    {displayEntity.license_number}
                  </h1>
                </div>
                <div className="flex flex-col gap-1.2">
                  <p className="text-[#718096] text-xs font-normal font-Inria">Designation</p>
                  <h1 className="text-gray-900 text-xs font-bold font-Mono">
                    {displayEntity.designation}
                  </h1>
                </div>
                <div className="flex flex-col gap-1.2">
                  <p className="text-[#718096] text-xs font-normal font-Inria">Company Name</p>
                  <h1 className="text-gray-900 text-xs font-bold font-Mono">
                    {displayEntity.company_name}
                  </h1>
                </div>
              </div>
            )}
          </>
        )}

        <div className="flex justify-between items-center flex-wrap gap-4">
          <div className='flex flex-col gap-2'>
            <p className="text-[#718096] text-xs font-normal font-Inria">Contract Document</p>
            <div className="w-[120px] h-[100px] rounded-xl border-4 border-gray-300">
              <FaFileAlt className="relative text-[40px] text-[#4972b4] top-[24px] left-[40px]" />
            </div>
          </div>
          <div className="flex gap-4">
            <button
              className="px-6 py-[9px] text-white bg-[#902f01] rounded-lg inline-flex text-sm font-medium font-Roboto"
              onClick={() => setIsEditing(true)}
            >
              <FaEdit className="text-white mr-1" />Edit
            </button>

            {displayEntity?.active_flag !== undefined && (
              <button
                className={`px-4 py-[9px] text-white rounded-lg inline-flex text-sm font-medium font-Roboto ${displayEntity.active_flag === 0 || displayEntity.active_flag === 2 ? 'bg-green-600' : 'bg-red-600'
                  }`}
                onClick={() => setShowConfirmation(true)}
              >
                {displayEntity.active_flag === 0 || displayEntity.active_flag === 2 ? 'Activate' : 'Suspend'}
              </button>

            )}
          </div>
        </div>

        {isEditing && (
          <EditEntityForm
            entityType={entityType}
            onClose={(updatedData) => {
              setIsEditing(false);
              if (updatedData) {
                setSelectedEntity(prev => ({ ...prev, ...updatedData }));
              }
            }}
            initialData={displayEntity}
            userRole={userRole}
          />
        )}
        <ConfirmationDialog
          isOpen={showConfirmation}
          onClose={() => setShowConfirmation(false)}
          onConfirm={toggleActiveStatus}
          action={
            displayEntity.active_flag === 0 || displayEntity.active_flag === 2
              ? 'Activate'
              : 'Suspend'
          }
          entityName={displayEntity[labels.name] || 'User'}
        />

      </div>
    </div>
  );
};

ProfileTab.propTypes = {
  selectedEntity: PropTypes.object,
  entityType: PropTypes.string.isRequired,
  setSelectedEntity: PropTypes.func,
  userRole: PropTypes.string,
  showProfile: PropTypes.bool,
};

export default ProfileTab;