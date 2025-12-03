//src/app/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Leaf, HeartPulse, Zap, TrendingUp, Plus, Utensils, Award, ArrowRight } from "lucide-react";
import Link from "next/link";

type DailyData = {
  day: string;
  oilMl: number;
  goal: number;
};

const weeklyData: DailyData[] = [
  { day: "Mon", oilMl: 32, goal: 35 },
  { day: "Tue", oilMl: 28, goal: 35 },
  { day: "Wed", oilMl: 25, goal: 35 },
  { day: "Thu", oilMl: 22, goal: 35 },
  { day: "Fri", oilMl: 19, goal: 35 },
  { day: "Sat", oilMl: 17, goal: 35 },
  { day: "Sun", oilMl: 15, goal: 35 },
];

const healthTips = [
  {
    id: 1,
    icon: <Leaf className="w-5 h-5 text-green-500" />,
    title: "Cooking Tip",
    content: "Use vegetable broth or water for sautéing instead of oil to reduce calories.",
    category: "diet"
  },
  {
    id: 2,
    icon: <HeartPulse className="w-5 h-5 text-red-500" />,
    title: "Health Benefit",
    content: "Reducing oil can help lower blood pressure and reduce heart disease risk.",
    category: "health"
  },
  {
    id: 3,
    icon: <Zap className="w-5 h-5 text-amber-500" />,
    title: "Quick Tip",
    content: "Measure oil with a spoon instead of pouring directly from the bottle.",
    category: "tips"
  },
  {
    id: 4,
    icon: <Utensils className="w-5 h-5 text-blue-500" />,
    title: "Recipe Idea",
    content: "Try making oven-baked sweet potato fries with just a light spray of oil.",
    category: "recipes"
  },
  {
    id: 5,
    icon: <Award className="w-5 h-5 text-purple-500" />,
    title: "Weekly Challenge",
    content: "Try one new oil-free salad dressing recipe this week.",
    category: "challenge"
  },
  {
    id: 6,
    icon: <TrendingUp className="w-5 h-5 text-emerald-500" />,
    title: "Progress Boost",
    content: "You're on track to save 1.2L of oil this month!",
    category: "progress"
  }
];

type HealthTip = typeof healthTips[0];

export default function DashboardPage() {
  const [currentTip, setCurrentTip] = useState<HealthTip>(healthTips[0]);
  const [progress, setProgress] = useState(0);
  
  const totalOilUsed = weeklyData.reduce((sum, day) => sum + day.oilMl, 0);
  const totalGoal = weeklyData.reduce((sum, day) => sum + day.goal, 0);
  const reductionPercentage = Math.round(((totalGoal - totalOilUsed) / totalGoal) * 100);
  const isGoalMet = reductionPercentage >= 10;
  const weeklySavings = weeklyData.reduce((sum, day) => sum + (day.goal - day.oilMl), 0);
  
  // Rotate tips every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const currentIndex = healthTips.findIndex(tip => tip.id === currentTip.id);
      const nextIndex = (currentIndex + 1) % healthTips.length;
      setCurrentTip(healthTips[nextIndex]);
    }, 10000);
    
    return () => clearInterval(interval);
  }, [currentTip.id]);
  
  // Animate progress bar
  useEffect(() => {
    const timer = setTimeout(() => setProgress(66), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="container mx-auto p-4 pb-24 sm:pb-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back! Here's your health overview.</p>
        </div>
        <Button asChild className="w-full sm:w-auto">
          <Link href="/track" className="flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" />
            <span>Log Oil Usage</span>
          </Link>
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Oil Usage Card */}
        <Card className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/20">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-medium text-amber-800 dark:text-amber-200">Weekly Oil Usage</CardTitle>
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50">
                <Droplet className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900 dark:text-white">
              {totalOilUsed}<span className="text-lg text-amber-600 dark:text-amber-400">ml</span>
            </div>
            <div className="flex items-center text-sm text-amber-700 dark:text-amber-300 mt-2">
              <TrendingDown className="w-4 h-4 mr-1" />
              {weeklySavings}ml saved this week
            </div>
          </CardContent>
        </Card>
        
        {/* Progress Card */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-medium">10% Reduction Goal</CardTitle>
              <div className="p-2 rounded-lg bg-primary/10">
                <Target className="w-4 h-4 text-primary" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {reductionPercentage}%
              <span className="text-sm font-normal text-muted-foreground"> / 10%</span>
            </div>
            <div className="mt-2">
              <Progress value={Math.min(reductionPercentage * 10, 100)} className="h-2" />
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {isGoalMet ? '🎉 Goal achieved! ' : ''}
              {isGoalMet ? `You've saved ${weeklySavings}ml this week!` : `${10 - reductionPercentage}% more to reach your goal`}
            </p>
          </CardContent>
        </Card>
        
        {/* Health Impact Card */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-sm font-medium text-green-800 dark:text-green-200">Health Impact</CardTitle>
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/50">
                <HeartPulse className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-900 dark:text-white">
              {Math.round(weeklySavings * 0.9)}<span className="text-lg text-green-600 dark:text-green-400">cal</span>
            </div>
            <p className="text-sm text-green-700 dark:text-green-300 mt-2">
              Calories saved this week by reducing oil
            </p>
          </CardContent>
        </Card>
      </div>

      {/* AI Health Coach */}
      <Card className="border-2 border-amber-100 dark:border-amber-900/30">
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg font-semibold">AI Health Coach</CardTitle>
              <CardDescription>Personalized tips for a healthier you</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <span className="h-3 w-3 rounded-full bg-green-400 animate-pulse"></span>
              <span className="text-xs text-muted-foreground">Active</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-4 flex items-start space-x-3">
            <div className="bg-amber-100 dark:bg-amber-800/50 p-2 rounded-full">
              <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h4 className="font-medium">{currentTip.title}</h4>
                <span className="inline-flex items-center rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-200">
                  {currentTip.category}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{currentTip.content}</p>
            </div>
          </div>
          <div className="mt-4 flex justify-between items-center">
            <div className="flex space-x-1">
              {healthTips.map((tip) => (
                <button
                  key={tip.id}
                  onClick={() => setCurrentTip(tip)}
                  className={`h-1.5 w-4 rounded-full transition-all ${
                    currentTip.id === tip.id ? 'bg-amber-500 w-6' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  aria-label={`Go to tip ${tip.id}`}
                />
              ))}
            </div>
            <Button variant="ghost" size="sm" className="text-amber-600 dark:text-amber-400">
              View all tips
              <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Weekly Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Oil Consumption</CardTitle>
          <CardDescription>Your oil usage compared to your weekly goal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between">
            {weeklyData.map((day, index) => {
              const heightPercentage = (day.oilMl / 60) * 100;
              const goalPercentage = (day.goal / 60) * 100;
              const isToday = index === new Date().getDay() - 1; // Simple check for demo
              
              return (
                <div key={day.day} className="flex flex-col items-center flex-1">
                  <div className="w-full flex justify-center space-x-1 h-40">
                    <div className="relative w-3/4">
                      <div 
                        className={`w-full rounded-t-sm transition-all duration-500 ${
                          day.oilMl > day.goal ? 'bg-red-400' : 'bg-green-400'
                        }`}
                        style={{ height: `${heightPercentage}%` }}
                      />
                      {isToday && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full whitespace-nowrap">
                          Today
                        </div>
                      )}
                    </div>
                    <div 
                      className="w-1/4 bg-gray-200 dark:bg-gray-700 rounded-t-sm opacity-60"
                      style={{ height: `${goalPercentage}%` }}
                    />
                  </div>
                  <span className="mt-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                    {day.day}
                  </span>
                  <span className={`text-xs font-medium ${
                    day.oilMl > day.goal ? 'text-red-500' : 'text-green-500'
                  }`}>
                    {day.oilMl}ml
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex justify-between mt-6 text-sm">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-400 rounded-sm mr-2"></div>
              <span className="text-muted-foreground">Your Usage</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-gray-300 dark:bg-gray-700 rounded-sm mr-2"></div>
              <span className="text-muted-foreground">Daily Goal</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2">
          <Utensils className="w-5 h-5 text-amber-500" />
          <span>Healthy Recipes</span>
          <span className="text-xs text-muted-foreground">Low-oil meal ideas</span>
        </Button>
        <Button variant="outline" className="h-24 flex flex-col items-center justify-center gap-2">
          <Award className="w-5 h-5 text-blue-500" />
          <span>Challenges</span>
          <span className="text-xs text-muted-foreground">Earn rewards</span>
        </Button>
      </div>
    </div>
  );
}

// Add missing icon components
function Droplet(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5H5.5" />
    </svg>
  )
}

function Target(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function TrendingDown(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
      <polyline points="16 17 22 17 22 11" />
    </svg>
  )
}

function Sparkles(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  )
}
