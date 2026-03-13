// import React, { useState, useEffect } from 'react';
// import { FaTimesCircle, FaCaretDown, FaSpinner } from 'react-icons/fa';
// import ProgressBar from '@/components/Overlays/ProgressBar';
// import { CountryStateCityPicker } from "@/components/CountryStateCityPicker";
// import { API_BASE } from "@/utils/config";
// import Input from '../common/Input';
// import Dropdown from '../common/Dropdown';
// import Button from '../common/Button';


// // Utility function to extract customer ID from the token
// const getCustomerIdFromToken = (token) => {
//   try {
//     if (!token) return null;
    
//     // Remove 'Bearer ' prefix if present
//     const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    
//     // Decode the token payload
//     const payload = JSON.parse(atob(actualToken.split('.')[1]));
    
//     // Check all possible ID fields
//     return payload.customer_id || payload.sub || payload.user_id || 
//            payload.id || payload.userId || payload.agent_id || null;
//   } catch (error) {
//     console.error("Error decoding token:", error);
//     return null;
//   }
// };

// function OverlayOne({ onClose, setCurrentStep, formData, setFormData, isFromQuotation }) {
//   const [savedAddresses, setSavedAddresses] = useState([]);
//   const [customers, setCustomers] = useState([]);
//   const [loading, setLoading] = useState({ customers: false, addresses: false });
//   const [selectedCustomerId, setSelectedCustomerId] = useState(formData.customer_id || '');
//   const [formErrors, setFormErrors] = useState({});
//   const [userRole, setUserRole] = useState('');
//   const [customerName, setCustomerName] = useState('');

//   // Initialize user data and fetch customer details if needed
//   useEffect(() => {
//     const userData = JSON.parse(localStorage.getItem('userData'));
//     if (userData) {
//       setUserRole(userData.role.toLowerCase());
      
//       // If coming from quotation, use the existing customer data
//       if (isFromQuotation && formData.customer_id) {
//         setSelectedCustomerId(formData.customer_id);
//         setCustomerName(formData.customer_name || "");
//         return;
//       }

//       // If user is a customer, set their ID and fetch their details
//       if (userData.role.toLowerCase() === 'customer') {
//         const customerId = userData.id;
//         setSelectedCustomerId(customerId);
//         setFormData(prev => ({
//           ...prev,
//           customer_id: customerId
//         }));
//         setCustomerName(userData.name || "");
//       }
//     }
//   }, [isFromQuotation, formData.customer_id]);


//   // Update fetchCustomerDetails to use email
// const fetchCustomerDetails = async (customerEmail, token) => {
//   try {
//     const response = await fetch(`${API_BASE}/customers/${customerEmail}/profile/`, {
//       headers: {
//         'Authorization': `Bearer ${token}`
//       }
//     });

//     if (response.ok) {
//       const customerData = await response.json();
//       setCustomerName(customerData.customer_name || "");
//     } else {
//       setCustomerName("");
//     }
//   } catch (error) {
//     console.error("Error fetching customer details:", error);
//     setCustomerName("");
//   }
// };

//   // Fetch customers (only for agents/associates)
//   useEffect(() => {
//     const fetchCustomers = async () => {
//       const userData = JSON.parse(localStorage.getItem('userData'));
      
//       // Skip customer fetch if user is a customer or coming from quotation
//       if (!userData || userData.role.toLowerCase() === 'customer' || isFromQuotation) {
//         return;
//       }

//       setLoading(prev => ({ ...prev, customers: true }));
//       setFormErrors({});
      
//       try {
//         const response = await fetch(`${API_BASE}/customers/customerprofilelist/`, {
//           headers: {
//             'Authorization': `Bearer ${userData.token}`
//           }
//         });

//         if (!response.ok) throw new Error("Failed to fetch customers");

//         const customersData = await response.json();
//         const filteredCustomers = customersData.filter(customer => 
//           customer.created_by?.toLowerCase() === userData.email?.toLowerCase()
//         );
        
//         setCustomers(filteredCustomers);
// // If coming from quotation with customer_id, select it
//         if (formData.customer_id && !selectedCustomerId) {
//           setSelectedCustomerId(formData.customer_id);
//         }

//       } catch (err) {
//         setFormErrors({ general: err.message });
//         console.error("Error fetching customers:", err);
//       } finally {
//         setLoading(prev => ({ ...prev, customers: false }));
//       }
//     };

//     fetchCustomers();
//   }, [isFromQuotation]);


//   // Fetch addresses when customer is selected
//   useEffect(() => {
//     const fetchAddresses = async () => {
//       if (!selectedCustomerId) {
//         setSavedAddresses([]);
//         return;
//       }

//       setLoading(prev => ({ ...prev, addresses: true }));
//       setFormErrors({});
      
//       try {
//         const userData = JSON.parse(localStorage.getItem('userData'));
//         if (!userData?.token) {
//           throw new Error("Please log in to view saved addresses");
//         }

//         const response = await fetch(`${API_BASE}/addressbook/${selectedCustomerId}/viewaddressbook/`, {
//           headers: {
//             'Authorization': `Bearer ${userData.token}`
//           }
//         });

//         if (!response.ok) {
//           throw new Error("Failed to fetch addresses");
//         }

//         const data = await response.json();
        
//         // Ensure we have an array of addresses
//         const addresses = Array.isArray(data) ? data : [];
//         setSavedAddresses(addresses);

//         // If there's only one address, auto-select it
//         if (addresses.length === 1) {
//           const address = addresses[0];
//           setFormData(prev => ({
//             ...prev,
//             ship_to_address: {
//               Name: address.name || "",
//               Mobile: address.mobile || "",
//               Email: address.email || "",
//               Address: address.address || "",
//               City: address.city || "",
//               StateProvinceCode: address.state || "",
//               CountryCode: address.country || "",
//               PostalCode: address.pincode || ""
//             },
//             selectedShipToAddressId: address.address_id
//           }));
//         }
//       } catch (error) {
//         console.error("Error fetching addresses:", error);
//         setFormErrors({ addresses: "Failed to load addresses for this customer" });
//       } finally {
//         setLoading(prev => ({ ...prev, addresses: false }));
//       }
//     };

//     fetchAddresses();
//   }, [selectedCustomerId]);


//   // Handle customer change (only for new bookings)
//   const handleCustomerChange = (e) => {
//     if (isFromQuotation) return; // Disable customer change for existing quotations

//     const customerId = e.target.value;
//     setSelectedCustomerId(customerId);
    
//     // Update customer_id in formData but don't reset addresses
//     setFormData(prev => ({
//       ...prev,
//       customer_id: customerId ? customerId : null
//     }));
//   };


//   const handleSavedAddressChange = (e, type) => {
//     const { value: addressId } = e.target;
//     if (!addressId) {
//       // If "Select Saved Address" is chosen, don't reset the address
//       setFormData(prev => ({
//         ...prev,
//         [`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`]: ""
//       }));
//       return;
//     }

//     const selectedAddress = savedAddresses.find(addr => addr.address_id == addressId);
//     if (selectedAddress) {
//       setFormData(prev => ({
//         ...prev,
//         [type]: {
//           Name: selectedAddress.name || "",
//           Mobile: selectedAddress.mobile || "",
//           Email: selectedAddress.email || "",
//           Address: selectedAddress.address || "",
//           City: selectedAddress.city || "",
//           StateProvinceCode: selectedAddress.state || "",
//           CountryCode: selectedAddress.country || "",
//           PostalCode: selectedAddress.pincode || ""
//         },
//         [`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`]: addressId
//       }));
//     }
//   };

//   // Handle address field changes
//   const handleChange = (e, type) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [type]: {
//         ...prev[type],
//         [name]: value
//       }
//     }));
//   };

//   const handleLocationChange = (changes, type) => {
//     setFormData(prev => {
//       const newAddress = { ...prev[type] };

//       if (changes.country !== undefined) {
//         newAddress.CountryCode = changes.country.code;
//         // When country changes, reset state and city to allow the state picker to re-enable and load new states
//         newAddress.StateProvinceCode = "";
//         newAddress.City = "";
//       } else if (changes.state !== undefined) {
//         newAddress.StateProvinceCode = changes.state.code;
//         newAddress.City = changes.city;
//       } else if (changes.city !== undefined) {
//         // Only update city if city specifically changed
//         newAddress.City = changes.city;
//       }

//       return { ...prev, [type]: newAddress };
//     });
//   };


//   const validateForm = () => {
//     const errors = {};
//     const requiredFields = { Name: "Name", Mobile: "Mobile", Address: "Address", City: "City", CountryCode: "Country", PostalCode: "Postal Code" };

//     ["ship_from_address", "ship_to_address"].forEach(type => {
//       const address = formData[type];
//       const prefix = type === "ship_from_address" ? "From" : "To";

//       for (const [field, label] of Object.entries(requiredFields)) {
//         if (!address?.[field]?.trim()) {
//           errors[`${type}_${field}`] = `${prefix} ${label} is required`;
//         }
//       }
//     });

//     setFormErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const handleNext = () => {
//     if (!validateForm()) {
//       // Errors are set in state and will be displayed next to the fields
//       return;
//     }
//     setCurrentStep(1);
//   };

//   return (
//     <div className="overlay">
//       <div className="flex justify-between items-center">
//         <h1 className="CC">Address Details</h1>
//         <FaTimesCircle onClick={onClose} className="text-xl text-[#074E73]" />
//       </div>

//       <div className="p-6">
//         <ProgressBar steps={["Address", "Package", "Carrier"]} currentStep={0} />
//       </div>

//       <form>
//         {/* Customer Selection - Shows name for customers/quotation with customer, dropdown for others */}
//         <div className="mb-6">
//           <h1 className="formTitle text-xl font-semibold">
//             {userRole === 'customer' || (isFromQuotation && formData.customer_id) ? 
//               'Customer' : 'Select Customer (Optional)'}
//           </h1>
          
//           {userRole === 'customer' || (isFromQuotation && formData.customer_id) ? (
//             // Display for customers or quotations with customer (static display)
//             <div className="p-2 bg-gray-50 rounded border text-gray-700">
//               {isFromQuotation ? formData.customer_name : customerName}
//             </div>
//           ) : (
//             // Display for agents/associates (normal dropdown)
//             <Dropdown
//               name="customer_id"
//               value={selectedCustomerId}
//               onChange={handleCustomerChange}
//               options={customers.map(c => ({
//                 value: c.customer_id,
//                 label: `${c.customer_name} (${c.customer_type === 'corporate' ? 'Business' : 'Individual'})`
//               }))}
//               placeholder={loading.customers ? "Loading..." : "Select Customer (Optional)"}
//               isDisabled={loading.customers || isFromQuotation}
//             />
//           )}
//           {formErrors.general && (
//             <p className="text-red-500 text-xs mt-1">{formErrors.general}</p>
//           )}
//         </div>

//         {/* Address Fields */}
//         {["ship_from_address", "ship_to_address"].map((type) => (
//           <div key={type} className="mb-6">
//             <h1 className="formTitle text-xl font-semibold">
//               {type === "ship_from_address" ? "From" : "To"}
//             </h1>

//             {selectedCustomerId && (
//               <div className="mb-4">
//                 <Dropdown
//                   name={type}
//                   value={formData[`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`] || ""}
//                   onChange={(e) => handleSavedAddressChange(e, type)}
//                   options={savedAddresses.map(addr => ({
//                     value: addr.address_id,
//                     label: `${addr.name} - ${addr.address}`
//                   }))}
//                   placeholder={loading.addresses ? "Loading addresses..." : "Select Saved Address (Optional)"}
//                   isDisabled={loading.addresses}
//                 />
//                 {formErrors.addresses && <p className="text-red-500 text-xs mt-1">{formErrors.addresses}</p>}
//               </div>
//             )}
            
//             <div className="grid grid-cols-2 gap-4">
//               {["Name", "Mobile"].map(field => (
//                 <div key={field}>
//                   <Input
//                     name={field}
//                     label={field}
//                     type={field === "Mobile" ? "number" : "text"}
//                     value={formData[type]?.[field] || ""}
//                     onChange={(e) => handleChange(e, type)}
//                     error={!!formErrors[`${type}_${field}`]}
//                     req
//                   />
//                   {formErrors[`${type}_${field}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_${field}`]}</p>}
//                 </div>
//               ))}
//             </div>
            
//             <div className="grid grid-cols-2 gap-4 mt-4">
//               {["Email", "Address"].map(field => (
//                 <div key={field}>
//                   <Input
//                     name={field}
//                     label={field}
//                     type={field === "Email" ? "email" : "text"}
//                     value={formData[type]?.[field] || ""}
//                     onChange={(e) => handleChange(e, type)}
//                     error={!!formErrors[`${type}_${field}`]}
//                     req={field === "Address"}
//                   />
//                   {formErrors[`${type}_${field}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_${field}`]}</p>}
//                 </div>
//               ))}
//             </div>

//             <div className="grid grid-cols-2 gap-4 mt-4">
//               <div>
//                 <CountryStateCityPicker
//                   render="country"
//                   value={formData[type]?.CountryCode || ""}
//                   onChange={(changes) => handleLocationChange(changes, type)}
//                   countryValue={formData[type]?.CountryCode || ""}
//                   stateValue={formData[type]?.StateProvinceCode || ""}
//                   error={!!formErrors[`${type}_CountryCode`]}
//                   req
//                 />
//                 {formErrors[`${type}_CountryCode`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_CountryCode`]}</p>}
//               </div>
//               {/* Conditionally render State picker only when a country is selected */}
//               {formData[type]?.CountryCode && (
//                 <div>
//                   <CountryStateCityPicker
//                     render="state"
//                     value={formData[type]?.StateProvinceCode || ""}
//                     onChange={(changes) => handleLocationChange(changes, type)}
//                     countryValue={formData[type]?.CountryCode || ""}
//                     stateValue={formData[type]?.StateProvinceCode || ""}
//                     isDisabled={!formData[type]?.CountryCode}
//                   />
//                 </div>
//               )}
//             </div>

//             <div className="grid grid-cols-2 gap-4 mt-4">
//               {/* Conditionally render City picker only when a state can be selected */}
//               {formData[type]?.CountryCode && (
//                 <div>
//                   <CountryStateCityPicker
//                     render="city"
//                     value={formData[type]?.City || ""}
//                     onChange={(changes) => handleLocationChange(changes, type)}
//                     countryValue={formData[type]?.CountryCode || ""}
//                     stateValue={formData[type]?.StateProvinceCode || ""}
//                     error={!!formErrors[`${type}_City`]}
//                     req
//                   />
//                   {formErrors[`${type}_City`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_City`]}</p>}
//                 </div>
//               )}
//               <div>
//                 <Input
//                   name="PostalCode"
//                   label="Postal Code"
//                   type="number"
//                   value={formData[type]?.PostalCode || ""}
//                   onChange={(e) => handleChange(e, type)}
//                   error={!!formErrors[`${type}_PostalCode`]}
//                   req
//                   disabled={isFromQuotation}
//                 />
//                 {formErrors[`${type}_PostalCode`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_PostalCode`]}</p>}
//               </div>
//             </div>

//           </div>
//         ))}

//         <div className="flex justify-end">
//           <Button type="button" onClick={handleNext}>
//             Next
//           </Button>
//         </div>
//       </form>
//     </div>
//   );
// }

// export default OverlayOne;


import React, { useState, useEffect } from 'react';
import { FaTimesCircle, FaCaretDown, FaSpinner } from 'react-icons/fa';
import ProgressBar from '@/components/Overlays/ProgressBar';
import { CountryStateCityPicker } from "@/components/CountryStateCityPicker";
import { API_BASE } from "@/utils/config";
import Input from '../common/Input';
import Dropdown from '../common/Dropdown';
import Button from '../common/Button';


// Utility function to extract customer ID from the token
const getCustomerIdFromToken = (token) => {
  try {
    if (!token) return null;
    
    // Remove 'Bearer ' prefix if present
    const actualToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;
    
    // Decode the token payload
    const payload = JSON.parse(atob(actualToken.split('.')[1]));
    
    // Check all possible ID fields
    return payload.customer_id || payload.sub || payload.user_id || 
           payload.id || payload.userId || payload.agent_id || null;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};

function OverlayOne({ onClose, setCurrentStep, formData, setFormData, isFromQuotation }) {
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState({ customers: false, addresses: false });
  const [selectedCustomerId, setSelectedCustomerId] = useState(formData.customer_id || '');
  const [formErrors, setFormErrors] = useState({});
  const [userRole, setUserRole] = useState('');
  const [customerName, setCustomerName] = useState('');

  // Initialize user data and fetch customer details if needed
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData) {
      setUserRole(userData.role.toLowerCase());
      
      // If coming from quotation, use the existing customer data
      if (isFromQuotation && formData.customer_id) {
        setSelectedCustomerId(formData.customer_id);
        setCustomerName(formData.customer_name || "");
        return;
      }

      // If user is a customer, set their ID and fetch their details
      if (userData.role.toLowerCase() === 'customer') {
        const customerId = userData.id;
        setSelectedCustomerId(customerId);
        setFormData(prev => ({
          ...prev,
          customer_id: customerId
        }));
        setCustomerName(userData.name || "");
      }
    }
  }, [isFromQuotation, formData.customer_id]);


  // Update fetchCustomerDetails to use email
const fetchCustomerDetails = async (customerEmail, token) => {
  try {
    const response = await fetch(`${API_BASE}/customers/${customerEmail}/profile/`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (response.ok) {
      const customerData = await response.json();
      setCustomerName(customerData.customer_name || "");
    } else {
      setCustomerName("");
    }
  } catch (error) {
    console.error("Error fetching customer details:", error);
    setCustomerName("");
  }
};

  // Fetch customers (only for agents/associates)
  useEffect(() => {
    const fetchCustomers = async () => {
      const userData = JSON.parse(localStorage.getItem('userData'));
      
      // Skip customer fetch if user is a customer or coming from quotation
      if (!userData || userData.role.toLowerCase() === 'customer' || isFromQuotation) {
        return;
      }

      setLoading(prev => ({ ...prev, customers: true }));
      setFormErrors({});
      
      try {
        const response = await fetch(`${API_BASE}/customers/customerprofilelist/`, {
          headers: {
            'Authorization': `Bearer ${userData.token}`
          }
        });

        if (!response.ok) throw new Error("Failed to fetch customers");

        const customersData = await response.json();
        const filteredCustomers = customersData.filter(customer => 
          customer.created_by?.toLowerCase() === userData.email?.toLowerCase()
        );
        
        setCustomers(filteredCustomers);
// If coming from quotation with customer_id, select it
        if (formData.customer_id && !selectedCustomerId) {
          setSelectedCustomerId(formData.customer_id);
        }

      } catch (err) {
        setFormErrors({ general: err.message });
        console.error("Error fetching customers:", err);
      } finally {
        setLoading(prev => ({ ...prev, customers: false }));
      }
    };

    fetchCustomers();
  }, [isFromQuotation]);


  // Fetch addresses when customer is selected
  useEffect(() => {
    const fetchAddresses = async () => {
      if (!selectedCustomerId) {
        setSavedAddresses([]);
        return;
      }

      setLoading(prev => ({ ...prev, addresses: true }));
      setFormErrors({});
      
      try {
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (!userData?.token) {
          throw new Error("Please log in to view saved addresses");
        }

        const response = await fetch(`${API_BASE}/addressbook/${selectedCustomerId}/viewaddressbook/`, {
          headers: {
            'Authorization': `Bearer ${userData.token}`
          }
        });

        if (!response.ok) {
          throw new Error("Failed to fetch addresses");
        }

        const data = await response.json();
        
        // Ensure we have an array of addresses
        const addresses = Array.isArray(data) ? data : [];
        setSavedAddresses(addresses);

        // If there's only one address, auto-select it
        if (addresses.length === 1) {
          const address = addresses[0];
          setFormData(prev => ({
            ...prev,
            ship_to_address: {
              Name: address.name || "",
              Mobile: address.mobile || "",
              Email: address.email || "",
              Address: address.address || "",
              City: address.city || "",
              StateProvinceCode: address.state || "",
              CountryCode: address.country || "",
              PostalCode: address.pincode || ""
            },
            selectedShipToAddressId: address.address_id
          }));
        }
      } catch (error) {
        console.error("Error fetching addresses:", error);
        setFormErrors({ addresses: "Failed to load addresses for this customer" });
      } finally {
        setLoading(prev => ({ ...prev, addresses: false }));
      }
    };

    fetchAddresses();
  }, [selectedCustomerId]);


  // Handle customer change (only for new bookings)
  const handleCustomerChange = (e) => {
    if (isFromQuotation) return; // Disable customer change for existing quotations

    const customerId = e.target.value;
    setSelectedCustomerId(customerId);
    
    // Update customer_id in formData but don't reset addresses
    setFormData(prev => ({
      ...prev,
      customer_id: customerId ? customerId : null
    }));
  };


  const handleSavedAddressChange = (e, type) => {
    const { value: addressId } = e.target;
    if (!addressId) {
      // If "Select Saved Address" is chosen, don't reset the address
      setFormData(prev => ({
        ...prev,
        [`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`]: ""
      }));
      return;
    }

    const selectedAddress = savedAddresses.find(addr => addr.address_id == addressId);
    if (selectedAddress) {
      setFormData(prev => ({
        ...prev,
        [type]: {
          Name: selectedAddress.name || "",
          Mobile: selectedAddress.mobile || "",
          Email: selectedAddress.email || "",
          Address: selectedAddress.address || "",
          City: selectedAddress.city || "",
          StateProvinceCode: selectedAddress.state || "",
          CountryCode: selectedAddress.country || "",
          PostalCode: selectedAddress.pincode || ""
        },
        [`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`]: addressId
      }));
    }
  };

  // Handle address field changes
  const handleChange = (e, type) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [name]: value
      }
    }));
  };

  const handleLocationChange = (changes, type) => {
    setFormData(prev => {
      const newAddress = { ...prev[type] };

      if (changes.countryCode !== undefined) { // Changed from changes.country to changes.countryCode
        newAddress.CountryCode = changes.countryCode;
        // When country changes, reset state and city to allow the state picker to re-enable and load new states
        newAddress.StateProvinceCode = "";
        newAddress.City = "";
      } else if (changes.stateCode !== undefined) { // Changed from changes.state to changes.stateCode
        newAddress.StateProvinceCode = changes.stateCode;
        newAddress.City = ""; // Reset city when state changes
      } else if (changes.city !== undefined) {
        // Only update city if city specifically changed
        newAddress.City = changes.city;
      }
      return { ...prev, [type]: newAddress };
    });
  };


  const validateForm = () => {
    const errors = {};
    const requiredFields = { Name: "Name", Mobile: "Mobile", Address: "Address", City: "City", CountryCode: "Country", PostalCode: "Postal Code" };

    ["ship_from_address", "ship_to_address"].forEach(type => {
      const address = formData[type];
      const prefix = type === "ship_from_address" ? "From" : "To";

      for (const [field, label] of Object.entries(requiredFields)) {
        if (!address?.[field]?.trim()) {
          errors[`${type}_${field}`] = `${prefix} ${label} is required`;
        }
      }
    });

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (!validateForm()) {
      // Errors are set in state and will be displayed next to the fields
      return;
    }
    setCurrentStep(1);
  };

  return (
    <div className="overlay">
      <div className="flex justify-between items-center">
        <h1 className="CC">Address Details</h1>
        <FaTimesCircle onClick={onClose} className="text-xl text-[#074E73]" />
      </div>

      <div className="p-6">
        <ProgressBar steps={["Address", "Package", "Carrier"]} currentStep={0} />
      </div>

      <form>
        {/* Customer Selection - Shows name for customers/quotation with customer, dropdown for others */}
        <div className="mb-6">
          <h1 className="formTitle text-xl font-semibold">
            {userRole === 'customer' || (isFromQuotation && formData.customer_id) ? 
              'Customer' : 'Select Customer (Optional)'}
          </h1>
          
          {userRole === 'customer' || (isFromQuotation && formData.customer_id) ? (
            // Display for customers or quotations with customer (static display)
            <div className="p-2 bg-gray-50 rounded border text-gray-700">
              {isFromQuotation ? formData.customer_name : customerName}
            </div>
          ) : (
            // Display for agents/associates (normal dropdown)
            <Dropdown
              name="customer_id"
              value={selectedCustomerId}
              onChange={handleCustomerChange}
              options={customers.map(c => ({
                value: c.customer_id,
                label: `${c.customer_name} (${c.customer_type === 'corporate' ? 'Business' : 'Individual'})`
              }))}
              placeholder={loading.customers ? "Loading..." : "Select Customer (Optional)"}
              isDisabled={loading.customers || isFromQuotation}
            />
          )}
          {formErrors.general && (
            <p className="text-red-500 text-xs mt-1">{formErrors.general}</p>
          )}
        </div>

        {/* Address Fields */}
        {["ship_from_address", "ship_to_address"].map((type) => (
          <div key={type} className="mb-6">
            <h1 className="formTitle text-xl font-semibold">
              {type === "ship_from_address" ? "From" : "To"}
            </h1>

            {selectedCustomerId && (
              <div className="mb-4">
                <Dropdown
                  name={type}
                  value={formData[`selected${type === 'ship_from_address' ? 'ShipFrom' : 'ShipTo'}AddressId`] || ""}
                  onChange={(e) => handleSavedAddressChange(e, type)}
                  options={savedAddresses.map(addr => ({
                    value: addr.address_id,
                    label: `${addr.name} - ${addr.address}`
                  }))}
                  placeholder={loading.addresses ? "Loading addresses..." : "Select Saved Address (Optional)"}
                  isDisabled={loading.addresses}
                />
                {formErrors.addresses && <p className="text-red-500 text-xs mt-1">{formErrors.addresses}</p>}
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
              {["Name", "Mobile"].map(field => (
                <div key={field}>
                  <Input
                    name={field}
                    label={field}
                    type={field === "Mobile" ? "number" : "text"}
                    value={formData[type]?.[field] || ""}
                    onChange={(e) => handleChange(e, type)}
                    error={!!formErrors[`${type}_${field}`]}
                    req
                  />
                  {formErrors[`${type}_${field}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_${field}`]}</p>}
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-4">
              {["Email", "Address"].map(field => (
                <div key={field}>
                  <Input
                    name={field}
                    label={field}
                    type={field === "Email" ? "email" : "text"}
                    value={formData[type]?.[field] || ""}
                    onChange={(e) => handleChange(e, type)}
                    error={!!formErrors[`${type}_${field}`]}
                    req={field === "Address"}
                  />
                  {formErrors[`${type}_${field}`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_${field}`]}</p>}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <CountryStateCityPicker
                  render="country"
                  value={formData[type]?.CountryCode || ""}
                  onChange={(changes) => handleLocationChange(changes, type)}
                  countryValue={formData[type]?.CountryCode || ""}
                  stateValue={formData[type]?.StateProvinceCode || ""}
                  error={!!formErrors[`${type}_CountryCode`]}
                  req
                />
                {formErrors[`${type}_CountryCode`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_CountryCode`]}</p>}
              </div>
              {/* Conditionally render State picker only when a country is selected */}
              {formData[type]?.CountryCode && (
                <div>
                  <CountryStateCityPicker
                    render="state"
                    value={formData[type]?.StateProvinceCode || ""}
                    onChange={(changes) => handleLocationChange(changes, type)}
                    countryValue={formData[type]?.CountryCode || ""}
                    stateValue={formData[type]?.StateProvinceCode || ""}
                    isDisabled={!formData[type]?.CountryCode}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              {/* Conditionally render City picker only when a state is selected */}
              {formData[type]?.StateProvinceCode && ( // Changed condition to StateProvinceCode
                <div>
                  <CountryStateCityPicker
                    render="city"
                    value={formData[type]?.City || ""}
                    onChange={(changes) => handleLocationChange(changes, type)}
                    countryValue={formData[type]?.CountryCode || ""}
                    stateValue={formData[type]?.StateProvinceCode || ""}
                    error={!!formErrors[`${type}_City`]}
                    req
                  />
                  {formErrors[`${type}_City`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_City`]}</p>}
                </div>
              )}
              <div>
                <Input
                  name="PostalCode"
                  label="Postal Code"
                  type="number"
                  value={formData[type]?.PostalCode || ""}
                  onChange={(e) => handleChange(e, type)}
                  error={!!formErrors[`${type}_PostalCode`]}
                  req
                  disabled={isFromQuotation}
                />
                {formErrors[`${type}_PostalCode`] && <p className="text-red-500 text-xs mt-1">{formErrors[`${type}_PostalCode`]}</p>}
              </div>
            </div>

          </div>
        ))}

        <div className="flex justify-end">
          <Button type="button" onClick={handleNext}>
            Next
          </Button>
        </div>
      </form>
    </div>
  );
}

export default OverlayOne;
