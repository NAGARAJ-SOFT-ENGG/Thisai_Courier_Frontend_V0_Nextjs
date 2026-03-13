'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { API_BASE } from "@/utils/config";

export default function SignupPage() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const [formData, setFormData] = useState({
    customer_name: "",
    customer_email: "",
    customer_mobile: "",
    customer_address: "",
    customer_city: "",
    customer_state: "",
    customer_country: "",
    customer_pincode: "",
    customer_geolocation: "",
    tax_id: "",
    license_number: "",
    designation: "",
    company_name: "",
    password: "",
    customer_type: "individual",
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};

    // Always required fields
    const requiredFields = [
      "customer_name",
      "customer_email",
      "customer_mobile",
      "customer_address",
      "customer_city",
      "customer_state",
      "customer_country",
      "customer_pincode",
      "customer_geolocation",
      "password",
    ];

    // Add corporate-specific required fields
    if (formData.customer_type === "corporate") {
      requiredFields.push("tax_id", "license_number", "designation", "company_name");
    }

    for (const field of requiredFields) {
      if (!formData[field]?.trim()) {
        newErrors[field] = `${field.replace(/_/g, " ")} is required`;
      }
    }

    if (
      formData.customer_email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customer_email)
    ) {
      newErrors.customer_email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);

    try {
      const payload = {
        ...formData,
        customer_category: "tier_3",
        created_by: formData.customer_email,
      };

      const res = await fetch(`${API_BASE}/customers/createcustomer/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Signup failed");
      }

      alert("Customer created successfully!");
      router.push("/login");

    } catch (err) {
      setErrors({ apiError: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isClient) return null;

  return (
    <div className="w-full h-screen bg-white flex rounded-[10px] overflow-hidden">
      {/* Left Image */}
      <div className="relative w-[35%] bg-blue-100 h-full">
        <Image
          src="/sidelogo.jpeg"
          alt="logo"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 35vw"
          priority={false}
          loading="lazy"
          unoptimized
        />
      </div>

      {/* Right Form */}
      <div className="w-[65%] h-full flex flex-col px-[160px] py-4 overflow-hidden">
        <div className="flex flex-col items-center mb-4 shrink-0">
          <Image
            src="/signuplogo.jpeg"
            alt="logo"
            width={80}
            height={80}
            priority
          />
          <h1 className="text-3xl font-bold text-[#074E73] mt-2">Customer Signup</h1>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <form onSubmit={handleSignup} className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#8da4ba] p-10 rounded-xl w-full">

            {/* Basic fields */}
            {[
              { name: "customer_name", label: "Full Name" },
              { name: "customer_email", label: "Email", type: "email" },
              { name: "customer_mobile", label: "Mobile" },
              { name: "customer_address", label: "Address" },
              { name: "customer_city", label: "City" },
              { name: "customer_state", label: "State" },
              { name: "customer_country", label: "Country" },
              { name: "customer_pincode", label: "Pincode" },
              { name: "customer_geolocation", label: "Geolocation (lat,lng)" },
              { name: "password", label: "Password", type: "password" },
            ].map(({ name, label, type = "text" }) => (
              <div key={name}>
                <label className="block text-gray-800 font-medium mb-2">{label}</label>
                <input
                  type={type}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none bg-white"
                  placeholder={label}
                />
                {errors[name] && (
                  <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
                )}
              </div>
            ))}

            {/* Dropdown for business type */}
            <div className="col-span-2">
              <label className="block text-gray-800 font-medium mb-2">Business Type</label>
              <select
                name="customer_type"
                value={formData.customer_type}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none bg-white"
              >
                <option value="individual">Individual</option>
                <option value="corporate">Corporate</option>
              </select>
            </div>

            {/* Corporate-only fields */}
            {formData.customer_type === "corporate" && (
              <>
                {[
                  { name: "tax_id", label: "Tax ID" },
                  { name: "license_number", label: "License Number" },
                  { name: "designation", label: "Designation" },
                  { name: "company_name", label: "Company Name" },
                ].map(({ name, label }) => (
                  <div key={name}>
                    <label className="block text-gray-800 font-medium mb-2">{label}</label>
                    <input
                      type="text"
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none bg-white"
                      placeholder={label}
                    />
                    {errors[name] && (
                      <p className="text-red-500 text-sm mt-1">{errors[name]}</p>
                    )}
                  </div>
                ))}
              </>
            )}

            {/* API error */}
            {errors.apiError && (
              <div className="col-span-2 text-red-600 text-sm text-center">
                {errors.apiError}
              </div>
            )}

            {/* Submit Button */}
            <div className="col-span-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-[#074E73] text-white py-3 rounded-lg text-lg hover:bg-[#063956]"
              >
                {isLoading ? "Signing up..." : "Signup"}
              </button>
              {/* Redirect to Login */}
              <p className="mt-4 text-center text-gray-800">
                Already have an account?{" "}
                <span
                  onClick={() => router.push("/login")}
                  className="text-blue-600 cursor-pointer hover:underline"
                >
                  Login
                </span>
              </p>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="text-gray-500 text-center text-sm mt-4 shrink-0">
          <span className="flex gap-1 justify-center items-center mt-2">
            <span className="px-1">Terms</span>
            <span className="px-1">•</span>
            <span className="px-1">Privacy</span>
            <span className="px-1">•</span>
            <span className="px-1">Docs</span>
            <span className="px-1">•</span>
            <span className="px-1">Help</span>
          </span>
        </div>
      </div>
    </div>
  );
}
