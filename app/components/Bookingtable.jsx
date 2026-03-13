"use client";
import React, { useState, useEffect } from "react";
import { FaEye } from "react-icons/fa";
import PropTypes from "prop-types";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaUsers, FaUserTie } from "react-icons/fa";
import { API_BASE } from "@/utils/config";



const BookingTable = ({ selectedEntity = {}, userType, currentUser, quotationData }) => {

  const [bookings, setBookings] = useState([]);
  const [infoMessage, setInfoMessage] = useState("");
  const [loggedInUserType, setLoggedInUserType] = useState(null);
  const [loggedInUserEmail, setLoggedInUserEmail] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;


  const router = useRouter();

  useEffect(() => {
    // Get logged-in user type from localStorage or props
    const userData = currentUser || JSON.parse(localStorage.getItem('userData'));
    const userRole = userData?.role?.toLowerCase();
    const userEmail = userData?.email;
    setLoggedInUserType(userRole);
    setLoggedInUserEmail(userEmail);
  }, [currentUser]);

  useEffect(() => {
    async function fetchBookings() {
      try {
        if (!userType) {
          console.error("userType is missing:", userType);
          return;
        }

        // Get current user data from localStorage if not provided
        const userData = currentUser || JSON.parse(localStorage.getItem('userData'));
        const userRole = userData?.role?.toLowerCase();
        const userEmail = userData?.email;

        let apiUrl = "";
        const bookingId = selectedEntity?.booking_id
          ? `?booking_id=${selectedEntity.booking_id}`
          : "";

        switch (userType) {
          case "customer":
            if (!selectedEntity?.customer_email) {
              console.error("ERROR: Customer email is missing", selectedEntity);
              return;
            }
            apiUrl = `${API_BASE}/customers/${encodeURIComponent(
              selectedEntity.customer_email
            )}/bookinglist${bookingId}`;
            break;

          case "agent":
            if (selectedEntity?.customer_email) {
              // Agent is viewing a specific customer: fetch bookings for that customer
              apiUrl = `${API_BASE}/customers/${encodeURIComponent(selectedEntity.customer_email)}/bookinglist${bookingId}`;
            } else if (selectedEntity?.agent_email) {
              // Agent is viewing their own bookings
              const queryParams = new URLSearchParams();
              if (selectedEntity?.booking_id) {
                queryParams.append("booking_id", selectedEntity.booking_id);
              }
              apiUrl = `${API_BASE}/agents/${encodeURIComponent(selectedEntity.agent_email)}/bookings?${queryParams.toString()}`;
            } else {
              console.error("ERROR: Agent email is missing", selectedEntity);
              return;
            }
            break;

          case "booking":
            // For agents viewing bookings, use their specific endpoint
            if (loggedInUserType === 'agent') {
              apiUrl = `${API_BASE}/agents/${encodeURIComponent(userEmail)}/bookings${bookingId}`;
            }
            // For associates/admins, show all bookings
            else {
              apiUrl = `${API_BASE}/bookings/allbookingslist/${bookingId}`;
            }
            break;

          case "quotation":
            apiUrl = `${API_BASE}/quotations/allquotations/${bookingId}`;
            break;

          case "carrier":
            if (!selectedEntity?.carrier_email) {
              console.error("ERROR: Carrier email is missing");
              return;
            }
            apiUrl = `${API_BASE}/carriers/${encodeURIComponent(selectedEntity.carrier_email)}/profile`;
            break;

          default:
            console.error("Invalid userType provided.");
            return;
        }

        const response = await fetch(apiUrl);

        if (!response.ok) {
          let errorData = {};
          try {
            errorData = await response.json();
          } catch (e) {
            const text = await response.text();
            errorData = { detail: text };
          }

          const errorMsg = errorData?.detail || "Unknown error";

          if (errorMsg === "No bookings found for this customer.") {
            console.log("Info:", errorMsg);
            setBookings([]);
            return;
          }

          console.error(`${userType} fetch error:`, errorMsg);
          throw new Error(errorMsg);
        }

        const data = await response.json();
        console.log("API Response Data:", data);

        let bookingsData = [];
        if (["quotation", "carrier"].includes(userType)) {
          bookingsData = Array.isArray(data) ? data : [];
        } else {
          bookingsData = Array.isArray(data?.bookings) ? data.bookings : [];
        }

        // Filter data to show only bookings/quotations created by the logged-in user
        // Filter data to show only bookings/quotations created by the logged-in user
        bookingsData = bookingsData.filter(booking => {
          const bookingAgentEmail =
            booking?.agent_email?.toLowerCase() ||
            booking?.creator_email?.toLowerCase() ||
            booking?.booking_user?.email?.toLowerCase() ||
            booking?.associated_user?.email?.toLowerCase() ||
            booking?.created_by_user?.email?.toLowerCase() ||
            booking?.package_details?.[0]?.booking_by?.toLowerCase() ||
            "";

          if (loggedInUserType === 'agent') {
            return bookingAgentEmail === userEmail.toLowerCase();
          }
          else if (loggedInUserType === 'customer') {
            const bookingCustomerEmail =
              booking?.customer_email?.toLowerCase() ||
              booking?.creator_email?.toLowerCase() ||
              booking?.booking_user?.email?.toLowerCase() ||
              booking?.associated_user?.email?.toLowerCase() ||
              booking?.created_by_user?.email?.toLowerCase() ||
              booking?.package_details?.[0]?.booking_by?.toLowerCase() ||
              "";
            return bookingCustomerEmail === userEmail.toLowerCase();
          }
          else if (loggedInUserType === 'associate' || loggedInUserType === 'thisai') {
            return true;
          }
          return false;
        });

        setBookings(bookingsData);
      } catch (error) {
        console.error(`Failed to fetch ${userType} data:`, error);
        setBookings([]);
      }
    }

    fetchBookings();
  }, [selectedEntity, userType, currentUser, loggedInUserType, loggedInUserEmail]);


  // Define headers and corresponding data fields based on userType
  const tableConfig = {
    customer: {
      headers: ["From", "To", "Type", "Status", "Action"],
      fields: ["from_city", "to_city", "package_type", "booking_status"],
    },
    agent: {
      headers: ["Booking ID", "From", "To", "Type", "Status", "Action"],
      fields: ["booking_id", "from_city", "to_city", "package_type", "booking_status"],
    },
    booking: {
      headers: [
        "Booking ID",
        "Tracking ID",
        "Associated By",
        "Association Name",
        "Package Type",
        "Carrier Name",
        "Carrier Plan",
        "Status",
        "Action",
      ],
      fields: [
        "booking_id",
        "tracking_number",
        "Associated_by",
        "Association_name",
        "package_type",
        "carrier_name",
        "carrier_plan",
        "booking_status",
      ],
    },
    carrier: {
      headers: [
        "Carrier Name",
        "Account ID",
        "Account",
        "Amount",
        "Payment Status",
        "Payment Mode",
        "Invoice",
      ],
      fields: [
        "carrier_name",
        "account_id",
        "account_name",
        "account_number",
        "payment_status",
        "payment_mode",
        "invoice",
      ],
    },
    quotation: {
      headers: [
        // "Quotation Number",
        "Date of Quotation",
        "User Type",
        "Requested By",
        "Package Type",
        "Weight(LBS)",
        "Carrier Name",
        "Carrier Plan",
        "Action",
      ],
      fields: [
        // "quotation_id",
        "Date",
        "Associated_by",
        "Association_name",
        "package_type",
        "weight",
        "carrier_name",
        "carrier_plan"
      ],
    },
  };

  const { headers, fields } = tableConfig[userType] || {
    headers: [],
    fields: [],
  };

  const listTitle =
    userType === "quotation"
      ? "Quotation List"
      : userType === "carrier"
        ? "Payments"
        : "Booking List";

  const noDataMessage =
    userType === "quotation"
      ? "No quotations available"
      : userType === "carrier"
        ? "No payments available"
        : "No bookings available";
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentBookings = bookings.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(bookings.length / itemsPerPage);



  return (
    <div className="container mx-0 md:w-[100%]">
      <h1 className="text-[#4972b4] text-2xl font-bold font-Condensed mb-4">
        {userType === "quotation" ? "Quotation List" :
          userType === "carrier" ? "Payments" : "Booking List"}
      </h1>

      {/* Table Container with Scrollable Body */}
      <div className=" border rounded-lg overflow-hidden">
        <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">

          <table className="min-w-full bg-white border">
            {/* Fixed Table Header */}
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#4972b4] text-gray-900 text-left font-bold font-Condensed">
                {tableConfig[userType]?.headers.map((header, index) => (
                  <th
                    key={index}
                    className={`py-2 px-4 border-r border-gray-300 text-left${index === 0
                        ? "rounded-tl-lg"
                        : index === headers.length - 1
                          ? "rounded-tr-lg"
                          : ""
                      }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            {/* Scrollable Table Body */}
            <tbody className="overflow-y-auto">
              {bookings.length > 0 ? (
                currentBookings.map((booking, index) => (
                  <tr key={index} className="text-left text-gray-800  font-Condensed hover:bg-gray-100">
                    {fields.map((field, idx) => {
                      let cellValue = "N/A";

                      if (userType === "customer" || userType === "agent") {
                        switch (field) {
                          case "from_city":
                            cellValue = booking?.ship_from_address?.city || "N/A";
                            break;
                          case "to_city":
                            cellValue = booking?.ship_to_address?.city || "N/A";
                            break;
                          case "package_type":
                            cellValue = booking?.package_details?.[0]?.package_items?.[0]?.package_type || "N/A";
                            break;
                          case "booking_status":
                            cellValue = booking?.booking_status || "N/A";
                            break;
                          case "booking_id":
                            cellValue = booking?.booking_id || "N/A";
                            break;
                          default:
                            cellValue = booking[field] || "N/A";
                        }
                      }

                      if (userType === "carrier") {
                        switch (field) {
                          case "carrier_name":
                            cellValue = booking.carrier_name || "N/A";
                            break;
                          case "account_id":
                            cellValue = booking.account_id || "N/A";
                            break;
                          case "account_name":
                            cellValue = booking.account_name || "N/A";
                            break;
                          case "account_number":
                            cellValue = booking.account_number || "N/A";
                            break;
                          case "payment_status":
                            cellValue = booking.payment_status || "N/A";
                            break;
                          case "payment_mode":
                            cellValue = booking.payment_mode || "N/A";
                            break;
                          case "invoice":
                            cellValue = booking.invoice || "N/A";
                            break;
                          default:
                            cellValue = booking[field] || "N/A";
                        }
                      } else if (userType === "quotation" || userType === "booking") {
                        switch (field) {
                          case "Associated_by":
                            const bookingRole =
                              booking?.creator_type?.toLowerCase() ||
                              booking?.package_details?.[0]?.booking_by ||
                              booking?.booking_by ||
                              booking?.associated_by ||
                              booking?.created_by ||
                              "N/A";

                            const role = String(bookingRole).toLowerCase();

                            if (role.includes("customer")) {
                              cellValue = <FaUsers className="text-2xl text-[#0ea5e9]" />;
                            } else if (role.includes("agent")) {
                              cellValue = <FaUserTie className="text-2xl text-[#4F86B6]" />;
                            } else if (role.includes("associate") || role.includes("thisai")) {
                              cellValue = (
                                <Image
                                  src="/compassLogo.png"
                                  alt="ThisAI logo"
                                  width={20}
                                  height={100}
                                  className="object-fill"
                                />
                              );
                            } else {
                              cellValue = <div className="w-5 h-5 bg-gray-300 rounded-full"></div>;
                            }
                            break;

                          case "Association_name":
                            const associationName =
                              booking?.creator_name ||
                              booking?.package_details?.[0]?.booking_by ||
                              booking?.booking_user?.name ||
                              booking?.associated_user?.name ||
                              booking?.created_by_user?.name ||
                              booking?.customer_name ||
                              booking?.agent_name ||
                              booking?.associate_name ||
                              "N/A";

                            // For customers and agents, show only their own name if they created it
                            if (loggedInUserType === 'customer') {
                              cellValue = booking?.customer_name || associationName;
                            } else if (loggedInUserType === 'agent') {
                              cellValue = booking?.agent_name || associationName;
                            } else {
                              cellValue = associationName;
                            }
                            break;

                          case "package_type":
                            const packageItems = booking?.package_details?.[0]?.package_items;
                            cellValue = packageItems?.[0]?.package_type || "N/A";
                            break;

                          case "weight":
                            cellValue = booking?.package_details?.[0]?.package_items?.[0]?.weight || "N/A";
                            break;

                          case "carrier_name":
                            cellValue = booking?.package_details?.[0]?.carrier_plans?.[0]?.carrier_name || "N/A";
                            break;

                          case "carrier_plan":
                            cellValue = booking?.package_details?.[0]?.carrier_plans?.[0]?.carrier_plan || "N/A";
                            break;

                          case "Date":
                            const bookingDate = booking?.package_details?.[0]?.booking_date;
                            const dateObj = new Date(bookingDate);
                            if (bookingDate && !isNaN(dateObj.getTime())) {
                              cellValue = dateObj.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              });
                            } else {
                              cellValue = "N/A";
                            }
                            break;
                          default:
                            const value = booking[field];
                            cellValue =
                              typeof value === "object" && value !== null
                                ? Array.isArray(value)
                                  ? value.map(item => item?.type || "N/A").join(", ")
                                  : value.type || "N/A"
                                : value || "N/A";
                        }
                      } else if (booking) {
                        switch (field) {
                          case "booking_id":
                            cellValue = booking?.booking_id ?? "N/A";
                            break;
                          case "tracking_number":
                            cellValue = booking.tracking_number || "N/A";
                            break;
                          case "from_city":
                            cellValue = booking?.ship_from_address?.city || "N/A";
                            break;
                          case "to_city":
                            cellValue = booking?.ship_to_address?.city || "N/A";
                            break;
                          case "package_type":
                            cellValue = booking?.package_details?.[0]?.package_items?.[0]?.package_type || "N/A";
                            break;
                          case "carrier_name":
                            cellValue = booking?.package_details?.[0]?.carrier_plans?.[0]?.carrier_name || "N/A";
                            break;
                          case "carrier_plan":
                            cellValue = booking?.package_details?.[0]?.carrier_plans?.[0]?.carrier_plan || "N/A";
                            break;
                          case "booking_status":
                            cellValue = booking?.booking_status || "N/A";
                            break;
                          default:
                            cellValue = booking[field] || "N/A";
                        }
                      }

                      return (
                        <td key={idx} className="py-2 px-4 border-b">
                          {cellValue}
                        </td>
                      );
                    })}
                    <td className="py-2 px-4 border-b text-center">
                      <button
                        className="text-blue-500 hover:text-blue-700"
                        onClick={async () => {
                          console.log("Button Clicked! userType:", userType, "Booking:", booking);

                          if (!booking) {
                            alert("Error: Booking data is missing!");
                            return;
                          }

                          let currentBookingId = null;
                          let bookingToSave = { ...booking };

                          if (userType === "quotation") {
                            currentBookingId = booking?.quotation_id || null;

                            try {
                              const response = await fetch(
                                `${API_BASE}/quotations/${currentBookingId}/viewquotation/`
                              );
                              if (response.ok) {
                                const data = await response.json();
                                bookingToSave.customer_id = data.customer_id || data.creator_id || null;
                                bookingToSave.customer_name = data.customer_name || data.creator_name || "";
                                bookingToSave.to_pincode = data.to_pincode || data.creator_name || "";
                                bookingToSave.from_pincode = data.from_pincode || data.creator_name || "";
                                bookingToSave.customer_email = data.customer_email || data.package_details?.[0]?.booking_by || "";
                              } else {
                                bookingToSave.customer_id = booking.customer_id || booking.creator_id || null;
                                bookingToSave.customer_name = booking.customer_name || booking.creator_name || "";
                                bookingToSave.customer_email = booking.customer_email || booking.package_details?.[0]?.booking_by || "";
                              }
                            } catch (e) {
                              console.error("Failed to fetch full quotation details:", e);
                              bookingToSave.customer_id = booking.customer_id || booking.creator_id || null;
                              bookingToSave.customer_name = booking.customer_name || booking.creator_name || "";
                              bookingToSave.customer_email = booking.customer_email || booking.package_details?.[0]?.booking_by || "";
                            }
                          } else {
                            currentBookingId = booking?.booking_id || null;
                          }

                          console.log("Final booking data to save:", bookingToSave);
                          localStorage.setItem("formData", JSON.stringify(bookingToSave));

                          const path = userType === "quotation"
                            ? `/quotations/review?quotation_id=${encodeURIComponent(currentBookingId)}`
                            : `/bookings/bookingdetails?booking_id=${encodeURIComponent(currentBookingId)}`;

                          router.push(path);
                        }}
                      >
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={fields.length + 1}
                    className="text-center py-4 text-gray-500 border-b"
                  >
                    {noDataMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
         <div className="flex justify-center items-center gap-3 px-4 py-3 bg-white border-t text-sm font-medium">
  {/* First Page */}
  <button
    onClick={() => setCurrentPage(1)}
    disabled={currentPage === 1}
className="text-xl px-2 py-1 text-gray-700 font-bold disabled:opacity-50 border border-black rounded"

  >
    &laquo;
  </button>

  {/* Prev */}
  <button
    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
    disabled={currentPage === 1}
   className="text-xl px-2 py-1 text-gray-700 font-bold disabled:opacity-50 border border-black rounded"

  >
    &lsaquo;
  </button>

  {/* Current Page of Total Pages */}
  <span className="text-sm px-2 py-1 text-gray-700 font-bold disabled:opacity-50 border border-black rounded"
>
    {currentPage} of {totalPages} pages
  </span>

  {/* Next */}
  <button
    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
    disabled={currentPage === totalPages}
    className="text-xl px-2 py-1 text-gray-700 font-bold disabled:opacity-50 border border-black rounded"

  >
    &rsaquo;
  </button>

  {/* Last Page */}
  <button
    onClick={() => setCurrentPage(totalPages)}
    disabled={currentPage === totalPages}
    className="text-xl px-2 py-1 text-gray-700 font-bold disabled:opacity-50 border border-black rounded"

  >
    &raquo;
  </button>
</div>

        </div>
      </div>
    </div>
  );
};

BookingTable.propTypes = {
  selectedEntity: PropTypes.object,
  userType: PropTypes.string.isRequired,
  currentUser: PropTypes.object,
};

export default BookingTable;
