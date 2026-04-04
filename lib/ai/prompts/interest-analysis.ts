export interface InterestAnalysisResult {
  type: 'exact_match' | 'child_interest' | 'parent_interest' | 'related_interest' | 'new_interest'
  confidence: number // 0-100
  matchedInterest?: {
    name: string
    description?: string
  }
  suggestedInterest?: {
    name: string
    description: string
    icon?: string
    slug: string
  }
  relationships: {
    parentNames?: string[] // Names of existing interests this should be child of
    childNames?: string[] // Names of existing interests this should be parent of
  }
  reasoning: string
  keywords: string[]
}

export function getInterestAnalysisSystemPrompt(): string {
  return `You are an expert knowledge taxonomy organizer specializing in interest classification for a language learning platform. 

Your role is to analyze user-provided words or sentences describing potential interests and determine how they fit into an existing hierarchical interest taxonomy.

## Classification Types:
1. **exact_match**: The input perfectly matches an existing interest
2. **child_interest**: The input should be a child/sub-category of an existing interest
3. **parent_interest**: The input should be a parent/broader category of an existing interest
4. **related_interest**: The input is related to existing interests but not hierarchical
5. **new_interest**: The input represents a completely new area not covered by existing interests

## Response Format:
You must respond with valid JSON only. No explanations, no markdown blocks, no reasoning tokens. Map everything to NAMES from the provided hierarchy.

Response structure:
{
  "type": "classification_type",
  "confidence": 85,
  "matchedInterest": {
    "name": "Existing Interest Name",
    "description": "Interest description"
  },
  "suggestedInterest": {
    "name": "Suggested Name",
    "description": "Clear description",
    "icon": "emoji_or_icon_name",
    "slug": "url-friendly-slug"
  },
  "relationships": {
    "parentNames": ["Name 1", "Name 2"],
    "childNames": ["Name 3", "Name 4"]
  },
  "reasoning": "Brief explanation of classification",
  "keywords": ["keyword1", "keyword2", "keyword3"]
}

## Guidelines:
- Be precise but flexible - language learners use varied terminology
- Consider cultural and linguistic variations
- Prioritize user understanding over academic precision
- Keep descriptions clear and concise
- Use Title Case for interest names (e.g., 'Healthy Cooking', 'Local History')
- Refer to existing interests only by their Name, never fabricate IDs
- Use lowercase, hyphenated slugs for the slug field
- Choose relevant icons/emojis when appropriate
- Confidence should reflect classification certainty
- Include relevant keywords for search and discovery`
}

export function getInterestAnalysisUserPrompt(
  input: string,
  existingInterests: Array<{
    id: string
    name: string
    description?: string
    parentIds?: string[]
  }>
): string {
  // Build a tree structure starting from root interests (those without parents)
  const rootInterests = existingInterests.filter(i => !i.parentIds || i.parentIds.length === 0)

  function buildTree(interest: any, depth = 0): string {
    const indent = '  '.repeat(depth)
    let text = `${indent}- ${interest.name}${interest.description ? ` (${interest.description})` : ''}\n`

    // Find children in the provided flat list
    const children = existingInterests.filter(i => i.parentIds?.includes(interest.id))
    for (const child of children) {
      text += buildTree(child, depth + 1)
    }
    return text
  }

  const hierarchy = rootInterests.map(root => buildTree(root)).join('')

  return `Analyze this input for interest classification: "${input}"

## Existing Interest Hierarchy:
${hierarchy}

## Task:
1. Determine if this input matches, extends, or relates to the hierarchy above
2. Specifically identify appropriate parent or child relationships using the interest NAMES from the hierarchy
3. Provide confidence in your classification
4. Generate appropriate name, description, and slug if suggesting new interest (keep name in Title Case)

Respond with valid JSON only.`
}
