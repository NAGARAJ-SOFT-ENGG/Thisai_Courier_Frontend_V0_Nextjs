"use client";
import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
import { FaArrowUp, FaWallet } from 'react-icons/fa';
import PropTypes from 'prop-types';

Chart.register(...registerables);

const ResponsiveBarChart = ({
  entityType = "Customers",
  chartLabels = [],
  chartValues = []
}) => {

  // Add validation
  if (!chartLabels.length || !chartValues.length || chartValues.every(val => val === 0)) {
    return (
      <div className="w-[100%] h-[100%] max-w-2xl p-4 rounded-lg shadow-[0px_0px_1.5px_0px_rgba(0,0,0,0.25)]">
        <p>No Data Available</p>
      </div>
    );
  }

  // Check if we have meaningful data (not just empty arrays)
  const hasRealData = chartLabels.length > 0 && 
                   chartValues.length > 0 &&
                   !chartLabels.includes('No Data Available') &&
                   !chartLabels.includes('No Bookings Available') &&
                   chartValues.some(val => val > 0);

  const data = {
    labels: chartLabels,
    datasets: [
      {
        data: chartValues,
        backgroundColor: chartLabels.map((_, index) =>
          index === chartLabels.length - 1
            ? 'rgba(54, 162, 235, 0.2)'
            : 'rgba(75, 192, 192, 0.2)'
        ),
        borderColor: chartLabels.map((_, index) =>
          index === chartLabels.length - 1
            ? 'rgba(54, 162, 235, 1)'
            : 'rgba(75, 192, 192, 1)'
        ),
        borderWidth: 1,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
      },
    },
  };

  const isEmptyData = !chartLabels.length || 
                     !chartValues.length || 
                     chartLabels[0] === 'No Data Available' ||
                     chartValues.every(val => val === 0);

  if (!hasRealData) {
    return (
      <div className="w-[100%] h-[100%] max-w-2xl p-4 rounded-lg shadow-[0px_0px_1.5px_0px_rgba(0,0,0,0.25)]">
        <p>No data available for the chart</p>
      </div>
    );
  }
  
  return (
    <div className="w-[100%] h-[100%] max-w-2xl p-4 rounded-lg shadow-[0px_0px_1.5px_0px_rgba(0,0,0,0.25)]">
      <div className="flex items-center gap-[6px] mb-[2px]">
        <FaWallet style={{ color: '#4c62b8', fontSize: '18px' }} />
        <h2 className="text-gray-900 font-semibold font-Condensed">
          {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
        </h2>
      </div>
      {/* <p className="text-gray-900 text-[32px] font-semibold font-Roboto">$20,245</p> */}
      <div className='flex items-center gap-[5px] mt-2 mb-2'>
        <button className='flex h-[21px] p-1 bg-[#e8fff4] rounded-[156.74px] border border-[#1dbf73] text-[#1dbf73] text-[10px] items-center'>
          <FaArrowUp style={{ fontSize: '15px', color: '#1DBF73' }} />12%
        </button>
        <p>vs last year</p>
      </div>
      <div className="w-[70%] h-full">
        <Bar data={data} options={options} />
      </div>
    </div>
  );
};

export default ResponsiveBarChart;

