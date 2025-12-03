import { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, Award, Clock, Lock } from 'lucide-react';
import { learningModules } from '@/data/learningModules';

export const metadata: Metadata = {
  title: 'Learn | OilSmart',
  description: 'Educational content about healthy cooking and oil consumption',
};

export default function LearnPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Learning Center</h1>
          <p className="text-gray-600">Expand your knowledge about healthy cooking and oil consumption</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {learningModules.map((module) => (
            <ModuleCard key={module.id} module={module} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ module }: { module: any }) {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800',
  };

  return (
    <div 
      className={`rounded-xl overflow-hidden border ${
        module.unlocked 
          ? 'border-gray-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all duration-200' 
          : 'border-gray-100 bg-gray-50'
      }`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              difficultyColors[module.difficulty as keyof typeof difficultyColors]
            }`}>
              {module.difficulty.charAt(0).toUpperCase() + module.difficulty.slice(1)}
            </span>
          </div>
          
          {!module.unlocked && (
            <div className="p-1 rounded-full bg-gray-100">
              <Lock className="h-4 w-4 text-gray-400" />
            </div>
          )}
        </div>
        
        <div className="mt-4">
          <h3 className="text-lg font-semibold text-gray-900">
            {module.unlocked ? (
              <Link href={`/learn/${module.id}`} className="hover:text-blue-600">
                {module.title}
              </Link>
            ) : (
              <span className="text-gray-400">{module.title}</span>
            )}
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            {module.description}
          </p>
        </div>
        
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-1" />
            <span>{module.duration} min</span>
          </div>
          
          {module.reward && module.unlocked && (
            <div className="flex items-center text-sm text-amber-600">
              <Award className="h-4 w-4 mr-1" />
              <span>Earn {module.reward.value} {module.reward.type === 'points' ? 'points' : ''}</span>
            </div>
          )}
        </div>
        
        {!module.unlocked && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-700">
            Complete previous modules to unlock
          </div>
        )}
      </div>
    </div>
  );
}
