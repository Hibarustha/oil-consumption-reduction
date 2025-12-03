import { LearningModule } from '@/types/learning';

export const learningModules: LearningModule[] = [
  {
    id: 'oil-basics',
    title: 'Oil Basics 101',
    description: 'Learn the fundamentals of cooking oils and their impact on health',
    icon: '🍶',
    difficulty: 'beginner',
    duration: 15,
    unlocked: true,
    reward: {
      type: 'points',
      value: 100,
      name: 'Oil Basics Badge'
    },
    lessons: [
      {
        id: 'what-are-oils',
        title: 'What Are Cooking Oils?',
        content: 'Cooking oils are fats extracted from plants, seeds, or nuts that are liquid at room temperature. They are a fundamental ingredient in cooking and can significantly impact the flavor, texture, and nutritional value of your food. Different oils have different smoke points (the temperature at which they start to break down and produce smoke), making some better suited for high-heat cooking than others.',
        completed: false,
        imageUrl: '/images/oil-types.jpg'
      },
      {
        id: 'healthy-oils',
        title: 'Choosing Healthy Oils',
        content: 'Not all cooking oils are created equal. Healthy oils are those that are high in unsaturated fats (monounsaturated and polyunsaturated) and low in saturated and trans fats. Some of the healthiest cooking oils include olive oil, avocado oil, and canola oil. These oils can help reduce bad cholesterol levels and lower your risk of heart disease when used in moderation.',
        completed: false,
        videoUrl: '/videos/healthy-oils.mp4'
      },
      {
        id: 'oil-quiz-1',
        title: 'Oil Basics Quiz',
        content: 'Test your knowledge about cooking oils',
        completed: false,
        quiz: {
          id: 'oil-basics-quiz',
          questions: [
            {
              id: 'q1',
              question: 'Which type of fat is generally considered the healthiest for cooking?',
              options: [
                'Saturated fats',
                'Trans fats',
                'Monounsaturated fats',
                'All fats are equally healthy'
              ],
              correctAnswer: 2,
              explanation: 'Monounsaturated fats are considered heart-healthy and are found in olive oil, canola oil, and avocado oil.'
            }
          ],
          passingScore: 1,
          attempts: 0,
          bestScore: 0,
          rewardPoints: 25
        }
      }
    ]
  },
  {
    id: 'cooking-techniques',
    title: 'Low-Oil Cooking Techniques',
    description: 'Master cooking methods that use less oil without sacrificing flavor',
    icon: '👨‍🍳',
    difficulty: 'intermediate',
    duration: 25,
    unlocked: false,
    requiredPoints: 50,
    reward: {
      type: 'badge',
      value: 'Low-Oil Chef',
      name: 'Low-Oil Chef Badge'
    },
    lessons: [
      {
        id: 'sauteing',
        title: 'Sautéing with Less Oil',
        content: 'Learn how to sauté vegetables and proteins using minimal oil while still achieving great flavor and texture.',
        completed: false
      },
      {
        id: 'roasting',
        title: 'Perfect Roasting',
        content: 'Discover how to roast vegetables and meats to perfection with just a fraction of the oil typically used.',
        completed: false
      },
      {
        id: 'steaming',
        title: 'Steam Cooking',
        content: 'Master the art of steam cooking to prepare healthy, flavorful meals with no oil required.',
        completed: false
      },
      {
        id: 'cooking-quiz-1',
        title: 'Cooking Techniques Quiz',
        content: 'Test your knowledge of low-oil cooking methods',
        completed: false,
        quiz: {
          id: 'cooking-quiz',
          questions: [],
          passingScore: 2,
          attempts: 0,
          bestScore: 0,
          rewardPoints: 50
        }
      }
    ]
  },
  {
    id: 'meal-planning',
    title: 'Meal Planning for Health',
    description: 'Plan balanced meals with optimal oil usage for better health',
    icon: '📋',
    difficulty: 'intermediate',
    duration: 30,
    unlocked: false,
    requiredPoints: 100,
    reward: {
      type: 'badge',
      value: 'Meal Planning Pro',
      name: 'Meal Planning Pro Badge'
    },
    lessons: [
      {
        id: 'balanced-meals',
        title: 'Creating Balanced Meals',
        content: 'Learn how to create nutritionally balanced meals with appropriate oil portions.',
        completed: false
      },
      {
        id: 'oil-portioning',
        title: 'Proper Oil Portioning',
        content: 'Understand how to measure and control oil portions for optimal health benefits.',
        completed: false
      },
      {
        id: 'meal-prep',
        title: 'Meal Prep Strategies',
        content: 'Discover time-saving meal prep techniques that help control oil usage throughout the week.',
        completed: false
      }
    ]
  },
  {
    id: 'global-cuisine',
    title: 'Global Low-Oil Cuisines',
    description: 'Explore delicious low-oil recipes from around the world',
    icon: '🌍',
    difficulty: 'advanced',
    duration: 45,
    unlocked: false,
    requiredPoints: 200,
    reward: {
      type: 'badge',
      value: 'Global Chef',
      name: 'Global Chef Badge'
    },
    lessons: [
      {
        id: 'mediterranean',
        title: 'Mediterranean Delights',
        content: 'Learn to prepare heart-healthy Mediterranean dishes that use olive oil in moderation.',
        completed: false
      },
      {
        id: 'asian',
        title: 'Asian Inspirations',
        content: 'Discover the art of stir-frying with minimal oil using traditional Asian techniques.',
        completed: false
      },
      {
        id: 'indian',
        title: 'Indian Flavors',
        content: 'Master the balance of spices and learn to prepare flavorful Indian dishes with less oil.',
        completed: false
      }
    ]
  }
];
