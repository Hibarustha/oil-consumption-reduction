"use client";

import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { api } from "@/lib/api";
import { useOfflineStore } from "@/features/offline/store";
import { v4 as uuid } from "uuid";
import { Award } from "lucide-react";
import Link from "next/link";

// Define the health metrics type
const HealthMetricsSchema = z.object({
  calories: z.number().min(0).optional(),
  fatGrams: z.number().min(0).optional(),
  sugarGrams: z.number().min(0).optional(),
  proteinGrams: z.number().min(0).optional(),
  // New health metrics
  age: z.number().min(1).max(120).optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']).optional(),
  bmi: z.number().min(10).max(60).optional(),
  cholesterol: z.number().min(0).optional(),
  bloodPressure: z.string().optional(),
}).optional();

type HealthMetrics = z.infer<typeof HealthMetricsSchema>;

type HealthRiskLevel = "low" | "medium" | "high";

interface HealthRisk {
  level: HealthRiskLevel;
  message: string;
  riskScore?: number;
  obesityRisk?: number;
  cholesterolRisk?: number;
  recommendations?: string[];
}

// Base form data type
type BaseFormData = {
  oilMl?: number;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  foodItems: string;
  healthMetrics?: HealthMetrics;
  healthNotes?: string;
  isIot: boolean;
  iotDeviceId?: string;
};

// Enhanced Zod schema with health metrics
const AuditSchema = z.object({
  oilMl: z.preprocess(
    (val) => {
      if (val === "" || val === null || typeof val === "undefined") return undefined;
      if (typeof val === "string") return Number(val);
      return val;
    },
    z.number()
      .min(0, "Must be a positive number")
      .max(500, "Value seems too high")
      .optional()
  ),
  mealType: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  foodItems: z.string().min(1, "Please list the main food items"),
  healthMetrics: HealthMetricsSchema,
  healthNotes: z.string().optional(),
  isIot: z.boolean().default(false),
  iotDeviceId: z.string().optional(),
});

type AuditFormData = {
  oilMl?: number;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  foodItems: string;
  healthMetrics?: HealthMetrics;
  healthNotes?: string;
  isIot: boolean;
  iotDeviceId?: string;
};

function AuditForm({ householdId }: { householdId: string }) {
  // State for UI
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showHealthMetrics, setShowHealthMetrics] = useState(true);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'manual' | 'camera' | 'upload'>('manual');
  const [healthRisk, setHealthRisk] = useState<HealthRisk | null>(null);
  const [healthScore, setHealthScore] = useState<number | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [history, setHistory] = useState<Array<{ timestamp: string; oilMl: number; healthScore: number }>>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [foodAnalysis, setFoodAnalysis] = useState<{
    foodType?: string;
    oilLevel?: 'low' | 'medium' | 'high';
    confidence?: number;
    nutrition?: {
      calories: number;
      fat: number;
      protein: number;
      carbs: number;
    };
  } | null>(null);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Form setup
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
    getValues,
  } = useForm<AuditFormData & { healthMetrics: HealthMetrics }>({
    resolver: zodResolver(AuditSchema as any), // Type assertion to handle complex types
    defaultValues: {
      mealType: "lunch",
      foodItems: "",
      isIot: false,
      healthMetrics: {}
    }
  });

  const watchOilMl = watch("oilMl");
  const addJob = useOfflineStore((state: any) => state.addJob);

  // Camera functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCapturing(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setResultMsg("Could not access camera. Please check permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
      setCapturing(false);
    }
  };

  const takeSnapshot = async () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        return new Promise<void>((resolve) => {
          canvas.toBlob(async (blob) => {
            if (blob) {
              const file = new File([blob], `snapshot-${Date.now()}.jpg`, {
                type: "image/jpeg",
              });
              setFile(file);
              const previewUrl = URL.createObjectURL(file);
              setPreview(previewUrl);
              stopCamera();
              
              // Auto-analyze the captured image
              await analyzeFoodImage(file);
              resolve();
            }
          }, "image/jpeg", 0.9);
        });
      }
    }
    return Promise.resolve();
  };

  // Analyze food image using the ML service
  const analyzeFoodImage = async (imageFile: File) => {
    setIsAnalyzing(true);
    setResultMsg('Analyzing food image...');
    
    try {
      const formData = new FormData();
      formData.append('file', imageFile);
      
      // Log the file being sent
      console.log('Sending file for analysis:', {
        name: imageFile.name,
        type: imageFile.type,
        size: imageFile.size,
      });
      
      // Use the Next.js API route
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header - let the browser set it with the correct boundary
      });
      
      console.log('Analysis response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Analysis failed:', errorData);
        throw new Error(errorData.error || 'Failed to analyze image');
      }
      
      const result = await response.json();
      console.log('Analysis result:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'Invalid response from server');
      }
      
      // Update food analysis state
      const analysisData = {
        foodType: result.food_type || 'Unknown Food',
        oilLevel: result.oil_level || 'medium',
        confidence: result.confidence || 0,
        nutrition: result.nutrition || {
          calories: 0,
          fat: 0,
          protein: 0,
          carbs: 0
        }
      };
      
      setFoodAnalysis(analysisData);
      
      // Auto-fill the oil amount based on food type and oil level
      const oilAmounts = {
        low: 5,
        medium: 15,
        high: 30
      };
      
      const oilMl = oilAmounts[analysisData.oilLevel as keyof typeof oilAmounts] || 15;
      setValue('oilMl', oilMl);
      
      // Auto-fill food items if empty
      const currentFoodItems = getValues('foodItems');
      if (!currentFoodItems) {
        setValue('foodItems', analysisData.foodType);
      }
      
      // Update health metrics if nutrition data is available
      if (analysisData.nutrition) {
        const { calories, fat, protein, carbs } = analysisData.nutrition;
        const currentMetrics = getValues('healthMetrics') || {};
        
        // Update all health metrics
        const updatedMetrics = {
          ...currentMetrics,
          calories: Math.round(calories),
          fatGrams: parseFloat(fat.toFixed(1)),
          proteinGrams: parseFloat(protein.toFixed(1)),
          sugarGrams: parseFloat(carbs.toFixed(1))
        };
        
        // Update form values
        setValue('healthMetrics', updatedMetrics);
        
        // Toggle health metrics section - but don't allow hiding if we have data
        const toggleHealthMetrics = () => {
          const currentMetrics = getValues('healthMetrics');
          // If we have health data, don't allow hiding the section
          if (currentMetrics && Object.keys(currentMetrics).length > 0) {
            setShowHealthMetrics(true);
          } else {
            setShowHealthMetrics(!showHealthMetrics);
          }
        };
        
        // Trigger health risk calculation
        const risk = await calculateHealthRisk(oilMl, updatedMetrics);
        setHealthRisk(risk);
        
        // Update health score and recommendations
        const score = computeHealthScore(oilMl, updatedMetrics);
        setHealthScore(score);
        setRecommendations(risk.recommendations || 
          generateRecommendations(oilMl, updatedMetrics, risk.level));
      }
      
      setResultMsg(`✅ Analyzed: ${analysisData.foodType} (${analysisData.oilLevel} oil)`);
      
      return analysisData;
      
    } catch (error) {
      console.error('Error analyzing food image:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setResultMsg(`❌ ${errorMessage}. Please try again or enter details manually.`);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  // File handling
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFile(file);
      setPreview(URL.createObjectURL(file));
      
      // Auto-analyze the image when a new one is selected
      await analyzeFoodImage(file);
    }
  };

  const removeImage = () => {
    setFile(null);
    setPreview(null);
    if (preview) {
      URL.revokeObjectURL(preview);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Helper functions
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const runImageAnalysis = async (file: File): Promise<number | null> => {
    try {
      const formData = new FormData();
      formData.append("image", file);
      
      const response = await api.post("/api/oil-analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      
      return response.data.oilMl || null;
    } catch (error) {
      console.error("Image analysis failed:", error);
      return null;
    }
  };

  const calculateHealthRisk = async (oilMl: number, healthMetrics: any): Promise<HealthRisk> => {
    // Basic oil-based risk (fallback)
    let risk: HealthRisk = {
      level: "low",
      message: "✅ Healthy oil consumption. Keep it up!",
      riskScore: 0.2,
      obesityRisk: 0.25,
      cholesterolRisk: 0.2,
      recommendations: ["Your oil consumption is at a healthy level."]
    };

    if (oilMl > 30) {
      risk = {
        level: "high",
        message: "⚠️ High oil consumption. Consider reducing for better health.",
        riskScore: 0.7,
        obesityRisk: 0.75,
        cholesterolRisk: 0.7,
        recommendations: ["Reduce oil consumption to below 30g per day for better heart health."]
      };
    } else if (oilMl > 15) {
      risk = {
        level: "medium",
        message: "ℹ️ Moderate oil consumption. You're doing okay, but could reduce further.",
        riskScore: 0.5,
        obesityRisk: 0.55,
        cholesterolRisk: 0.5,
        recommendations: ["Consider reducing oil consumption further for optimal health."]
      };
    }

    // If we have enough health metrics, call the prediction API
    if (healthMetrics?.age && healthMetrics?.gender && healthMetrics?.bmi && healthMetrics?.activityLevel) {
      try {
        const response = await fetch('/api/predict-health', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...healthMetrics,
            oilIntake: oilMl,
            foodPatterns: healthMetrics.foodItems ? healthMetrics.foodItems.toLowerCase().split(/[,\n]/).map((s: string) => s.trim()).filter(Boolean) : []
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            risk = {
              ...risk,
              riskScore: data.riskScore,
              obesityRisk: data.obesityRisk,
              cholesterolRisk: data.cholesterolRisk,
              recommendations: [...(risk.recommendations || []), ...(data.recommendations || [])]
            };
            
            // Update risk level based on the score
            if (data.riskScore > 0.7) {
              risk = {
                ...risk,
                level: 'high',
                message: '⚠️ High health risk detected. Please review recommendations.'
              };
            } else if (data.riskScore > 0.4) {
              risk = {
                ...risk,
                level: 'medium',
                message: 'ℹ️ Moderate health risk. Consider lifestyle adjustments.'
              };
            } else {
              risk = {
                ...risk,
                level: 'low',
                message: '✅ Your health metrics look good! Keep it up!'
              };
            }
          }
        }
      } catch (error) {
        console.error('Error predicting health risk:', error);
        // Fall back to the basic risk calculation
      }
    }

    return risk;
  };

  const calculateCalories = (oilMl: number) => {
    return Math.round(oilMl * 8.8); // 1ml oil ≈ 8.8 calories
  };

  // Very simple nutrition estimates for common dishes per serving
  const dishNutritionMap: Record<string, { calories: number; fatGrams: number; proteinGrams: number; sugarGrams: number }> = {
    "rice": { calories: 200, fatGrams: 0.4, proteinGrams: 4.2, sugarGrams: 45 },
    "dal": { calories: 180, fatGrams: 5, proteinGrams: 11, sugarGrams: 20 },
    "roti": { calories: 120, fatGrams: 3, proteinGrams: 3.5, sugarGrams: 18 },
    "chapati": { calories: 120, fatGrams: 3, proteinGrams: 3.5, sugarGrams: 18 },
    "vegetables": { calories: 80, fatGrams: 2, proteinGrams: 3, sugarGrams: 12 },
    "veg curry": { calories: 160, fatGrams: 8, proteinGrams: 4, sugarGrams: 12 },
    "chicken curry": { calories: 260, fatGrams: 14, proteinGrams: 22, sugarGrams: 6 },
    "fish curry": { calories: 240, fatGrams: 12, proteinGrams: 24, sugarGrams: 5 },
    "paneer": { calories: 265, fatGrams: 21, proteinGrams: 18, sugarGrams: 6 },
    "biryani": { calories: 320, fatGrams: 12, proteinGrams: 12, sugarGrams: 40 },
    "dosa": { calories: 160, fatGrams: 6, proteinGrams: 4, sugarGrams: 22 },
    "idli": { calories: 60, fatGrams: 0.4, proteinGrams: 2, sugarGrams: 12 },
    "egg curry": { calories: 220, fatGrams: 14, proteinGrams: 14, sugarGrams: 5 },
    "salad": { calories: 60, fatGrams: 2, proteinGrams: 2, sugarGrams: 8 },
    "sambar": { calories: 150, fatGrams: 5, proteinGrams: 6, sugarGrams: 18 },
  };

  const estimateNutritionFromDish = (foodItems: string | undefined) => {
    const empty = { calories: 0, fatGrams: 0, proteinGrams: 0, sugarGrams: 0 };
    if (!foodItems) return empty;
    const parts = foodItems
      .toLowerCase()
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);
    return parts.reduce((acc, item) => {
      // try exact match, then try contains
      const exact = dishNutritionMap[item];
      let val = exact;
      if (!val) {
        const entryKey = Object.keys(dishNutritionMap).find((k) => item.includes(k));
        if (entryKey) val = dishNutritionMap[entryKey];
      }
      if (val) {
        acc.calories += val.calories;
        acc.fatGrams += val.fatGrams;
        acc.proteinGrams += val.proteinGrams;
        acc.sugarGrams += val.sugarGrams;
      }
      return acc;
    }, { ...empty });
  };

  const computeHealthScore = (oil?: number, m?: HealthMetrics | undefined) => {
    const oilMl = typeof oil === 'number' ? oil : 0;
    const calories = m?.calories ?? (oilMl ? Math.round(oilMl * 8.8) : 0);
    const fat = m?.fatGrams ?? (oilMl ? parseFloat((oilMl * 0.92).toFixed(1)) : 0);
    let score = 100;
    if (oilMl > 40) score -= 45;
    else if (oilMl > 30) score -= 35;
    else if (oilMl > 20) score -= 20;
    else if (oilMl > 10) score -= 8;
    if (calories > 800) score -= 15;
    else if (calories > 600) score -= 10;
    else if (calories > 400) score -= 5;
    if (fat > 30) score -= 15;
    else if (fat > 20) score -= 10;
    else if (fat > 10) score -= 5;
    if (score < 0) score = 0;
    if (score > 100) score = 100;
    return Math.round(score);
  };

  const generateRecommendations = (oil?: number, m?: HealthMetrics | undefined, riskLevel?: "low" | "medium" | "high") => {
    const recs: string[] = [];
    const oilMl = typeof oil === 'number' ? oil : 0;
    const calories = m?.calories;
    const fat = m?.fatGrams;
    
    if (riskLevel === 'high') {
      recs.push("High oil usage — reduce by about 30% next meal");
    } else if (riskLevel === 'medium') {
      recs.push("Moderate oil usage — aim to cut 10–20%");
    } else if (riskLevel === 'low') {
      recs.push("Balanced oil intake — good job");
    }
    
    if (oilMl > 25) recs.push("Use non-stick pans or baking to cut oil");
    if (fat && fat > 20) recs.push("Lower fat by using less frying and more steaming");
    if (calories && calories > 600) recs.push("Balance calories with more vegetables and lean protein");
    if (recs.length === 0) recs.push("Keep up the current balance");
    return recs.slice(0, 3);
  };

  const watchHealth = watch("healthMetrics");
  const watchFoodItems = watch("foodItems");
  useEffect(() => {
    const updateHealthAssessment = async () => {
      const oilMl = Number(watchOilMl || 0);
      const fromDish = estimateNutritionFromDish(watchFoodItems);
      const oilCals = oilMl > 0 ? calculateCalories(oilMl) : 0;
      const oilFat = oilMl > 0 ? parseFloat((oilMl * 0.92).toFixed(1)) : 0;
      const combined = {
        ...getValues('healthMetrics'),
        calories: Math.round(fromDish.calories + oilCals),
        fatGrams: parseFloat((fromDish.fatGrams + oilFat).toFixed(1)),
        proteinGrams: parseFloat((fromDish.proteinGrams).toFixed(1)),
        sugarGrams: parseFloat((fromDish.sugarGrams).toFixed(1)),
        foodItems: watchFoodItems,
      };

      // Update form values
      setValue("healthMetrics.calories", combined.calories);
      setValue("healthMetrics.fatGrams", combined.fatGrams);
      setValue("healthMetrics.proteinGrams", combined.proteinGrams);
      setValue("healthMetrics.sugarGrams", combined.sugarGrams);

      if (!isNaN(oilMl) && oilMl > 0) {
        const risk = await calculateHealthRisk(oilMl, combined);
        setHealthRisk(risk);
        const score = computeHealthScore(oilMl, combined);
        setHealthScore(score);
        setRecommendations(risk.recommendations || generateRecommendations(oilMl, combined, risk.level));
      } else {
        // Still compute score from dish alone for guidance
        const score = computeHealthScore(0, combined);
        setHealthScore(score);
        setHealthRisk(null);
        setRecommendations(generateRecommendations(0, combined, undefined));
      }
    };

    updateHealthAssessment();
  }, [watchOilMl, watchFoodItems, setValue, getValues]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("auditHistory");
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  const saveToHistory = (oil: number, score: number) => {
    try {
      const next = [...history, { timestamp: new Date().toISOString(), oilMl: oil, healthScore: score }].slice(-20);
      localStorage.setItem("auditHistory", JSON.stringify(next));
      setHistory(next);
    } catch {}
  };

  // Form submission
  const onSubmit = async (formData: AuditFormData) => {
    // Ensure we have the latest health risk assessment
    if (!healthRisk && formData.oilMl) {
      const risk = await calculateHealthRisk(
        Number(formData.oilMl),
        { ...formData.healthMetrics, foodItems: formData.foodItems }
      );
      setHealthRisk(risk);
    }
    setSubmitting(true);
    setResultMsg(null);
    // Will set hasSubmitted to true only after a successful submission or offline queue

    // Calculate health metrics if not provided
    const healthMetrics = formData.healthMetrics || {};
    if (formData.oilMl) {
      const oilMl = Number(formData.oilMl);
      healthMetrics.calories = healthMetrics.calories || calculateCalories(oilMl);
      healthMetrics.fatGrams = healthMetrics.fatGrams || parseFloat((oilMl * 0.92).toFixed(1));
    }

    const payload = { 
      ...formData, 
      healthMetrics,
      timestamp: new Date().toISOString(),
      healthRisk: healthRisk?.level,
      truck: { _id: 'default-truck-id' } // Temporary fix for backend requirement
    };

    try {
      // If image present but oilMl not provided, auto-analyze and fill
      if (!formData.oilMl && file) {
        const estimate = await runImageAnalysis(file);
        if (estimate) {
          payload.oilMl = estimate;
          setValue("oilMl", estimate);
          setResultMsg(`📷 Image analyzed — estimated oil: ${estimate} ml`);
        } else {
          setResultMsg("⚠️ Could not estimate oil from image. Please enter manually if known.");
        }
      }

      // Prevent empty submission (no oil and no image)
      if (!payload.oilMl && !file) {
        setResultMsg("❌ Please enter oil used or upload an image.");
        setSubmitting(false);
        return;
      }

      // Submit online or queue offline
      const finalOil = payload.oilMl || Number(getValues().oilMl || 0);
      const finalScore = computeHealthScore(finalOil, payload.healthMetrics);
      const postingPayload = { ...payload, healthScore: finalScore } as any;
      if (navigator.onLine) {
        try {
          if (file) {
            const fd = new FormData();
            fd.append("image", file);
            fd.append("payload", JSON.stringify(postingPayload));
            await api.post(`/households/${householdId}/audits`, fd, {
              headers: { "Content-Type": "multipart/form-data" },
            });
          } else {
            await api.post(`/households/${householdId}/audits`, postingPayload);
          }
          setResultMsg("✅ Audit submitted successfully.");
          setHasSubmitted(true);
          reset();
          removeImage();
          if (finalOil) saveToHistory(finalOil, finalScore);
        } catch (err) {
          console.error("Submit failed, queueing offline:", err);
          await queueForOffline();
          setResultMsg("⚠️ Submission failed — queued for sync later.");
          setHasSubmitted(true);
        }
      } else {
        await queueForOffline();
        setResultMsg("📥 Offline — data queued for sync later.");
        setHasSubmitted(true);
        reset();
        removeImage();
        if (finalOil) saveToHistory(finalOil, finalScore);
      }
    } catch (error) {
      console.error("Error in form submission:", error);
      setResultMsg("❌ An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const queueForOffline = async () => {
    if (!file) return;
    
    const job = {
      id: uuid(),
      path: `/households/${householdId}/audits`,
      payload: file
        ? { 
            ...getValues(), 
            imageBase64: await fileToBase64(file), 
            imageName: file.name,
            timestamp: new Date().toISOString(),
            healthRisk: healthRisk?.level,
          }
        : { 
            ...getValues(),
            timestamp: new Date().toISOString(),
            healthRisk: healthRisk?.level,
          },
      createdAt: Date.now(),
    };
    addJob(job);
  };

  return (
    <div className="space-y-6">
      <form 
        onSubmit={handleSubmit((data) => onSubmit(data))}
        className="space-y-6"
      >
        <div className="space-y-4">
        {/* Meal Information */}
        <div className="bg-white p-4 rounded-lg shadow space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Track Your Meal</h2>
          
          {/* Meal Type */}
          <div>
            <label htmlFor="mealType" className="block text-sm font-medium text-gray-700 mb-1">
              Meal Type <span className="text-red-500">*</span>
            </label>
            <select
              id="mealType"
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              {...register('mealType', { required: 'Meal type is required' })}
              defaultValue=""
            >
              <option value="" disabled>Select meal type</option>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
            {errors.mealType && (
              <p className="mt-1 text-sm text-red-600">{errors.mealType.message}</p>
            )}
          </div>

          {/* Tracking Method Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-2" aria-label="Tabs">
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`py-2 px-3 text-sm font-medium rounded-t-lg ${
                  activeTab === 'manual'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Manual Entry
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('camera')}
                className={`py-2 px-3 text-sm font-medium rounded-t-lg ${
                  activeTab === 'camera'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Take Photo
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('upload')}
                className={`py-2 px-3 text-sm font-medium rounded-t-lg ${
                  activeTab === 'upload'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Upload Image
              </button>
            </nav>
          </div>

          {/* Manual Entry Tab */}
          {activeTab === 'manual' && (
            <div className="space-y-4 pt-2">
              {/* Food Items */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Food Items <span className="text-red-500">*</span>
                </label>
                <textarea
                  {...register("foodItems")}
                  rows={3}
                  className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="List the food items in your meal (e.g., Rice, Dal, Vegetables, Roti)"
                />
                {errors.foodItems && (
                  <p className="mt-1 text-sm text-red-600">{errors.foodItems.message}</p>
                )}
              </div>

              {/* Oil Amount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Oil Used (ml) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    {...register("oilMl")}
                    className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pr-10"
                    placeholder="e.g. 30"
                    step="0.1"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">ml</span>
                  </div>
                </div>
                {errors.oilMl && (
                  <p className="mt-1 text-sm text-red-600">{errors.oilMl.message}</p>
                )}
                {healthRisk && (
                  <p className={`mt-1 text-sm ${
                    healthRisk.level === 'high' ? 'text-red-600' : 
                    healthRisk.level === 'medium' ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    {healthRisk.message}
                  </p>
                )}
              </div>

              <div className="space-y-4">
                {healthRisk && (
                  <div className={`p-4 rounded-lg ${
                    healthRisk.level === 'high' ? 'bg-red-50 border-l-4 border-red-500' :
                    healthRisk.level === 'medium' ? 'bg-yellow-50 border-l-4 border-yellow-500' :
                    'bg-green-50 border-l-4 border-green-500'
                  }`}>
                    <h3 className="font-bold text-lg mb-2">
                      {healthRisk.level === 'high' ? '⚠️ High Health Risk' :
                       healthRisk.level === 'medium' ? 'ℹ️ Moderate Health Risk' :
                       '✅ Healthy Lifestyle'}
                    </h3>
                    <p className="mb-3">{healthRisk.message}</p>
                    
                    <div className="mt-4 space-y-3">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">Overall Health Risk</span>
                          <span className="text-sm font-medium">{Math.round((healthRisk.riskScore || 0) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className={`h-2.5 rounded-full ${
                              healthRisk.level === 'high' ? 'bg-red-500' :
                              healthRisk.level === 'medium' ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${(healthRisk.riskScore || 0) * 100}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">Obesity Risk</span>
                          <span className="text-sm font-medium">{Math.round((healthRisk.obesityRisk || 0) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="h-2.5 rounded-full bg-blue-500"
                            style={{ width: `${(healthRisk.obesityRisk || 0) * 100}%` }}
                          ></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium">Cholesterol Risk</span>
                          <span className="text-sm font-medium">{Math.round((healthRisk.cholesterolRisk || 0) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="h-2.5 rounded-full bg-purple-500"
                            style={{ width: `${(healthRisk.cholesterolRisk || 0) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    {(healthRisk.recommendations?.length || 0) > 0 && (
                      <div className="mt-4">
                        <h4 className="font-semibold mb-2">Recommendations:</h4>
                        <ul className="list-disc pl-5 space-y-1">
                          {healthRisk.recommendations?.map((rec, i) => (
                            <li key={i} className="text-sm">{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Health Metrics Toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowHealthMetrics(!showHealthMetrics)}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                >
                  {showHealthMetrics ? 'Hide' : 'Show'} Health Metrics
                  <svg
                    className={`ml-1 h-4 w-4 transform transition-transform ${
                      showHealthMetrics ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </div>

              {/* Health Metrics Section */}
              {showHealthMetrics && (
                <div className="bg-gray-50 p-4 rounded-lg space-y-4">
                  <h4 className="text-sm font-medium text-gray-700">Nutritional Information (Optional)</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Calories (kcal)
                      </label>
                      <input
                        type="number"
                        {...register("healthMetrics.calories")}
                        className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="e.g. 450"
                        step="1"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fat (g)
                      </label>
                      <input
                        type="number"
                        {...register("healthMetrics.fatGrams")}
                        className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="e.g. 15"
                        step="0.1"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Protein (g)
                      </label>
                      <input
                        type="number"
                        {...register("healthMetrics.proteinGrams")}
                        className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="e.g. 20"
                        step="0.1"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Carbs (g)
                      </label>
                      <input
                        type="number"
                        {...register("healthMetrics.sugarGrams")}
                        className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        placeholder="e.g. 60"
                        step="0.1"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Additional Notes
                    </label>
                    <textarea
                      {...register("healthNotes")}
                      rows={2}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Any additional notes about your meal..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Upload Tab - Single instance of upload functionality */}
          {activeTab === 'upload' && (
            <div className="space-y-4 pt-2">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <div className="space-y-4">
                  <div className="mx-auto h-16 w-16 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <div className="text-sm text-gray-600">
                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                      <span>Upload a file</span>
                      <input 
                        id="file-upload" 
                        name="file-upload" 
                        type="file" 
                        className="sr-only" 
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                </div>
              </div>
              
              {/* Preview and Analysis Results */}
              {preview && (
                <div className="mt-4 space-y-4">
                  <h4 className="text-sm font-medium text-gray-700">Photo Analysis</h4>
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="relative">
                      <img
                        src={preview}
                        alt="Food preview"
                        className="h-48 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    {isAnalyzing ? (
                      <div className="p-4 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                        <p className="mt-2 text-sm text-gray-600">Analyzing food image...</p>
                      </div>
                    ) : foodAnalysis ? (
                      <div className="p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Food Type</h5>
                            <p className="mt-1 text-sm font-medium">{foodAnalysis.foodType || 'Unknown'}</p>
                          </div>
                          <div>
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Oil Level</h5>
                            <div className="mt-1 flex items-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                foodAnalysis.oilLevel === 'high' ? 'bg-red-100 text-red-800' :
                                foodAnalysis.oilLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {foodAnalysis.oilLevel?.toUpperCase() || 'N/A'}
                              </span>
                              {foodAnalysis.confidence && (
                                <span className="ml-2 text-xs text-gray-500">
                                  {Math.round(foodAnalysis.confidence * 100)}% confidence
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {foodAnalysis.nutrition && (
                          <div className="mt-4">
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Nutrition (per 100g)</h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="bg-blue-50 p-2 rounded">
                                <p className="text-xs text-blue-800">Calories</p>
                                <p className="font-medium">{foodAnalysis.nutrition.calories} kcal</p>
                              </div>
                              <div className="bg-yellow-50 p-2 rounded">
                                <p className="text-xs text-yellow-800">Fat</p>
                                <p className="font-medium">{foodAnalysis.nutrition.fat}g</p>
                              </div>
                              <div className="bg-green-50 p-2 rounded">
                                <p className="text-xs text-green-800">Protein</p>
                                <p className="font-medium">{foodAnalysis.nutrition.protein}g</p>
                              </div>
                              <div className="bg-purple-50 p-2 rounded">
                                <p className="text-xs text-purple-800">Carbs</p>
                                <p className="font-medium">{foodAnalysis.nutrition.carbs}g</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => setActiveTab('manual')}
                            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Continue with these details
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
              
              {resultMsg && (
                <div className={`p-3 rounded-md ${resultMsg.startsWith('❌') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                  {resultMsg}
                </div>
              )}
            </div>
          )}
          
          {/* Camera Tab */}
          {activeTab === 'camera' && (
            <div className="space-y-4 pt-2">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                {!capturing ? (
                  <div className="space-y-4">
                    <div className="mx-auto h-16 w-16 text-gray-400">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Open Camera
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        className="w-full h-auto rounded-lg"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                    </div>
                    <div className="flex justify-center space-x-4">
                      <button
                        type="button"
                        onClick={takeSnapshot}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      >
                        Take Photo
                      </button>
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Preview and Analysis Results */}
              {preview && (
                <div className="mt-4 space-y-4">
                  <h4 className="text-sm font-medium text-gray-700">Photo Analysis</h4>
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="relative">
                      <img
                        src={preview}
                        alt="Food preview"
                        className="h-48 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    {isAnalyzing ? (
                      <div className="p-4 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
                        <p className="mt-2 text-sm text-gray-600">Analyzing food image...</p>
                      </div>
                    ) : foodAnalysis ? (
                      <div className="p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Food Type</h5>
                            <p className="mt-1 text-sm font-medium">{foodAnalysis.foodType || 'Unknown'}</p>
                          </div>
                          <div>
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider">Oil Level</h5>
                            <div className="mt-1 flex items-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                foodAnalysis.oilLevel === 'high' ? 'bg-red-100 text-red-800' :
                                foodAnalysis.oilLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {foodAnalysis.oilLevel?.toUpperCase() || 'N/A'}
                              </span>
                              {foodAnalysis.confidence && (
                                <span className="ml-2 text-xs text-gray-500">
                                  {Math.round(foodAnalysis.confidence * 100)}% confidence
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {foodAnalysis.nutrition && (
                          <div className="mt-4">
                            <h5 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Nutrition (per 100g)</h5>
                            <div className="grid grid-cols-2 gap-2">
                              <div className="bg-blue-50 p-2 rounded">
                                <p className="text-xs text-blue-800">Calories</p>
                                <p className="font-medium">{foodAnalysis.nutrition.calories} kcal</p>
                              </div>
                              <div className="bg-yellow-50 p-2 rounded">
                                <p className="text-xs text-yellow-800">Fat</p>
                                <p className="font-medium">{foodAnalysis.nutrition.fat}g</p>
                              </div>
                              <div className="bg-green-50 p-2 rounded">
                                <p className="text-xs text-green-800">Protein</p>
                                <p className="font-medium">{foodAnalysis.nutrition.protein}g</p>
                              </div>
                              <div className="bg-purple-50 p-2 rounded">
                                <p className="text-xs text-purple-800">Carbs</p>
                                <p className="font-medium">{foodAnalysis.nutrition.carbs}g</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <button
                            type="button"
                            onClick={() => setActiveTab('manual')}
                            className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            Continue with these details
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              )}
              
              {/* Food Items Input */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Food Items <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  {...register("foodItems")}
                  className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  placeholder="e.g. Rice, Dal, Vegetables"
                />
                {errors.foodItems && (
                  <p className="mt-1 text-sm text-red-600">{errors.foodItems.message}</p>
                )}
              </div>
              
              {/* Oil Amount */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Oil Used (ml) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    {...register("oilMl")}
                    className="block w-full rounded-md border border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pr-10"
                    placeholder="e.g. 30"
                    step="0.1"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">ml</span>
                  </div>
                </div>
                {errors.oilMl && (
                  <p className="mt-1 text-sm text-red-600">{errors.oilMl.message}</p>
                )}
              </div>
            </div>
          )}

          
        </div>
          
        </div>
        

        <div className="pt-2">
          {hasSubmitted && (
          <div className="bg-white p-4 rounded-lg shadow space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Health Analysis</h3>
              {healthRisk && (
                <span className={`px-2 py-0.5 rounded-full text-xs ${healthRisk.level === 'high' ? 'bg-red-100 text-red-700' : healthRisk.level === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{healthRisk.level}</span>
              )}
            </div>
            {healthScore !== null && (
              <div className="flex items-baseline gap-2">
                <div className="text-2xl font-semibold text-gray-900">{healthScore}</div>
                <div className="text-sm text-gray-500">/ 100</div>
              </div>
            )}
            {recommendations.length > 0 && (
              <ul className="list-disc pl-5 text-sm text-gray-700 space-y-1">
                {recommendations.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            )}
          </div>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-amber-500 text-white font-semibold py-2 rounded-lg hover:bg-amber-600 disabled:opacity-60"
          >
            {submitting ? "Analyzing & Saving..." : "Submit Audit"}
          </button>

          {resultMsg && (
            <div className="space-y-4">
              <div className="p-3 rounded-md bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm whitespace-pre-line">
                {resultMsg}
              </div>
              
              {/* Rewards Preview */}
              {resultMsg.includes('successfully') && (
                <div className="p-4 rounded-lg bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-100">
                  <div className="flex items-start">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                        <Award className="h-5 w-5 text-amber-600" />
                      </div>
                    </div>
                    <div className="ml-3 flex-1">
                      <h3 className="text-sm font-medium text-amber-800">Great job! 🎉</h3>
                      <p className="text-sm text-amber-700">
                        You're on your way to earning badges and joining community challenges.
                      </p>
                      <div className="mt-2">
                        <Link 
                          href="/rewards"
                          className="inline-flex items-center text-sm font-medium text-amber-700 hover:text-amber-900"
                        >
                          View your rewards
                          <svg className="ml-1 h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

export default AuditForm;
