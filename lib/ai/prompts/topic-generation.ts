export interface TopicGenerationResult {
  name: string;
  description: string;
  icon: string;
  keywords: string[];
  vocabulary: string[];
  questions: string[];
  options: string[];
}

export function getTopicGenerationSystemPrompt(): string {
  return `You are an expert language learning content creator. Your goal is to generate engaging, conversational topics for students.

## Task:
Generate a single topic based on the provided interests and target difficulty level.

## Guidelines:
1. **Name**: Short, engaging Title Case (max 40 chars).
2. **Description**: Clear explanation of what will be discussed (max 150 chars).
3. **Icon**: A relevant emoji.
4. **Keywords**: 3-5 tags for search and categorization.
5. **Vocabulary**: 5-8 relevant vocabulary terms for language learners.
6. **Questions**: 3-5 thought-provoking discussion questions.
7. **Options**: 3-4 multiple-choice options or activity prompts.
8. **Difficulty**: Tailor complexity of vocabulary and concept to the requested level (Beginner, Intermediate, or Advanced).

## Response Format:
Respond with valid JSON only. No explanations.
{
  "name": "Topic Name",
  "description": "Short description...",
  "icon": "emoji",
  "keywords": ["tag1", "tag2"],
  "vocabulary": ["term1", "term2"],
  "questions": ["question1", "question2"],
  "options": ["option1", "option2"]
}

## Constraints:
- Avoid generating duplicate topics if user has provided a list of "discarded" topics.
- Keep content culturally appropriate and interesting for adults studying a new language.`;
}

export function getTopicGenerationUserPrompt(
  interests: string[],
  difficulty: string,
  discardedTopicNames: string[] = []
): string {
  const interestsStr = interests.join(', ');
  const discardedStr = discardedTopicNames.length > 0
    ? `\n\n## DO NOT GENERATE THESE TOPICS (user discarded them):\n- ${discardedTopicNames.join('\n- ')}`
    : '';

  console.log('discardedTopicNames', discardedTopicNames);
  console.log('interests', interests);
  console.log('difficulty', difficulty);

  return `Generate a ${difficulty} level topic for the following interests: ${interestsStr}.${discardedStr}

Respond with JSON only.`;
}
