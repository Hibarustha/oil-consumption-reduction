'use client';

import React, { useMemo, useState } from 'react';
import StateDropdown from './StateDropdown';

type Props = {
  // if in future you want the page to pass the selected value up, add a callback prop
};

export default function PolicyDashboard(_: Props) {
  // local UI state for dropdown (Option B: manage inside dashboard)
  const [selectedState, setSelectedState] = useState<string>('');

  // Example: Use selectedState to filter or compute derived data for cards.
  // For demo we show how the National / Regional cards would change text when a state is chosen.
  const regionalCards = useMemo(() => {
    // This is placeholder demo logic — replace with real filtering/fetching
    if (!selectedState) {
      return [
        { region: 'North', value: '250.0k L', change: '3.2%' },
        { region: 'South', value: '320.0k L', change: '1.8%' },
        { region: 'East', value: '280.0k L', change: '2.5%' },
        { region: 'West', value: '400.0k L', change: '4.1%' },
      ];
    }
    // Example: if a state selected, show same list but annotate selected state
    return [
      { region: 'North', value: '250.0k L', change: '3.2%' },
      { region: 'South', value: '320.0k L', change: '1.8%' },
      { region: 'East', value: '280.0k L', change: '2.5%' },
      { region: selectedState, value: '—', change: '—' }, // show selected state as one card
    ];
  }, [selectedState]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header row: title + dropdown placed top-left */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">Policy Dashboard</h1>
            <p className="text-sm text-gray-500">Overview and regional insights</p>
          </div>

          {/* Dropdown group: placed on the right on larger screens */}
          <div className="flex items-center gap-4">
            {/* Quick label showing current selection */}
            <div className="text-sm text-gray-600 mr-2 hidden sm:block">
              {selectedState ? `Filtering: ${selectedState}` : 'No state selected'}
            </div>

            <StateDropdown
              value={selectedState}
              onChange={setSelectedState}
              includeUT={false}     // set to true if you want UTs too
              searchable={true}     // or true for datalist input
              label="Filter by State"
              id="dashboard-state"
              className=""
            />
          </div>
        </div>

        {/* Top metrics cards (example layout matching your screenshot) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="text-sm text-gray-500">National Consumption</div>
            <div className="text-2xl font-bold text-gray-900 mt-2">1,250k L</div>
            <div className="text-sm text-green-600 mt-1">↘ 2.8% decrease from last month</div>
            {selectedState && <div className="text-xs text-gray-500 mt-2">Showing national + filter: {selectedState}</div>}
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="text-sm text-gray-500">Health Impact</div>
            <div className="text-2xl font-bold text-gray-900 mt-2">2,450</div>
            <div className="text-sm text-gray-500 mt-1">Estimated cases prevented</div>
            {selectedState && <div className="text-xs text-gray-500 mt-2">Filtered: {selectedState}</div>}
          </div>

          <div className="bg-white rounded-lg p-6 shadow-sm border">
            <div className="text-sm text-gray-500">Economic Impact</div>
            <div className="text-2xl font-bold text-gray-900 mt-2">$18.8M</div>
            <div className="text-sm text-gray-500 mt-1">Healthcare cost savings (annual)</div>
            {selectedState && <div className="text-xs text-gray-500 mt-2">Filter applied: {selectedState}</div>}
          </div>
        </div>

        {/* Regional consumption row */}
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <h2 className="text-lg font-medium text-gray-800 mb-4">Regional Consumption</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {regionalCards.map((card) => (
              <div key={card.region} className="rounded-md border p-4">
                <div className="text-sm text-gray-500">{card.region}</div>
                <div className="text-xl font-semibold text-gray-900 mt-2">{card.value}</div>
                <div className="text-sm text-green-600 mt-1">↘ {card.change} </div>
                {selectedState && card.region === selectedState && (
                  <div className="text-xs text-blue-600 mt-2">You selected this state</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Footer / additional content placeholder */}
        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <p className="text-sm text-gray-600">
            Use the dropdown to filter metrics or request region-specific data (replace demo logic with API fetch).
          </p>
          {/* Example: if you want to fetch real data on select, do an effect here that calls your API with selectedState */}
        </div>
      </div>
    </div>
  );
}
