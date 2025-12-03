import { NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

// Mock ML model function (replace with actual ML model integration)
async function analyzeFoodImage(file: File): Promise<any> {
  // In a real implementation, this would call your ML model
  // For now, return mock data based on file name or content
  
  // Get file extension to help with mock response
  const fileName = file.name.toLowerCase();
  
  // Mock responses for different food types
  const mockResponses = {
    // Indian Foods
    'puri': {
      food_type: 'Puri',
      oil_level: 'high',
      confidence: 0.87,
      nutrition: { calories: 320, fat: 18, protein: 5, carbs: 35 }
    },
    'dosa': {
      food_type: 'Dosa',
      oil_level: 'medium',
      confidence: 0.82,
      nutrition: { calories: 180, fat: 8, protein: 4, carbs: 25 }
    },
    'idli': {
      food_type: 'Idli',
      oil_level: 'low',
      confidence: 0.91,
      nutrition: { calories: 60, fat: 0.4, protein: 2, carbs: 12 }
    },
    'sambar': {
      food_type: 'Sambar Rice',
      oil_level: 'medium',
      confidence: 0.78,
      nutrition: { calories: 220, fat: 10, protein: 6, carbs: 28 }
    },
    'biryani': {
      food_type: 'Biryani',
      oil_level: 'high',
      confidence: 0.85,
      nutrition: { calories: 350, fat: 15, protein: 12, carbs: 42 }
    },
    'roti': {
      food_type: 'Roti',
      oil_level: 'low',
      confidence: 0.88,
      nutrition: { calories: 70, fat: 2, protein: 3, carbs: 12 }
    },
    'paneer': {
      food_type: 'Paneer Tikka',
      oil_level: 'medium',
      confidence: 0.82,
      nutrition: { calories: 280, fat: 22, protein: 18, carbs: 4 }
    },
    'samosa': {
      food_type: 'Samosa',
      oil_level: 'high',
      confidence: 0.89,
      nutrition: { calories: 310, fat: 20, protein: 5, carbs: 28 }
    },
    'poha': {
      food_type: 'Poha',
      oil_level: 'low',
      confidence: 0.81,
      nutrition: { calories: 180, fat: 5, protein: 4, carbs: 30 }
    },
    'vada': {
      food_type: 'Vada',
      oil_level: 'high',
      confidence: 0.86,
      nutrition: { calories: 270, fat: 15, protein: 6, carbs: 28 }
    },
    // Default response
    'default': {
      food_type: 'Indian Meal',
      oil_level: 'medium',
      confidence: 0.75,
      nutrition: { calories: 250, fat: 12, protein: 8, carbs: 30 }
    }
  };

  // Try to match the file name with known food types
  const foodType = Object.keys(mockResponses).find(food => fileName.includes(food)) || 'default';
  
  // Add some randomness to make it feel more realistic
  const response = { ...mockResponses[foodType as keyof typeof mockResponses] };
  
  // Add small random variations
  const randomVariation = (value: number, percent: number) => 
    Math.round(value * (1 + (Math.random() * percent * 2 - percent) / 100));
  
  response.confidence = Math.min(0.99, Math.max(0.7, response.confidence + (Math.random() * 0.1 - 0.05)));
  response.nutrition = {
    calories: randomVariation(response.nutrition.calories, 10),
    fat: response.nutrition.fat * (0.9 + Math.random() * 0.2),
    protein: response.nutrition.protein * (0.9 + Math.random() * 0.2),
    carbs: response.nutrition.carbs * (0.9 + Math.random() * 0.2)
  };
  
  // Simulate processing delay (500ms - 1500ms)
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  return response;
}

export async function POST(request: Request) {
  try {
    console.log('Received request to /api/analyze-food');
    
    // Parse the form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    
    if (!file) {
      console.error('No file uploaded');
      return NextResponse.json(
        { success: false, error: 'No file uploaded' },
        { status: 400 }
      );
    }
    
    console.log(`Processing file: ${file.name} (${file.type}, ${file.size} bytes)`);
    
    // In a real implementation, you would:
    // 1. Save the file temporarily
    // 2. Process it with your ML model
    // 3. Return the analysis results
    
    // For now, we'll use the mock analysis
    const result = await analyzeFoodImage(file);
    
    console.log('Analysis complete:', result);
    
    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
      request_id: uuidv4()
    });
    
  } catch (error) {
    console.error('Error in analyze-food endpoint:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to process image',
        food_type: 'unknown',
        oil_level: 'medium',
        confidence: 0,
        nutrition: {
          calories: 0,
          fat: 0,
          protein: 0,
          carbs: 0
        },
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}

// Add OPTIONS method for CORS preflight
// This is important for file uploads from the browser
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
