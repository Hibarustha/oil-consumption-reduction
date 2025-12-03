'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function OnboardingPage() {
  const [selectedType, setSelectedType] = useState<'individual' | 'policymaker' | 'partner' | null>(null);
  const router = useRouter();

  const handleContinue = () => {
    if (selectedType === 'individual') {
      router.push('/signup/individual');
    } else if (selectedType === 'policymaker') {
      router.push('/policy/login');
    } else if (selectedType === 'partner') {
      router.push('/partners/signup');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-center">Choose Your Account Type</CardTitle>
          <CardDescription className="text-center">
            Select the type of account that best describes you
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${selectedType === 'individual' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}
            onClick={() => setSelectedType('individual')}
          >
            <h3 className="font-semibold">Individual / Family</h3>
            <p className="text-sm text-gray-600">
              Track your oil consumption, get personalized recipes, and join health challenges.
            </p>
          </div>
          
          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${selectedType === 'policymaker' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}
            onClick={() => setSelectedType('policymaker')}
          >
            <h3 className="font-semibold">Policy Maker / Organization</h3>
            <p className="text-sm text-gray-600">
              Access analytics, create campaigns, and monitor regional consumption.
            </p>
          </div>

          <div 
            className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${selectedType === 'partner' ? 'border-amber-500 bg-amber-50' : 'border-gray-200 hover:border-amber-300'}`}
            onClick={() => setSelectedType('partner')}
          >
            <h3 className="font-semibold">Restaurant / Partner</h3>
            <p className="text-sm text-gray-600">
              Register your restaurant to track frying oil usage and get AI-based reduction tips.
            </p>
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            size="lg"
            disabled={!selectedType}
            onClick={handleContinue}
          >
            Continue
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
