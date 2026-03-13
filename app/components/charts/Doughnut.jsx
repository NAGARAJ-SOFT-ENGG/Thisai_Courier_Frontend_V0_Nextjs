"use client";
import React, { useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";
import { FaChartPie } from "react-icons/fa";

Chart.register(ArcElement, Tooltip, Legend);

const capitalizeFirstLetter = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1);
};

const DoughnutChart = ({ pageType = "customer", carrierData }) => {
  console.log("Doughnut received data:", carrierData);

  // Color palette for charts
  const colorPalette = [
    "#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0", "#9966FF", 
    "#FF9F40", "#8AC24A", "#FF5722", "#607D8B", "#9C27B0"
  ];

  // Memoize chart data and real data check
  const { title, labels, data, colors, hasRealData } = useMemo(() => {
    // Default empty state
    const defaultData = {
      title: `${capitalizeFirstLetter(pageType)} Distribution`,
      labels: ['No Data Available'],
      data: [1],
      colors: ['#cccccc'],
      hasRealData: false
    };

    if (!carrierData) return defaultData;

    // Check if we have real data for the selected entity
    const hasRealData = carrierData && 
                   carrierData.labels && 
                   carrierData.labels.length > 0 &&
                   !carrierData.labels.includes('No Data Available') &&
                   !carrierData.labels.includes('No Bookings Available') &&
                   carrierData.counts &&
                   carrierData.counts.some(count => count > 0);

    if (!hasRealData) return defaultData;

    return {
      title: `${capitalizeFirstLetter(pageType)} Distribution`,
      labels: carrierData.labels,
      data: carrierData.counts,
      colors: carrierData.colors || colorPalette.slice(0, carrierData.labels.length),
      hasRealData
    };
  }, [pageType, carrierData]);

  const chartData = useMemo(() => ({
    labels,
    datasets: [{
      data,
      backgroundColor: colors,
      borderColor: "#ffffff",
      borderWidth: 1,
    }],
  }), [labels, data, colors]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  }), []);

  if (!hasRealData) {
    return (
      <div className="flex flex-col w-full h-[300px] max-w-xs p-4 items-center rounded-lg shadow-[0px_0px_1.5px_0px_rgba(0,0,0,0.25)]">
        <div className='flex inline-flex items-start gap-2'>
          <FaChartPie style={{ color: '#4c62b8', fontSize: '18px'}} />
          <h1 className="text-gray-900 font-semibold font-Condensed mb-4">{title}</h1>
        </div>
        <div className="flex items-center justify-center h-full">
          <span className="text-[#888888]">No data available</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-[300px] max-w-xs p-4 items-center rounded-lg shadow-[0px_0px_1.5px_0px_rgba(0,0,0,0.25)]">
      <div className='flex inline-flex items-start gap-2'>
        <FaChartPie style={{ color: '#4c62b8', fontSize: '18px'}} />
        <h1 className="text-gray-900 font-semibold font-Condensed mb-4">{title}</h1>
      </div>
      
      <div className="flex w-[80%] h-80">
        <Doughnut data={chartData} options={options} />
      </div>
      
      <div className="flex gap-10 mt-4 inline-flex">
        {labels.map((label, index) => (
          <div key={index} className="flex items-center">
            <div 
              className="w-2 h-2 rounded-full mr-2" 
              style={{ backgroundColor: colors[index] }}
            ></div>
            <span className="text-[#888888] text-[12px] font-medium font-['Roboto']">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoughnutChart;