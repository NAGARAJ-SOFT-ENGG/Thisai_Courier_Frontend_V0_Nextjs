"use client";

import React from "react";
import CreateForm from "@/components/CreateForm/Create";
import EditForm from "@/components/EditForm/Edit";
import CreateBooking from "@/components/CreateBookings/CreateBooking";
import CreateQuotation from "@/components/CreateQuotation/CreateQuotation";


const Modal = ({ isVisible, onClose, entityType, initialData, userRole }) => {
  if (!isVisible) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {entityType === "booking" ? (
          <CreateBooking onClose={onClose} />
        ) : entityType === "quotation" ? (
          <CreateQuotation onClose={onClose} />
        ) : initialData ? (
          <EditForm entityType={entityType} onClose={onClose} userRole={userRole} initialData={initialData} />
        ) : (
          <CreateForm entityType={entityType} onClose={onClose} />
        )}
      </div>
    </div>
  );
};

export default Modal;