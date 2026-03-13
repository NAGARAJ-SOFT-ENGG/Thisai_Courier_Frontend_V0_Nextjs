import { useState } from "react"; 


export const fetchLocationByPincode = async (pincode, type) => {

  const [formData, setFormData] = useState("")
  if (!pincode || pincode.length < 4) return;  // basic validation

  try {
    const countryCode = 'us'; // Default to 'us'. Change if you want dynamic country codes.

    const response = await fetch(`https://api.zippopotam.us/${countryCode}/${pincode}`);

    if (!response.ok) {
      throw new Error("Invalid Pincode");
    }

    const data = await response.json();

    const place = data.places[0];

    if (type === "from") {
      setFormData(prev => ({
        ...prev,
        from_city: place['place name'] || '',
        from_state: place['state abbreviation'] || '',
        from_country: data.country || 'US',
      }));
    } else if (type === "to") {
      setFormData(prev => ({
        ...prev,
        to_city: place['place name'] || '',
        to_state: place['state abbreviation'] || '',
        to_country: data.country || 'US',
      }));
    }
  } catch (error) {
    console.error("Pincode lookup failed:", error);
    // Optionally clear fields on failure:
    if (type === "from") {
      setFormData(prev => ({
        ...prev,
        from_city: '',
        from_state: '',
        from_country: '',
      }));
    } else if (type === "to") {
      setFormData(prev => ({
        ...prev,
        to_city: '',
        to_state: '',
        to_country: '',
      }));
    }
  }
};
