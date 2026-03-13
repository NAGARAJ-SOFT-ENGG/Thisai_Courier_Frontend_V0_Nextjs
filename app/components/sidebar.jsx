"use client"

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image"; 
import { usePathname } from "next/navigation";
import {
  FaTachometerAlt,
  FaTruck,
  FaUsers,
  FaUserTie,
  FaBox,
  FaClipboardList,
  FaUserAlt,
  FaAngleDoubleLeft,
  FaFileAlt
} from "react-icons/fa";

const Sidebar = () => {
  const pathname = usePathname(); // Get the current route
  const [isOpen, setIsOpen] = useState(true);
  const [userRole, setUserRole] = useState(""); // Store the user's role

  const countryCodes = [
    { code: "+1", name: "USA" },
    { code: "+44", name: "UK" },
    { code: "+91", name: "India" },
  ];

  // Fetch the user role from localStorage when the component mounts
  useEffect(() => {
    const role = localStorage.getItem("userRole");
    setUserRole(role || "");
    console.log("User Role:", role);  // Debugging line
  }, []);

  const menuItems = [
    { name: "Dashboard", href: "#", icon: <FaTachometerAlt className="text-2xl" /> },
    { name: "Tracking", href: "/tracking", icon: <FaTruck className="text-2xl" /> },
    { name: "Quotations", href: "/quotations", icon: <FaFileAlt className="text-2xl" /> },
    { name: "Customers", href: "/customers", icon: <FaUsers className="text-2xl" /> },
    { name: "Agents", href: "/agents", icon: <FaUserTie className="text-2xl" /> },
    { name: "Carriers", href: "/carriers", icon: <FaBox className="text-2xl" /> },
    { name: "Bookings", href: "/bookings", icon: <FaClipboardList className="text-2xl" /> },
    { name: "Users", href: "#", icon: <FaUserAlt className="text-2xl" /> },
  ];

  // Filter menu items based on the user's role
  const filteredMenuItems = () => {
    if (userRole === "customer") {
    return menuItems.filter(item => 
      (item.name === "Dashboard" || 
       item.name === "Bookings" || 
       //  item.name === "Tracking"
       item.name === "Quotations"  
      
      )
      && item.name !== "Customers" // explicitly exclude
    );
    } else if (userRole === "agent") {
      return menuItems.filter(item => 
      (item.name === "Dashboard" || 
       item.name === "Bookings" || 
       item.name === "Quotations" || 
      //  item.name === "Tracking" || 
       item.name === "Customers")
      && item.name !== "Agents" // explicitly exclude
    );
    } else if (userRole === "associate") {
      return menuItems; // Show all items for associate
    }
    return []; // Return an empty array if no role is found
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  if (!userRole) return null; // Prevent rendering until userRole is set

  return (
    <div className="flex flex-col items-center justify-left mr-5 h-[100%]">
      <Link href="/" className="flex items-center justify-center gap-5">
      
      <div
  className={`flex items-center h-full mb-6 transition-all duration-300 ${
    isOpen ? "justify-start mr-10" : "justify-center"
  }`}
>
  <Image
    src="/compass.png"
    alt="Compass"
    width={isOpen ? 130 : 150}
    height={isOpen ? 130 : 150}
    className="transition-all duration-300"
  />
  {isOpen && (
    <h1 className="text-[#FA0526] text-4xl font-semibold font-['Roboto'] transition-all duration-300 ml-[-42px]">
      THISAI
    </h1>
  )}
</div>


      </Link>
      <nav
        className={`transition-all duration-300 ${isOpen ? "w-[265px]" : "w-[80px]"} h-[100%] px-5 py-14 gap-4 bg-[#074E73] rounded-[20px] flex flex-col justify-start relative`}
      >
        <FaAngleDoubleLeft
          className={`absolute top-8 -right-3 p-2 text-4xl text-[#074E73] bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] rounded-full cursor-pointer transform transition-transform duration-300 ${!isOpen ? "rotate-180" : ""}`}
          onClick={toggleSidebar}
          aria-label="Toggle Sidebar"
        />
        {filteredMenuItems().map((item, index) => {

          const isActive = pathname.startsWith(item.href); // Active if the current path starts with the menu item's href
          return (
            <Link key={index} href={item.href} passHref>
              {/* <div
                className={`flex items-center rounded font-['Roboto'] font-medium px-3 py-2 cursor-pointer transition-colors duration-200 ${
                  isActive ? "text-white" : "text-[#9CA3AF]"
                }`}
              > */}

<div
  className={`flex items-center h-10 rounded font-['Roboto'] font-medium px-3 py-2 cursor-pointer transition-colors duration-200 ${
    isActive ? "text-white bg-[#055075]" : "text-[#9CA3AF] hover:bg-[#0C5C88]"
  }`}
>

                <span className="mr-2">{item.icon}</span>
                <span
                  className={`${
                    !isOpen
                      ? "opacity-0 w-0 ml-2 overflow-hidden whitespace-nowrap transition-all duration-300"
                      : "opacity-100 w-auto ml-2 transition-all duration-300"
                  }`}
                >
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
