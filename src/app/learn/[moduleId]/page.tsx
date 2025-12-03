import { notFound } from 'next/navigation';
import { learningModules } from '@/data/learningModules';
import { BookOpen, CheckCircle, Award } from 'lucide-react';
import Link from 'next/link';

export default function ModulePage({ params }: { params: { moduleId: string } }) {
  const module = learningModules.find(m => m.id === params.moduleId);
  
  if (!module) {
    notFound();
  }

  const completedLessons = module.lessons.filter(lesson => lesson.completed).length;
  const progress = (completedLessons / module.lessons.length) * 100;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link 
            href="/learn" 
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 mb-4"
          >
            ← Back to all modules
          </Link>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{module.title}</h1>
              <p className="mt-2 text-gray-600">{module.description}</p>
            </div>
            {module.reward && (
              <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center">
                  <Award className="h-5 w-5 text-yellow-600 mr-2" />
                  <span className="text-sm font-medium text-yellow-800">
                    Earn {module.reward.value} {module.reward.type === 'points' ? 'points' : 'badge'}
                  </span>
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-6">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{completedLessons} of {module.lessons.length} lessons</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full" 
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">Lessons</h2>
          
          <div className="space-y-3">
            {module.lessons.map((lesson, index) => (
              <Link 
                key={lesson.id} 
                href={`/learn/${module.id}/lessons/${lesson.id}`}
                className="block group"
              >
                <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 mr-4">
                      {lesson.completed ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <span className="text-sm font-medium">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-base font-medium text-gray-900 group-hover:text-blue-600">
                        {lesson.title}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {lesson.quiz ? 'Quiz' : 'Lesson'}
                        {lesson.duration && ` • ${lesson.duration} min`}
                      </p>
                    </div>
                    {lesson.quiz && (
                      <div className="ml-4 flex-shrink-0">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          Quiz
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
