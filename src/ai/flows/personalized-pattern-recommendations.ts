'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating personalized sewing pattern recommendations.
 *
 * - getPersonalizedPatternRecommendations - A function that handles the generation of personalized pattern recommendations for a given user.
 * - PersonalizedPatternRecommendationsPromptInput - The input type for the recommendation prompt, containing user and pattern data.
 * - PersonalizedPatternRecommendationsOutput - The return type for the getPersonalizedPatternRecommendations function, containing a list of recommended patterns.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Define schemas for mock data for clarity
const ProductSchema = z.object({
  id: z.string().describe('The unique identifier for the product.'),
  title: z.string().describe('The title of the pattern or course.'),
  description: z.string().describe('A brief description of the pattern or course.'),
  category: z.string().describe('The category of the pattern (e.g., skirt, dress, accessories).'),
});

// Input for the recommendation prompt
const PersonalizedPatternRecommendationsInputSchema = z.object({
  userPurchasedPatterns: z.array(ProductSchema).describe('A list of patterns previously purchased by the user.'),
  allAvailablePatternsForRecommendation: z.array(ProductSchema).describe('A filtered list of all available patterns that the user has NOT yet purchased.'),
});
export type PersonalizedPatternRecommendationsPromptInput = z.infer<typeof PersonalizedPatternRecommendationsInputSchema>;


// Output schema for the recommendations
const RecommendedPatternSchema = z.object({
  id: z.string().describe('The ID of the recommended pattern.'),
  title: z.string().describe('The title of the recommended pattern.'),
  description: z.string().describe('A brief description of the recommended pattern.'),
});
const PersonalizedPatternRecommendationsOutputSchema = z.object({
  recommendations: z.array(RecommendedPatternSchema).describe('A list of personalized sewing pattern recommendations.'),
});
export type PersonalizedPatternRecommendationsOutput = z.infer<typeof PersonalizedPatternRecommendationsOutputSchema>;

// Mock Data - In a real application, this would come from Firebase Firestore
const MOCK_ALL_PATTERNS = [
  { id: 'pat-001', title: 'Classic A-line Skirt', category: 'skirt', description: 'A timeless A-line skirt pattern suitable for beginners.' },
  { id: 'pat-002', title: 'Elegant Evening Gown', category: 'dress', description: 'Complex pattern for an elegant evening gown, intermediate to advanced.' },
  { id: 'pat-003', title: 'Childrens Romper', category: 'kids', description: 'Easy to sew romper for children, great for gifts.' },
  { id: 'pat-004', title: 'Mens Button-Up Shirt', category: 'shirt', description: 'Intermediate level pattern for a classic men\'s shirt.' },
  { id: 'pat-005', title: 'Summer Maxi Dress', category: 'dress', description: 'Flowy maxi dress pattern perfect for summer, beginner-friendly.' },
  { id: 'pat-006', title: 'Quilted Tote Bag', category: 'accessories', description: 'Learn quilting techniques with this stylish tote bag pattern.' },
  { id: 'pat-007', title: 'Pet Bandana', category: 'pets', description: 'Quick and fun project to make bandanas for your furry friends.' },
  { id: 'pat-008', title: 'Cropped Jacket', category: 'jacket', description: 'Trendy cropped jacket pattern for a chic look, intermediate level.' },
  { id: 'pat-009', title: 'Beginner T-Shirt', category: 'shirt', description: 'Super easy t-shirt pattern for absolute beginners.' },
  { id: 'pat-010', title: 'Advanced Tailored Blazer', category: 'jacket', description: 'Master tailoring with this challenging blazer pattern.' },
];

const MOCK_USER_PURCHASES = {
  'user-123': [MOCK_ALL_PATTERNS[0], MOCK_ALL_PATTERNS[3]], // User 123 bought A-line skirt and Mens Shirt
  'user-456': [MOCK_ALL_PATTERNS[1], MOCK_ALL_PATTERNS[5], MOCK_ALL_PATTERNS[8]], // User 456 bought Evening Gown, Tote Bag, Beginner T-Shirt
  'user-789': [], // New user with no purchases
};

// Mock service functions to simulate fetching data from Firestore
async function getMockUserPurchases(userId: string): Promise<z.infer<typeof ProductSchema>[]> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return MOCK_USER_PURCHASES[userId] || [];
}

async function getMockAllAvailablePatterns(): Promise<z.infer<typeof ProductSchema>[]> {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 100));
  return MOCK_ALL_PATTERNS;
}

// Define the prompt for pattern recommendations
const recommendPatternsPrompt = ai.definePrompt({
  name: 'recommendPatternsPrompt',
  input: { schema: PersonalizedPatternRecommendationsInputSchema },
  output: { schema: PersonalizedPatternRecommendationsOutputSchema },
  prompt: `You are an expert sewing pattern recommender for "Costuras Anabel". Your goal is to suggest personalized sewing patterns to a user based on their past purchases.

Analyze the user's purchased patterns and identify potential interests, categories, and implied skill levels.
Then, recommend 3 to 5 new patterns from the 'allAvailablePatternsForRecommendation' list that are likely to appeal to the user and match their interests or skill level. Avoid recommending patterns that are too basic if their past purchases indicate a higher skill level, and vice-versa. If no past purchases are available, recommend popular or beginner-friendly options from the list.

User's purchased patterns:
{{#if userPurchasedPatterns.length}}
  {{#each userPurchasedPatterns}}
    - ID: {{{id}}}, Title: {{{title}}}, Category: {{{category}}}, Description: {{{description}}}
  {{/each}}
{{else}}
  No past purchases found for this user.
{{/if}}

Available patterns for recommendation (user has NOT purchased these yet):
{{#each allAvailablePatternsForRecommendation}}
  - ID: {{{id}}}, Title: {{{title}}}, Category: {{{category}}}, Description: {{{description}}}
{{/each}}

Based on the above information, provide a list of 3-5 personalized pattern recommendations. For each recommendation, include its ID, title, and a brief description. Ensure that recommended patterns are ONLY from the 'allAvailablePatternsForRecommendation' list provided.
`,
});

// Define the Genkit flow
const personalizedPatternRecommendationsFlow = ai.defineFlow(
  {
    name: 'personalizedPatternRecommendationsFlow',
    inputSchema: z.object({ userId: z.string().describe('The ID of the user for whom to generate recommendations.') }),
    outputSchema: PersonalizedPatternRecommendationsOutputSchema,
  },
  async (input) => {
    // Fetch user's purchased patterns using the mock service
    const userPurchasedPatterns = await getMockUserPurchases(input.userId);

    // Fetch all available patterns using the mock service
    const allAvailablePatterns = await getMockAllAvailablePatterns();

    // Filter out patterns already purchased by the user
    const purchasedPatternIds = new Set(userPurchasedPatterns.map(p => p.id));
    const allAvailablePatternsForRecommendation = allAvailablePatterns.filter(p => !purchasedPatternIds.has(p.id));

    // Construct the input for the prompt
    const promptInput: PersonalizedPatternRecommendationsPromptInput = {
      userPurchasedPatterns: userPurchasedPatterns,
      allAvailablePatternsForRecommendation: allAvailablePatternsForRecommendation,
    };

    // Call the prompt to get recommendations
    const { output } = await recommendPatternsPrompt(promptInput);

    // Ensure the output is not null and return it
    if (!output) {
      throw new Error('No recommendations generated by the AI.');
    }
    return output;
  }
);

// Exported wrapper function to call the flow
export async function getPersonalizedPatternRecommendations(userId: string): Promise<PersonalizedPatternRecommendationsOutput> {
  return personalizedPatternRecommendationsFlow({ userId });
}
