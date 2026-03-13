// @utils/upsDateTimeFormatter.js
import { format } from "date-fns";

export function formatUPSDateTime(date, time, gmtOffset) {
  if (!date || !time) return "Date/Time Unknown";

  try {
    const iso = `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}T${time.slice(0, 2)}:${time.slice(2, 4)}:${time.slice(4, 6)}${gmtOffset}`;
    return format(new Date(iso), "PPPpp"); // Example: Mar 20, 2024 at 3:20 AM
  } catch (e) {
    console.warn("Invalid UPS date/time:", e);
    return "Invalid Date/Time";
  }
}
