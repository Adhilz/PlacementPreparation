import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface GeneratedQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  category: "aptitude" | "logical" | "technical" | "verbal" | "quantitative";
}

export async function generateQuestions(
  category: string,
  difficulty: string,
  count: number = 5
): Promise<GeneratedQuestion[]> {
  try {
    const prompt = `Generate ${count} multiple choice questions for placement preparation in the ${category} category with ${difficulty} difficulty level.

    For each question, provide:
    - A clear, well-formatted question
    - 4 answer options (A, B, C, D)
    - The correct answer index (0-3)
    - A brief explanation of why the answer is correct
    - Appropriate difficulty level
    - Relevant category

    Respond with JSON in this exact format:
    {
      "questions": [
        {
          "question": "What is the time complexity of binary search?",
          "options": ["O(n)", "O(log n)", "O(n²)", "O(1)"],
          "correctAnswer": 1,
          "explanation": "Binary search divides the search space in half with each iteration, resulting in O(log n) time complexity.",
          "difficulty": "${difficulty}",
          "category": "${category}"
        }
      ]
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert in creating placement preparation questions. Generate high-quality, accurate questions with detailed explanations."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.questions || [];
  } catch (error) {
    console.error("Error generating questions:", error);
    throw new Error("Failed to generate questions");
  }
}

export async function generateDiscussionTopic(): Promise<{
  topic: string;
  description: string;
}> {
  try {
    const prompt = `Generate a thought-provoking group discussion topic suitable for placement preparation. The topic should be:
    - Current and relevant to business/technology/society
    - Suitable for professional discussion
    - Allow for multiple perspectives
    - Engaging for students preparing for corporate interviews

    Respond with JSON in this exact format:
    {
      "topic": "The main topic statement",
      "description": "A brief description providing context and key points to consider"
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert in creating engaging group discussion topics for corporate placement preparation."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.8,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      topic: result.topic || "Impact of AI on Future Job Markets",
      description: result.description || "Discuss how artificial intelligence is reshaping employment opportunities and the skills needed for future careers."
    };
  } catch (error) {
    console.error("Error generating discussion topic:", error);
    return {
      topic: "Impact of Remote Work on Corporate Culture",
      description: "Analyze how remote work policies are changing traditional business practices and employee relationships."
    };
  }
}

export async function evaluateDiscussionParticipation(
  messages: string[]
): Promise<{
  score: number;
  feedback: string;
}> {
  try {
    const prompt = `Evaluate the quality of participation in a group discussion based on these messages:
    
    ${messages.join('\n\n')}
    
    Provide a score from 1-100 based on:
    - Quality of arguments and insights
    - Relevance to the topic
    - Communication clarity
    - Constructive engagement
    
    Respond with JSON in this exact format:
    {
      "score": 85,
      "feedback": "Detailed feedback on participation quality and areas for improvement"
    }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert evaluator of group discussion participation for placement preparation."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return {
      score: result.score || 75,
      feedback: result.feedback || "Good participation with room for improvement in providing more detailed insights."
    };
  } catch (error) {
    console.error("Error evaluating participation:", error);
    return {
      score: 75,
      feedback: "Unable to evaluate participation at this time."
    };
  }
}
