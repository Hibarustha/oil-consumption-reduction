import { Metadata } from 'next';
import { RewardsSection } from '@/components/rewards/RewardsSection';

export const metadata: Metadata = {
  title: 'Rewards & Challenges | OilSmart',
  description: 'Track your progress, earn badges, and join community challenges',
};

export default function RewardsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Wellness Journey</h1>
          <p className="text-gray-600">Earn badges, join challenges, and see how you compare with the community</p>
        </div>
        
        <RewardsSection />
      </div>
    </div>
  );
}
