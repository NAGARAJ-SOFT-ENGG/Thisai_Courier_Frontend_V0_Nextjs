// "use client";
// import React, { useState, useEffect } from "react";
// import { FaSearch } from "react-icons/fa";

// export default function TrackingList({ customData, selectedTracking, onTrackingClick }) {
//   const [list, setList] = useState([]);
//   const [search, setSearch] = useState("");

//   useEffect(() => {
//     setList(customData || []);
//   }, [customData]);

//   const filtered = list.filter(item =>
//     item.from_address?.name?.toLowerCase()?.includes(search.toLowerCase()) ||
//     item.to_address?.name?.toLowerCase()?.includes(search.toLowerCase())
//   );

//   return (
//     <div className="max-w-sm mx-auto lg:w-[70%] h-full p-4 bg-[#F1F4F7] rounded-lg flex flex-col md:w-[50%] gap-4 items-center">
//       <div className="w-full sticky top-0 bg-[#F1F4F7]">
//         <div className="flex items-center px-4 mb-4 h-12 w-full bg-white rounded-md">
//           <FaSearch className="text-gray-700 text-xl mr-2" />
//           <input
//             type="text"
//             placeholder="Search bookings"
//             className="flex-grow p-2 outline-none rounded-md"
//             value={search}
//             onChange={e => setSearch(e.target.value)}
//           />
//         </div>
//       </div>

//       <div className="w-full h-[700px] overflow-y-auto no-scrollbar">
//         {filtered.length === 0 ? (
//           <div className="text-center text-gray-600 font-Inter">No bookings found</div>
//         ) : (
//           <ul className="w-full flex flex-col gap-2">
//             {filtered.map((booking) => (
//               <li
//                 key={booking.booking_id}
//                 onClick={() => onTrackingClick(booking)}
//                 className={`flex flex-col px-4 py-3 border rounded-lg shadow-sm cursor-pointer ${selectedTracking?.booking_id === booking.booking_id
//                     ? "bg-blue-50 border-blue-300"
//                     : "bg-white"
//                   }`}
//               >
//                 <div className="font-semibold font-Inter text-gray-800">
//                   {booking.from_address?.name} ({booking.from_address?.pincode})
//                 </div>
//                 <div className="text-sm text-gray-800">
//                   {new Date(booking.booking_date).toLocaleDateString()}
//                 </div>
//                 <div className="font-semibold font-Inter text-gray-800">
//                   {booking.to_address?.name} ({booking.to_address?.pincode})
//                 </div>
//                 <div className="text-sm text-gray-800">
//                   {Array.from(new Set(booking.booking_items.map(item => item.package_type)))
//                     .map((type, index) => (
//                       <div key={index}>{type}</div>
//                     ))}
//                 </div>
//               </li>
//             ))}
//           </ul>

//         )}
//       </div>
//     </div>
//   );
// }

"use client";
import React, { useState, useEffect } from "react";
import { FaSearch, FaCrown } from "react-icons/fa";

export default function TrackingList({ customData, selectedTracking, onTrackingClick }) {
  const [list, setList] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setList(customData || []);
  }, [customData]);

  const filtered = list.filter(item =>
    item.from_address?.name?.toLowerCase()?.includes(search.toLowerCase()) ||
    item.to_address?.name?.toLowerCase()?.includes(search.toLowerCase())
  );

  return (
    <div className="max-w-sm mx-auto lg:w-[70%] h-full p-4 bg-[#F1F4F7] rounded-lg flex flex-col md:w-[50%] gap-4 items-center">
      <div className="w-full sticky top-0 bg-[#F1F4F7]">
        <div className="flex items-center px-4 mb-4 h-12 w-full bg-white rounded-md">
          <FaSearch className="text-gray-700 text-xl mr-2" />
          <input
            type="text"
            placeholder="Search bookings"
            className="flex-grow p-2 outline-none rounded-md font-Mono"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="w-full h-[700px] overflow-y-auto no-scrollbar">
        {filtered.length === 0 ? (
          <div className="text-center text-gray-600 font-Mono text-[1rem]">No bookings found</div>
        ) : (
          <ul className="w-full flex flex-col gap-2">
            {filtered.map((booking) => (
              <li
                key={booking.booking_id}
                onClick={() => onTrackingClick(booking)}
                className={`flex flex-col px-4 py-3 border rounded-lg shadow-sm cursor-pointer transition-all duration-200 ${
                  selectedTracking?.booking_id === booking.booking_id
                    ? "bg-blue-50 border-blue-300"
                    : "bg-white"
                }`}
              >
                <div className="font-bold font-Inria text-gray-900 text-[1rem]">
                  {booking.from_address?.name} ({booking.from_address?.pincode})
                </div>

                <div className="text-[#718096] text-[1rem] font-normal font-Mono">
                  {new Date(booking.booking_date).toLocaleDateString()}
                </div>

                <div className="font-bold font-Inria text-gray-900 text-[1rem]">
                  {booking.to_address?.name} ({booking.to_address?.pincode})
                </div>

                <div className="text-[#718096] text-[1rem] font-normal font-Mono">
                  {Array.from(new Set(booking.booking_items.map(item => item.package_type))).map(
                    (type, index) => (
                      <div key={index}>{type}</div>
                    )
                  )}
                </div>

                {booking.tracking_category === "tier_1" && (
                  <div className="flex justify-end mt-2">
                    <FaCrown className="text-[#4972b4] text-xl" />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
