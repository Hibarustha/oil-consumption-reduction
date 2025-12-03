"use client";

import React, { useState, useRef, useEffect } from 'react';
// Mock implementation for oil content analysis
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, FileText, Plus, X, Utensils, BarChart2 } from 'lucide-react';
import OilTrackingSection from './OilTrackingSection';

// Mock food categories and their oil content estimates
const FOOD_CATEGORIES = [
  { keywords: ['fry', 'fried', 'crispy', 'deep fried', 'tempura'], oilMl: { min: 150, max: 250 } },
  { keywords: ['soup', 'curry', 'stew', 'sauce'], oilMl: { min: 80, max: 150 } },
  { keywords: ['pizza', 'pasta', 'noodle', 'rice'], oilMl: { min: 50, max: 120 } },
  { keywords: ['salad', 'grilled', 'steamed', 'boiled'], oilMl: { min: 10, max: 50 } },
];

// Mock analysis function
const analyzeDishImageMock = async (file: File) => {
  // Simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock food detection based on filename (in a real app, this would be image analysis)
  const fileName = file.name.toLowerCase();
  let detectedItems: DetectedItem[] = [];
  let oilEstimate = { min: 30, max: 100 }; // Default
  
  // Try to match food categories
  for (const category of FOOD_CATEGORIES) {
    if (category.keywords.some(keyword => fileName.includes(keyword))) {
      oilEstimate = category.oilMl;
      // Map keywords to DetectedItem objects
      detectedItems = category.keywords.slice(0, 3).map(keyword => ({
        name: keyword,
        probability: Math.floor(60 + Math.random() * 35) // 60-95%
      }));
      break;
    }
  }
  
  // Generate random oil content within the estimated range
  const oilMl = Math.floor(
    Math.random() * (oilEstimate.max - oilEstimate.min) + oilEstimate.min
  );
  
  // Generate confidence based on how well the filename matches
  const confidence = Math.min(95, 70 + Math.floor(Math.random() * 25));
  
  return {
    oilMl,
    confidence,
    detectedItems
  };
};

interface DetectedItem {
  name: string;
  probability: number;
}

interface AnalysisResult {
  oilMl: number;
  confidence: number;
  timestamp: string;
  detectedItems?: DetectedItem[];
  error?: string;
}

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  oilContent: number;
  image: File | null;
  imagePreview: string | null;
};

export default function MenuUpload() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([
    {
      id: '1',
      name: '',
      description: '',
      price: 0,
      oilContent: 0,
      image: null,
      imagePreview: null
    }
  ]);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleAddItem = () => {
    setMenuItems([...menuItems, {
      id: Date.now().toString(),
      name: '',
      description: '',
      price: 0,
      oilContent: 0,
      image: null,
      imagePreview: null
    }]);
  };

  const handleRemoveItem = (id: string) => {
    if (menuItems.length > 1) {
      setMenuItems(menuItems.filter(item => item.id !== id));
    }
  };

  const handleInputChange = (id: string, field: keyof MenuItem, value: string | number) => {
    setMenuItems(menuItems.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  const handleImageChange = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMenuItems(menuItems.map(item => 
          item.id === id 
            ? { 
                ...item, 
                image: file, 
                imagePreview: reader.result as string 
              } 
            : item
        ));
        
        // Auto-analyze the image when uploaded
        analyzeDishImage(id, file);
      };
      reader.readAsDataURL(file);
    }
  };

  const [isAnalyzing, setIsAnalyzing] = useState<{[key: string]: boolean}>({});
  const [analysisResults, setAnalysisResults] = useState<{[key: string]: AnalysisResult | null}>({});

  const analyzeDishImage = async (itemId: string, file: File) => {
    setIsAnalyzing(prev => ({...prev, [itemId]: true}));
    
    try {
      // Use the mock implementation
      const result = await analyzeDishImageMock(file);
      
const analysisResult: AnalysisResult = {
  oilMl: result.oilMl,
  confidence: result.confidence,
  timestamp: new Date().toISOString(),
  detectedItems: result.detectedItems
};
      
      setAnalysisResults(prev => ({
        ...prev,
        [itemId]: analysisResult
      }));
      
      // Auto-fill the oil content field with the analyzed value
      setMenuItems(prevItems => 
        prevItems.map(item => 
          item.id === itemId 
            ? { ...item, oilContent: analysisResult.oilMl } 
            : item
        )
      );
      
    } catch (error) {
      console.error('Error analyzing dish:', error);
      // Fallback to basic mock data if analysis fails
      const mockResult = {
        oilMl: Math.floor(Math.random() * 200) + 50,
        confidence: 70,
        timestamp: new Date().toISOString(),
        error: 'Analysis failed, using estimate'
      };
      
      setAnalysisResults(prev => ({
        ...prev,
        [itemId]: mockResult
      }));
      
      setMenuItems(prevItems => 
        prevItems.map(item => 
          item.id === itemId 
            ? { ...item, oilContent: mockResult.oilMl } 
            : item
        )
      );
    } finally {
      setIsAnalyzing(prev => ({...prev, [itemId]: false}));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would typically send the data to your backend
    console.log('Menu items to save:', menuItems);
    alert('Menu data saved successfully!');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Utensils className="w-5 h-5" />
          Menu Management
        </CardTitle>
        <CardDescription>
          Manage your restaurant menu and track oil content in your dishes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="menu" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="menu" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Menu Items
            </TabsTrigger>
            <TabsTrigger value="track" className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4" />
              Track Oil
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="menu" className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {menuItems.map((item, index) => (
              <div key={item.id} className="border rounded-lg p-4 relative">
                {menuItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                    aria-label="Remove item"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <label htmlFor={`name-${item.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Dish Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id={`name-${item.id}`}
                        value={item.name}
                        onChange={(e) => handleInputChange(item.id, 'name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    
                    <div>
                      <label htmlFor={`description-${item.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        id={`description-${item.id}`}
                        value={item.description}
                        onChange={(e) => handleInputChange(item.id, 'description', e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor={`price-${item.id}`} className="block text-sm font-medium text-gray-700 mb-1">
                          Price (₹) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          id={`price-${item.id}`}
                          value={item.price || ''}
                          onChange={(e) => handleInputChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                          min="0"
                          step="0.01"
                          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                      </div>
                      
                      <div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <label htmlFor={`oil-${item.id}`} className="block text-sm font-medium text-gray-700">
                              Oil Content (ml) <span className="text-red-500">*</span>
                            </label>
                            {analysisResults[item.id] && (
                              <div className="text-xs">
                                <div className="text-green-600">
                                  Analyzed with {analysisResults[item.id]?.confidence}% confidence
                                </div>
                                {analysisResults[item.id]?.detectedItems && (
                                  <div className="text-gray-500 text-xs mt-1">
                                    Detected: {analysisResults[item.id]?.detectedItems?.map((item: any) => `${item.name} (${item.probability}%)`).join(', ')}
                                  </div>
                                )}
                                {analysisResults[item.id]?.error && (
                                  <div className="text-yellow-600 text-xs mt-1">
                                    {analysisResults[item.id]?.error}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              id={`oil-${item.id}`}
                              value={item.oilContent || ''}
                              onChange={(e) => handleInputChange(item.id, 'oilContent', parseFloat(e.target.value) || 0)}
                              min="0"
                              step="0.1"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              required
                            />
                            {item.image && (
                              <button
                                type="button"
                                onClick={() => analyzeDishImage(item.id, item.image!)}
                                disabled={isAnalyzing[item.id]}
                                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                              >
                                {isAnalyzing[item.id] ? (
                                  <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing...
                                  </>
                                ) : (
                                  'Re-analyze'
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Dish Image
                    </label>
                    <div 
                      onClick={() => fileInputRefs.current[index]?.click()}
                      className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:bg-gray-50 transition-colors h-full min-h-[150px]"
                    >
                      {item.imagePreview ? (
                        <div className="relative w-full h-full">
                          <img 
                            src={item.imagePreview} 
                            alt={item.name || 'Dish preview'} 
                            className="mx-auto max-h-48 rounded-md object-cover w-full h-full"
                          />
                        </div>
                      ) : (
                        <div className="space-y-1 text-center">
                          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100">
                            <Upload className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="text-sm text-gray-600">
                            <span className="relative rounded-md bg-white font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                              Upload an image
                            </span>
                            <p className="text-xs text-gray-500">or drag and drop</p>
                          </div>
                        </div>
                      )}
                      <input
                        ref={el => fileInputRefs.current[index] = el}
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={(e) => handleImageChange(item.id, e)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
                <div className="flex justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddItem}
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add Another Item
                  </Button>
                  
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Save Menu
                  </Button>
                </div>
              </div>
            </form>
          </TabsContent>
          
          <TabsContent value="track" className="space-y-6">
            <OilTrackingSection />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
