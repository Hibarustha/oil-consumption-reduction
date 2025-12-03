import { NextResponse } from "next/server";
import { z } from "zod";

// Input validation schema
const HealthPredictionInput = z.object({
  age: z.number().min(1).max(120),
  gender: z.enum(['male', 'female', 'other']),
  oilIntake: z.number().min(0),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  bmi: z.number().min(10).max(60),
  foodPatterns: z.array(z.string()),
  // Add other health metrics if available
  cholesterol: z.number().optional(),
  bloodPressure: z.string().optional(),
});

// Mock ML model (replace with actual model loading)
class HealthRiskModel {
  predict(input: any) {
    // This is a mock prediction - replace with actual model inference
    const riskScore = Math.min(1, Math.max(0, 
      0.3 * (input.bmi / 30) + 
      0.2 * (input.oilIntake / 50) +
      (input.activityLevel === 'sedentary' ? 0.2 : 
       input.activityLevel === 'very_active' ? -0.1 : 0) +
      (input.gender === 'male' ? 0.05 : -0.05) +
      (input.age > 50 ? 0.1 : 0) +
      (input.foodPatterns.includes('fried') ? 0.15 : 0) +
      (Math.random() * 0.1) // Small random factor for demo
    ));

    return {
      riskScore: parseFloat(riskScore.toFixed(2)),
      obesityRisk: parseFloat((riskScore * 0.8 + 0.1).toFixed(2)),
      cholesterolRisk: parseFloat((riskScore * 0.7 + 0.15).toFixed(2)),
      recommendations: this.generateRecommendations(input, riskScore)
    };
  }

  private generateRecommendations(input: any, riskScore: number): string[] {
    const recs: string[] = [];
    
    if (riskScore > 0.7) {
      recs.push("High health risk detected. Please consult a healthcare professional.");
    }
    
    if (input.bmi > 25) {
      recs.push("Consider dietary changes and regular exercise to manage weight.");
    }
    
    if (input.oilIntake > 30) {
      recs.push("Reduce oil consumption to below 30g per day for better heart health.");
    }
    
    if (input.activityLevel === 'sedentary') {
      recs.push("Aim for at least 30 minutes of moderate exercise daily.");
    }
    
    if (input.foodPatterns.includes('fried') || input.foodPatterns.includes('processed')) {
      recs.push("Reduce intake of fried and processed foods.");
    }
    
    if (recs.length === 0) {
      recs.push("Your health metrics look good! Maintain your healthy lifestyle.");
    }
    
    return recs;
  }
}

const model = new HealthRiskModel();

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = HealthPredictionInput.parse(body);
    
    // Add activity level scoring
    const activityScores = {
      sedentary: 1,
      light: 0.75,
      moderate: 0.5,
      active: 0.25,
      very_active: 0
    };
    
    const prediction = model.predict({
      ...input,
      activityScore: activityScores[input.activityLevel] || 0.5
    });
    
    return NextResponse.json({
      success: true,
      ...prediction,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error("Prediction error:", error);
    return NextResponse.json(
      { success: false, error: "Invalid input data" },
      { status: 400 }
    );
  }
}
