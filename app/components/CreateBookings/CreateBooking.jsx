import React, { useState, useEffect } from 'react';
import OverlayOne from '@/components/Overlays/OverlayOne';
import OverlayTwo from '@/components/Overlays/OverlayTwo';
import OverlayThree from '@/components/Overlays/OverlayThree';

import BookingReview from '@/bookings/bookingdetails/page';

function ParentOverlayManager({ onClose, startFromQuotation = false, quotationData = null }) {
  const [currentStep, setCurrentStep] = useState(startFromQuotation ? 0 : 0);
  const [shippingRates, setShippingRates] = useState([]);
  const [formData, setFormData] = useState(() => {
  const initialData = {
    ship_to_address: { 
      Name: '', Mobile: '', Email: '', Address: '', 
      City: '', StateProvinceCode: '', PostalCode: '', CountryCode: '' 
    },
    ship_from_address: { 
      Name: '', Mobile: '', Email: '', Address: '', 
      City: '', StateProvinceCode: '', PostalCode: '', CountryCode: '' 
    },
    package_details: [{
      weight: '', length: '', width: '', height: '',
      package_type: '', pickup_date: ''
    }],
    package_count: 1,
    customer_id: null,
    customer_name: '',
    customer_email: ''
  };

  if (startFromQuotation && quotationData) {
  const shipFrom = quotationData.address?.ship_from || quotationData.ship_from_address;
  const shipTo = quotationData.address?.ship_to || quotationData.ship_to_address;

  // Flatten all package_items, but keep their parent pickup_date
  let flatPackages = [];
  if (Array.isArray(quotationData.package_details)) {
  quotationData.package_details.forEach(pkgDetail => {
    (pkgDetail.package_items || []).forEach(item => {
      flatPackages.push({
        weight: item?.weight || '',
        length: item?.length || '',
        width: item?.width || '',
        height: item?.height || '',
        package_type: item?.package_type || '',
        pickup_date: pkgDetail?.pickup_date || '',
        pickup_time: pkgDetail?.pickup_time || '', // <-- add this
      });
    });
  });
} else {
  flatPackages = initialData.package_details;
}

  console.log("Flattened package_details:", flatPackages);

  return {
  ...initialData,
  ...quotationData,
  customer_id: quotationData.customer_id || null,
  customer_name: quotationData.customer_name || '',
  customer_email: quotationData.customer_email || '',
  ship_from_address: {
    ...initialData.ship_from_address,
    Name: shipFrom?.name || shipFrom?.Name || '',
    Mobile: shipFrom?.mobile || shipFrom?.Mobile || '',
    Email: shipFrom?.email || shipFrom?.Email || '',
    Address: shipFrom?.address || shipFrom?.Address || '',
    City: shipFrom?.city || shipFrom?.City || '',
    StateProvinceCode: shipFrom?.state || shipFrom?.stateprovince || shipFrom?.StateProvinceCode || '',
    PostalCode: shipFrom?.pincode || shipFrom?.postal_code || shipFrom?.PostalCode || '',
    CountryCode: shipFrom?.country || shipFrom?.country_code || shipFrom?.CountryCode || '',
  },
  ship_to_address: {
    ...initialData.ship_to_address,
    Name: shipTo?.name || shipTo?.Name || '',
    Mobile: shipTo?.mobile || shipTo?.Mobile || '',
    Email: shipTo?.email || shipTo?.Email || '',
    Address: shipTo?.address || shipTo?.Address || '',
    City: shipTo?.city || shipTo?.City || '',
    StateProvinceCode: shipTo?.state || shipTo?.stateprovince || shipTo?.StateProvinceCode || '',
    PostalCode: shipTo?.pincode || shipTo?.postal_code || shipTo?.PostalCode || '',
    CountryCode: shipTo?.country || shipTo?.country_code || shipTo?.CountryCode || '',
  },
  package_details: flatPackages,
  package_count: flatPackages.length,
  from_pincode: shipFrom?.pincode || shipFrom?.postal_code || shipFrom?.PostalCode || '',
  to_pincode: shipTo?.pincode || shipTo?.postal_code || shipTo?.PostalCode || '',
  package_type: flatPackages[0]?.package_type || quotationData.package_type || "",
};
}
    return initialData;
  });

  // Update package details when package_count changes
  useEffect(() => {
    if (formData.package_count > 0) {
      setFormData(prev => {
        const newPackageDetails = Array.from(
          { length: prev.package_count }, 
          (_, i) => prev.package_details[i] || {
            weight: '', length: '', width: '', height: '',
            package_type: '', pickup_date: ''
          }
        );
        
        return { ...prev, package_details: newPackageDetails };
      });
    }
  }, [formData.package_count]);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <OverlayOne 
            onClose={onClose} 
            setCurrentStep={setCurrentStep} 
            formData={formData} 
            setFormData={setFormData}
            isFromQuotation={startFromQuotation}
          />
        );
      case 1:
        return (
          <OverlayTwo
  onClose={onClose}
  setCurrentStep={setCurrentStep}
  formData={formData}
  setFormData={setFormData}
  setShippingRates={setShippingRates}
/>
        );
      case 2:
  return (
    <OverlayThree 
      onClose={onClose} 
      formData={formData} 
      setFormData={setFormData} 
      setCurrentStep={setCurrentStep} 
      shippingRates={shippingRates}
      onProceed={() => setCurrentStep(3)}
    />
  );
      case 3:
        return (
          <BookingReview 
            formData={formData} 
            setCurrentStep={setCurrentStep} 
            onClose={onClose} 
          />
        );
      default:
        return null;
    }
  };

  return <div>{renderStep()}</div>;
}

export default ParentOverlayManager;