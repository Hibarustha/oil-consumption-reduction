"use client";
import React, { useRef, useState, useEffect } from "react";
import { useRouter, useSearchParams } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DishOilAnalysis from "./DishOilAnalysis";
import MenuUpload from "./MenuUpload";
import { Button } from "@/components/ui/button";

type Props = { name: string };

const usageData = [
  { month: "Jan", litres: 220 },
  { month: "Feb", litres: 210 },
  { month: "Mar", litres: 205 },
  { month: "Apr", litres: 198 },
  { month: "May", litres: 190 },
  { month: "Jun", litres: 185 },
];

const dishes = [
  { name: "Chicken Fry Basket", estOilMl: 320 },
  { name: "Masala Poori Platter", estOilMl: 250 },
  { name: "Crispy Paneer", estOilMl: 210 },
  { name: "Veg Cutlet", estOilMl: 180 },
  { name: "Fish Fry", estOilMl: 300 },
];

export default function PartnerDashboard({ name }: Props) {
  const certRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('analytics');
  const monthlyAvg = Math.round(usageData.reduce((a, b) => a + b.litres, 0) / usageData.length);
  const target = Math.round(monthlyAvg * 0.9);
  const recPercent = 10;

  const downloadCertificate = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(certRef.current, { pixelRatio: 2, cacheBust: true, backgroundColor: "#ffffff" });
      const link = document.createElement("a");
      link.download = `OilSmart-Certificate-${(name || "partner").replace(/\s+/g, "_")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      // noop in demo
    } finally {
      setDownloading(false);
    }
  };

  // Update tab based on URL parameter
  useEffect(() => {
    const tab = searchParams?.get('tab');
    if (tab === 'menu' || tab === 'track' || tab === 'analytics') {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`?tab=${value}`, { scroll: false });
  };

  const handleUploadMenuClick = () => {
    setActiveTab('menu');
    router.push('?tab=menu', { scroll: false });
  };

  return (
    <div className="space-y-6">
      <Tabs 
        value={activeTab} 
        onValueChange={handleTabChange} 
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 max-w-md mb-6">
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="track">Track Dish</TabsTrigger>
          <TabsTrigger value="menu">Menu</TabsTrigger>
        </TabsList>
        
        <TabsContent value="analytics" className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">Welcome, {name}</h1>
            <p className="text-gray-600">Here are your current oil consumption metrics and AI suggestions.</p>
          </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-white border rounded-lg p-4">
          <div className="text-sm text-gray-500">Average monthly usage</div>
          <div className="text-2xl font-semibold">{monthlyAvg} L</div>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <div className="text-sm text-gray-500">AI Recommendation</div>
          <div className="text-sm">Reduce oil use by <span className="font-medium">{recPercent}%</span> to meet ICMR target.</div>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <div className="text-sm text-gray-500">ICMR Target</div>
          <div className="text-2xl font-semibold">{target} L</div>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-medium">Oil usage trend</h2>
          <button 
            onClick={handleUploadMenuClick}
            className="text-sm px-3 py-1.5 rounded bg-amber-500 text-white hover:bg-amber-600"
          >
            Upload Menu Data
          </button>
        </div>
        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={usageData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="litres" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border rounded-lg">
        <div className="p-4 border-b">
          <h2 className="font-medium">Last 5 dishes (estimated oil)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="px-4 py-2">Dish</th>
                <th className="px-4 py-2">Estimated Oil</th>
              </tr>
            </thead>
            <tbody>
              {dishes.map((d) => (
                <tr key={d.name} className="border-t">
                  <td className="px-4 py-2">{d.name}</td>
                  <td className="px-4 py-2">{d.estOilMl} ml</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium">Certificate of Sustainability Partnership</h2>
          <button onClick={downloadCertificate} disabled={downloading} className="text-sm px-3 py-1.5 rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60">
            {downloading ? "Preparing..." : "Download Certificate"}
          </button>
        </div>
        <div className="flex justify-center">
          <div ref={certRef} className="w-full max-w-xl bg-white border-2 border-amber-500 rounded-md p-6 text-center shadow-sm">
            <div className="text-amber-600 font-bold text-xl mb-2">OilSmart</div>
            <div className="text-zinc-900 text-2xl font-semibold mb-1">Sustainability Partner Certificate</div>
            <div className="text-zinc-600 text-sm mb-6">Issued by the OilSmart Initiative</div>
            <div className="text-zinc-800">This certifies that</div>
            <div className="text-2xl font-bold my-2">{name}</div>
            <div className="text-zinc-700 mb-6">has partnered with OilSmart to monitor and reduce edible oil consumption.</div>
            <div className="flex justify-between mt-8 text-left text-sm text-zinc-700">
              <div>
                <div className="font-medium">Date</div>
                <div>{new Date().toLocaleDateString()}</div>
              </div>
              <div className="text-right">
                <div className="font-medium">Authorized Signature</div>
                <div className="mt-6 border-t border-zinc-300 pt-1">OilSmart Program Lead</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {dishes.length > 0 ? (
        <div className="flex justify-between mt-8 text-left text-sm text-zinc-700">
          <div>
            <div className="font-medium">Date</div>
            <div>{new Date().toLocaleDateString()}</div>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500">No data available yet. Start by analyzing your first dish.</p>
        </div>
      )}
        </TabsContent>
        
        <TabsContent value="track" className="space-y-6">
        <DishOilAnalysis />
      </TabsContent>
      
      <TabsContent value="menu" className="space-y-6">
        <MenuUpload />
      </TabsContent>
      </Tabs>
    </div>
  );
}
