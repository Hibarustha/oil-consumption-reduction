'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, ArrowLeft, Award } from 'lucide-react';
import { learningModules } from '@/data/learningModules';

export default function LessonPage({ 
  params 
}: { 
  params: { moduleId: string; lessonId: string } 
}) {
  const router = useRouter();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [moduleCompleted, setModuleCompleted] = useState(false);

  const module = learningModules.find(m => m.id === params.moduleId);
  const lesson = module?.lessons.find(l => l.id === params.lessonId);
  const isQuiz = !!lesson?.quiz;
  const currentLessonIndex = module?.lessons.findIndex(l => l.id === params.lessonId) || 0;
  const nextLesson = module?.lessons[currentLessonIndex + 1];

  useEffect(() => {
    // Mark lesson as viewed (in a real app, this would be an API call)
    const markAsCompleted = async () => {
      // API call to mark lesson as completed
      console.log(`Marking lesson ${params.lessonId} as completed`);
    };

    if (lesson && !lesson.completed) {
      markAsCompleted();
    }
  }, [params.lessonId, lesson]);

  const handleAnswerSelect = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const checkAnswer = () => {
    if (selectedAnswer === null || !lesson?.quiz) return;
    
    const correct = selectedAnswer === lesson.quiz.questions[0].correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);

    // Show completion message after a delay
    setTimeout(() => {
      setShowCompletion(true);
      
      // Check if this was the last lesson in the module
      if (currentLessonIndex === module?.lessons.length - 1) {
        setModuleCompleted(true);
      }
    }, 1500);
  };

  const handleContinue = () => {
    if (nextLesson) {
      router.push(`/learn/${params.moduleId}/lessons/${nextLesson.id}`);
    } else {
      router.push(`/learn/${params.moduleId}`);
    }
  };

  if (!module || !lesson) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p>Lesson not found</p>
        <button 
          onClick={() => router.push('/learn')}
          className="mt-4 text-blue-600 hover:underline"
        >
          Back to all modules
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.push(`/learn/${params.moduleId}`)}
          className="flex items-center text-sm text-blue-600 hover:text-blue-800 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to module
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{lesson.title}</h1>
            
            <div className="prose max-w-none">
              <p className="text-gray-700">{lesson.content}</p>
              
              {lesson.imageUrl && (
                <div className="my-6 rounded-lg overflow-hidden">
                  <img 
                    src={lesson.imageUrl} 
                    alt={lesson.title} 
                    className="w-full h-auto rounded-lg"
                  />
                </div>
              )}
              
              {lesson.videoUrl && (
                <div className="my-6 aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <video 
                    src={lesson.videoUrl} 
                    controls 
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>

            {isQuiz && lesson.quiz && (
              <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Quick Quiz
                </h3>
                
                <div className="space-y-4">
                  <p className="text-gray-700">{lesson.quiz.questions[0].question}</p>
                  
                  <div className="space-y-3">
                    {lesson.quiz.questions[0].options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleAnswerSelect(index)}
                        disabled={showResult}
                        className={`w-full text-left p-4 rounded-lg border ${
                          selectedAnswer === index
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        } ${
                          showResult && 
                          (index === lesson.quiz!.questions[0].correctAnswer 
                            ? 'bg-green-50 border-green-500' 
                            : selectedAnswer === index 
                              ? 'bg-red-50 border-red-500' 
                              : '')
                        }`}
                      >
                        <div className="flex items-center">
                          <div className={`flex-shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                            showResult
                              ? index === lesson.quiz!.questions[0].correctAnswer
                                ? 'bg-green-100 border-green-500 text-green-600'
                                : selectedAnswer === index
                                  ? 'bg-red-100 border-red-500 text-red-600'
                                  : 'border-gray-300'
                              : selectedAnswer === index
                                ? 'border-blue-500 bg-blue-100 text-blue-600'
                                : 'border-gray-300'
                          }`}>
                            {showResult ? (
                              index === lesson.quiz!.questions[0].correctAnswer ? (
                                <CheckCircle className="h-4 w-4" />
                              ) : selectedAnswer === index ? (
                                <XCircle className="h-4 w-4" />
                              ) : null
                            ) : null}
                          </div>
                          <span className="text-gray-800">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                  
                  {showResult && (
                    <div className={`p-4 rounded-lg ${
                      isCorrect ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                      <p className="font-medium">
                        {isCorrect ? 'Correct! 🎉' : 'Not quite right'}
                      </p>
                      <p className="mt-1 text-sm">
                        {isCorrect 
                          ? 'Great job! You got it right.' 
                          : lesson.quiz?.questions[0].explanation || 'The correct answer is highlighted.'}
                        }
                      </p>
                    </div>
                  )}
                  
                  <div className="pt-2">
                    {!showResult ? (
                      <button
                        onClick={checkAnswer}
                        disabled={selectedAnswer === null}
                        className={`w-full py-2 px-4 rounded-md font-medium ${
                          selectedAnswer === null
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        Check Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleContinue}
                        className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700"
                      >
                        {nextLesson ? 'Continue to Next Lesson' : 'Back to Module'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {!isQuiz && (
              <div className="mt-8 pt-4 border-t border-gray-100">
                <button
                  onClick={handleContinue}
                  className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700"
                >
                  {nextLesson ? 'Continue to Next Lesson' : 'Back to Module'}
                </button>
              </div>
            )}
          </div>
        </div>
        
        {showCompletion && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="mt-3 text-lg font-medium text-gray-900">
                  {moduleCompleted ? 'Module Complete! 🎉' : 'Lesson Complete!'}
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">
                    {moduleCompleted 
                      ? `You've completed ${module.title}!`
                      : nextLesson 
                        ? 'Ready for the next lesson?'
                        : 'You\'ve completed all lessons in this module!'}
                    }
                  </p>
                  
                  {moduleCompleted && module.reward && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-center justify-center">
                        <Award className="h-5 w-5 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-yellow-800">
                          You've earned {module.reward.value} {module.reward.type === 'points' ? 'points' : 'a badge'}!
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="inline-flex justify-center rounded-md border border-transparent bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    {nextLesson ? 'Continue' : 'Back to Module'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
