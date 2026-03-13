export function initGooglePlacesAutocomplete(inputId, onPlaceSelected, countryCode = 'in') {
  if (!window.google || !window.google.maps) {
    console.error('Google Maps JS API is not loaded');
    return;
  }

  const input = document.getElementById(inputId);
  if (!input) {
    console.error(`Input with ID "${inputId}" not found`);
    return;
  }

  const autocomplete = new window.google.maps.places.Autocomplete(input, {
    types: ['(regions)'],
    componentRestrictions: { country: countryCode },
    fields: ['address_components', 'geometry'],
  });

  autocomplete.addListener('place_changed', () => {
    const place = autocomplete.getPlace();

    const result = {
      postalCode: '',
      city: '',
      state: '',
      stateCode: '',
      country: '',
      countryCode: '',
    };

    for (const component of place.address_components) {
      const types = component.types;
      if (types.includes('postal_code')) result.postalCode = component.long_name;
      if (types.includes('locality')) result.city = component.long_name;
      if (types.includes('administrative_area_level_1')) {
        result.state = component.long_name;
        result.stateCode = component.short_name;
      }
      if (types.includes('country')) {
        result.country = component.long_name;
        result.countryCode = component.short_name;
      }
    }

    if (onPlaceSelected) {
      onPlaceSelected(result);
    }
  });
}


// utils/loadGoogleMaps.js

export function loadGoogleMapsApi(apiKey, libraries = ['places']) {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve(window.google);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=${libraries.join(',')}`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google) {
        resolve(window.google);
      } else {
        reject(new Error('Google Maps failed to load'));
      }
    };

    script.onerror = (err) => {
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });
}
