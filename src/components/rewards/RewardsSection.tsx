import React from 'react';
import { Trophy, Award, Users, Droplet, Heart, Zap, Leaf } from 'lucide-react';

type Badge = {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  progress: number;
  target: number;
  achieved: boolean;
};

type Challenge = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  duration: string;
  participants: number;
  isActive: boolean;
};

export function RewardsSection() {
  const badges: Badge[] = [
    {
      id: 'oil-saver',
      name: 'Oil Saver',
      description: 'Reduce oil usage by 10% for a week',
      icon: <Droplet className="h-6 w-6 text-blue-500" />,
      progress: 6,
      target: 7,
      achieved: false,
    },
    {
      id: 'health-champion',
      name: 'Health Champion',
      description: 'Achieve 5 healthy meals in a row',
      icon: <Heart className="h-6 w-6 text-red-500" />,
      progress: 3,
      target: 5,
      achieved: false,
    },
    {
      id: 'eco-warrior',
      name: 'Eco Warrior',
      description: 'Save 1L of oil in total',
      icon: <Leaf className="h-6 w-6 text-green-500" />,
      progress: 0.4,
      target: 1,
      achieved: false,
    },
  ];

  const challenges: Challenge[] = [
    {
      id: 'less-oil-week',
      title: 'Go 10% Less Oil Week',
      description: 'Join the community in reducing oil usage by 10% this week',
      icon: <Droplet className="h-6 w-6 text-amber-500" />,
      duration: 'Oct 23 - Oct 30',
      participants: 124,
      isActive: true,
    },
    {
      id: 'healthy-habits',
      title: '21-Day Healthy Habits',
      description: 'Track your meals and stay under daily oil limits for 21 days',
      icon: <Heart className="h-6 w-6 text-red-500" />,
      duration: 'Ongoing',
      participants: 89,
      isActive: true,
    },
    {
      id: 'community-chef',
      title: 'Community Chef',
      description: 'Share 5 low-oil recipes with the community',
      icon: <Users className="h-6 w-6 text-blue-500" />,
      duration: 'Monthly',
      participants: 42,
      isActive: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Active Challenges */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="h-6 w-6 text-amber-500" />
          <h2 className="text-xl font-semibold text-gray-900">Active Challenges</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((challenge) => (
            <div 
              key={challenge.id}
              className={`p-5 rounded-lg border ${
                challenge.isActive 
                  ? 'border-amber-100 bg-amber-50' 
                  : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <div className="p-2 rounded-full bg-amber-100 text-amber-600">
                    {challenge.icon}
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {challenge.title}
                  </span>
                </div>
                {challenge.isActive && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Active
                  </span>
                )}
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                {challenge.description}
              </p>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{challenge.duration}</span>
                <div className="flex items-center space-x-1">
                  <Users className="h-3.5 w-3.5" />
                  <span>{challenge.participants} joined</span>
                </div>
              </div>
              
              <button
                className={`mt-4 w-full py-2 px-4 rounded-md text-sm font-medium ${
                  challenge.isActive
                    ? 'bg-amber-500 text-white hover:bg-amber-600'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!challenge.isActive}
              >
                {challenge.isActive ? 'Join Challenge' : 'Coming Soon'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Your Progress */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Award className="h-6 w-6 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900">Your Badges</h2>
          </div>
          <span className="text-sm text-gray-500">
            {badges.filter(b => b.achieved).length} of {badges.length} earned
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {badges.map((badge) => (
            <div 
              key={badge.id}
              className={`p-5 rounded-lg border ${
                badge.achieved 
                  ? 'border-blue-100 bg-blue-50' 
                  : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 rounded-full bg-white shadow-sm">
                  {badge.icon}
                </div>
                {badge.achieved ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Earned
                  </span>
                ) : (
                  <span className="text-xs text-gray-500">
                    {badge.progress}/{badge.target}
                  </span>
                )}
              </div>
              
              <h3 className="font-medium text-gray-900 mb-1">{badge.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{badge.description}</p>
              
              {!badge.achieved && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-500 h-2 rounded-full" 
                    style={{ width: `${(badge.progress / badge.target) * 100}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Community Leaderboard */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-2 mb-6">
          <Users className="h-6 w-6 text-purple-500" />
          <h2 className="text-xl font-semibold text-gray-900">Community Leaderboard</h2>
        </div>
        
        <div className="space-y-4">
          {[1, 2, 3].map((position) => (
            <div key={position} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                  {position === 1 ? (
                    <Trophy className="h-5 w-5 text-yellow-500" />
                  ) : position === 2 ? (
                    <Trophy className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Trophy className="h-5 w-5 text-amber-600" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {position === 1 ? 'Oil Saver Pro' : position === 2 ? 'Healthy Eater' : 'Eco Champion'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {position === 1 ? 'Reduced oil by 45%' : position === 2 ? '35% less oil used' : 'Saved 2L oil this month'}
                  </p>
                </div>
              </div>
              <div className="text-sm font-medium text-gray-900">
                {position === 1 ? '🥇' : position === 2 ? '🥈' : '🥉'}
              </div>
            </div>
          ))}
          
          <button className="w-full mt-4 py-2 px-4 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            View Full Leaderboard
          </button>
        </div>
      </div>
    </div>
  );
}
