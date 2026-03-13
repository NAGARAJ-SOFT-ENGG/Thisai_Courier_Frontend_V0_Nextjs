import React from 'react';

export const ConfirmationDialog = ({ isOpen, onClose, onConfirm, action, entityName }) => {
  if (!isOpen) return null;

  const isActivate = action.toLowerCase() === 'activate';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 transition-opacity duration-300">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md transform transition-transform duration-300 scale-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">{action} Confirmation</h2>
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to{' '}
          <span className={isActivate ? 'text-green-600' : 'text-red-600'}>{action.toLowerCase()}</span>{' '}
          <strong>{entityName}</strong>?
        </p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md text-sm"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 text-white rounded-md text-sm ${
              isActivate
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-red-600 hover:bg-red-700'
            }`}
          >
            {action}
          </button>
        </div>
      </div>
    </div>
  );
};


