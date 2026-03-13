//login/page.jsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { API_BASE } from "@/utils/config";


export default function LoginPage() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.role.trim()) newErrors.role = "Select a role";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!formData.password.trim()) newErrors.password = "Password is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    console.time('Total login time');

    if (validate()) {
      setIsLoading(true);
      try {


        const role = formData.role.toLowerCase().trim();

        let endpoint, payload;
        switch (role) {
          case "customer":
            endpoint = `${API_BASE}/customers/login`;
            payload = {
              customer_email: formData.email,
              password: formData.password,
              role: formData.role
            };
            break;
          case "agent":
            endpoint = `${API_BASE}/agents/login`;
            payload = {
              agent_email: formData.email,
              password: formData.password,
              role: formData.role
            };
            break;
          case "associate":
            endpoint = `${API_BASE}/associates/login`;
            payload = {
              associates_email: formData.email,
              password: formData.password,
              role: formData.role
            };
            break;
        }

        console.time('API call');

        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        console.timeEnd('API call');

        const data = await response.json();
        console.timeEnd('Total login time');

        if (response.ok) {
          // Prepare user data
          const userData = {
            name: data.customer_name || data.agent_name || data.associate_name ||
              data.name ||
              formData.email.split('@')[0].charAt(0).toUpperCase() +
              formData.email.split('@')[0].slice(1),
            email: formData.email,
            role: data.role,
            token: data.token,
            id: data.customer_id || data.agent_id || data.associates_id || data.id,
            credential_id: data.customer_credential_id || data.agent_credential_id || data.associate_credential_id
          };

          // Handle role-specific data
          if (role === "customer" && data.customer_id) {
            userData.id = data.customer_id;
            userData.credential_id = data.customer_credential_id;
            userData.name = data.customer_name || userData.name;
          } else if (role === "agent" && data.agent_id) {
            userData.id = data.agent_id;
            userData.credential_id = data.agent_credential_id;
            userData.name = data.agent_name || userData.name;
          } else if (role === "associate") {
            const tokenPayload = JSON.parse(atob(data.token.split('.')[1]));
            userData.id = tokenPayload.associate_id || data.associate_id;
            userData.name = data.associate_name || userData.name;
          }

          // Capitalize name
          if (userData.name) {
            userData.name = userData.name.charAt(0).toUpperCase() + userData.name.slice(1);
          }

          // Save user data
          localStorage.setItem("userRole", role);
          localStorage.setItem("authToken", data.token);
          localStorage.setItem("userData", JSON.stringify(userData));

          // Single redirection based on role
          switch (role) {
            case "customer":
              router.push("/bookings");
              break;
            case "agent":
              router.push("/bookings");
              break;
            case "associate":
              router.push("/customers");
              break;
            default:
              router.push("/");
          }
        } else {
          let errorMessage = "Login failed. Please check your credentials";
          if (data.detail) {
            errorMessage = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
          } else if (data.message) {
            errorMessage = data.message;
          }
          throw new Error(errorMessage);
        }
      } catch (error) {
        setErrors({
          apiError: error.message || "An unexpected error occurred during login"
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (!isClient) {
    return null;
  }

  return (
    <div className="w-[100%] h-screen bg-[#ffffff] rounded-[10px] flex  justify-center items-start">

      <div className="relative h-screen w-[35%] bg-blue-100">
        <Image
          src="/sidelogo.jpeg"
          alt="logo"
          fill
          className="object-cover left-0"
          sizes="(max-width: 768px) 100vw, 35vw"
          priority={false}
          loading="lazy"
          fetchPriority="low"  // Explicitly tell browser this is low priority
          unoptimized={true}   // Disable Next.js optimization if image is already optimized
        />
      </div>
      <div className="flex flex-col w-[65%] px-[240px]">
        {/* </div> */}

        {/* Right Side: Signup/Login Form */}
        <div className="flex flex-col gap-2 items-center h-full  overflow-y-auto overflow-hidden no-scrollbar">
          <Image
            src="/signuplogo.jpeg"
            alt="logo"
            width={80}
            height={80}
            priority
          />
          {/* Tabs: Login */}
          <div className="flex justify-around m-auto mb-6">
            {isClient && (
              <button
                className={`text-[28px] font-Roboto font-semibold ${!isSignup
                    ? "text-[#074E73] border-b-4 w-[150px] border-[#074E73]"
                    : "text-gray-500"
                  }`}
                onClick={() => setIsSignup(false)}
              >
                Login
              </button>
            )}
          </div>
        </div>
        <div className="w-[100%] px-8 pt-11 bg-[#8da4ba] rounded-[10px] p-20">
          {/* Form Fields */}
          <div className="">

            <div>
              <div className="w-full ">
                <label className="block text-gray-700 font-Roboto font-medium mb-2">Role</label>
                <select
                  className="w-full bg-white px-4 py-3 border rounded-lg pr-4"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="" disabled>Select Association</option>
                  <option value="Customer">Customer</option>
                  <option value="Agent">Agent</option>
                  <option value="Associate">Associate</option>
                </select>
                {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role}</p>}
              </div>

              <div className="w-full mt-6">
                <label htmlFor="" className="block text-gray-700 font-Roboto font-medium mb-2">Email</label>
                <div className="flex items-center bg-white px-4 gap-3 rounded-lg border">
                  <FaEnvelope style={{ "fontSize": "20px" }} className="text-gray-900" />
                  <input
                    type="text"
                    placeholder="Email"
                    className="w-full h-11 focus:outline-none bg-transparent text-gray-900"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>

              <div className="flex flex-col h-full mt-6">
                <label htmlFor="" className="block text-gray-700 font-Roboto font-medium mb-2">Password</label>
                <div className="flex items-center bg-white px-4 py-3 gap-3 rounded-lg border">
                  <FaLock style={{ "fontSize": "20px" }} className="text-gray-900" />
                  <input
                    type="password"
                    placeholder="Password"
                    className="w-full focus:outline-none bg-transparent text-gray-900"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>
            </div>

            <button
              className="w-full mt-10 bg-[#074E73] text-white py-3 rounded-lg"
              onClick={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Log in"}
            </button>

            {/* Signup redirect text */}
            <p className="mt-4 text-center text-gray-800">
              Wants to become a Customer?{" "}
              <span
                onClick={() => router.push("/signup")}
                className="text-blue-600 cursor-pointer hover:underline"
              >
                Signup
              </span>
            </p>
          </div>
        </div>




        <div className="text-gray-500 text-center text-sm tracking-wider">
          <span className="flex gap-1 justify-center items-center mt-2">
            <span className="px-1">Terms</span>
            <span className="px-1">•</span>
            <span className="px-1">Privacy</span>
            <span className="px-1">•</span>
            <span className="px-1">Docs</span>
            <span className="px-1">•</span>
            <span className="px-1">Helps</span>
          </span>
        </div>
      </div>
    </div>
  );

}