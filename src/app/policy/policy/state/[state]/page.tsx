'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

function humanize(slug: string | string[]) {
  const s = Array.isArray(slug) ? slug.join('-') : slug || '';
  return s
    .split('-')
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

type Restaurant = {
  id: string;
  name: string;
  address: string;
  certified: boolean;
  evaluationStart?: string; // ISO date when evaluation started
  monthlyConsumption: number[]; // 12 months
  rating?: number;
};

const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'r1',
    name: "Sundar's Diner",
    address: '12 MG Road, Chennai, Tamil Nadu',
    certified: true,
    monthlyConsumption: [120, 110, 95, 100, 130, 140, 125, 115, 105, 98, 110, 120],
    rating: 4,
  },
  {
    id: 'r2',
    name: 'Spice Route',
    address: '45 Residency Rd, Bengaluru, Karnataka',
    certified: false,
    evaluationStart: new Date(Date.now() - 1000 * 60 * 60 * 24 * 18).toISOString(),
    monthlyConsumption: [80, 75, 70, 68, 72, 90, 95, 88, 85, 80, 78, 82],
    rating: 3,
  },
  {
    id: 'r3',
    name: 'Coastal Flavors',
    address: '7 Beachside Ave, Kochi, Kerala',
    certified: false,
    evaluationStart: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
    monthlyConsumption: [60, 62, 58, 55, 59, 65, 70, 68, 66, 64, 63, 67],
    rating: 0,
  },
];

function daysSince(iso?: string) {
  if (!iso) return 0;
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export default function StatePage() {
  const params = useParams(); // safe on client
  const state = params?.state ?? '';
  const name = humanize(state);

  const [restaurants] = useState<Restaurant[]>(MOCK_RESTAURANTS);
  const [selectedId, setSelectedId] = useState<string>(restaurants[0]?.id ?? '');
  const [ratings, setRatings] = useState<Record<string, number>>(
    Object.fromEntries(restaurants.map((r) => [r.id, r.rating ?? 0]))
  );

  const selected = useMemo(() => restaurants.find((r) => r.id === selectedId) || restaurants[0], [restaurants, selectedId]);

  const maxConsumption = useMemo(() => Math.max(...selected.monthlyConsumption, 1), [selected]);

  function setRating(id: string, value: number) {
    setRatings((s) => ({ ...s, [id]: value }));
  }

  return (
    <div className="min-h-screen pt-16 px-6 pb-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">{name}</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Left: restaurants list */}
          <aside className="md:col-span-1">
            <div className="bg-white border rounded shadow-sm p-4 h-[520px] overflow-y-auto">
              <h2 className="text-lg font-medium mb-3">Restaurants</h2>
              <ul className="space-y-2">
                {restaurants.map((r) => (
                  <li key={r.id}>
                    <button
                      onClick={() => setSelectedId(r.id)}
                      className={`w-full text-left p-3 rounded-md hover:bg-gray-50 focus:outline-none ${r.id === selected?.id ? 'bg-amber-50 border border-amber-200' : ''}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{r.name}</div>
                          <div className="text-xs text-gray-500 mt-1">{r.address}</div>
                        </div>
                        <div className="ml-2">
                          {r.certified ? (
                            <span className="text-xs inline-flex items-center px-2 py-1 bg-green-100 text-green-800 rounded">Certified</span>
                          ) : (
                            <span className="text-xs inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-800 rounded">Evaluating</span>
                          )}
                        </div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Right: details card */}
          <section className="md:col-span-3">
            <div className="bg-white border rounded shadow-sm p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-2xl font-semibold">{selected.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{selected.address}</p>
                </div>
                <div className="text-right">
                  {selected.certified ? (
                    <div className="inline-flex items-center px-3 py-1 bg-green-50 text-green-700 rounded">Blockchain Certified</div>
                  ) : (
                    <div className="text-sm text-yellow-700">Under evaluation · {daysSince(selected.evaluationStart)} days</div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-lg font-medium mb-3">Monthly Oil Consumption</h4>
                <div className="w-full flex items-end space-x-2 h-40">
                  {selected.monthlyConsumption.map((val, i) => {
                    const height = Math.round((val / maxConsumption) * 100);
                    const month = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i] ?? `M${i+1}`;
                    return (
                      <div key={i} className="flex flex-col items-center w-1/12">
                        <div className="w-full bg-gray-200 rounded-t" style={{ height: `${height}%` }} />
                        <div className="text-xs text-gray-600 mt-2">{month}</div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-medium">Certificate & Status</h4>
                  <p className="text-sm text-gray-600 mt-1">{selected.certified ? 'This restaurant holds a blockchain certificate.' : `Evaluation started ${selected.evaluationStart ? daysSince(selected.evaluationStart) + ' days ago' : '—'}`}</p>
                </div>

                <div className="text-right">
                  <div className="mb-2 text-sm text-gray-600">Rate this restaurant</div>
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map((i) => (
                      <button
                        key={i}
                        onClick={() => setRating(selected.id, i)}
                        className={`px-2 py-1 rounded ${ratings[selected.id] >= i ? 'bg-amber-400 text-white' : 'bg-gray-100 text-gray-600'}`}
                        aria-label={`Rate ${i} stars`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          </section>
        </div>

        <div className="mt-6 flex gap-3">
          <Link href="/policy/dashboard" className="px-4 py-2 bg-gray-200 rounded">
            Back to Dashboard
          </Link>
          <Link href="/policy" className="px-4 py-2 bg-blue-600 text-white rounded">
            Policy Home
          </Link>
        </div>
      </div>
    </div>
  );
}
