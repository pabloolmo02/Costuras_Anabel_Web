'use server';
/**
 * @fileOverview A Genkit flow for generating a descriptive product description for a sewing pattern.
 *
 * - generatePatternDescription - A function that handles the pattern description generation process.
 * - GeneratePatternDescriptionInput - The input type for the generatePatternDescription function.
 * - GeneratePatternDescriptionOutput - The return type for the generatePatternDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePatternDescriptionInputSchema = z.object({
  patternType: z.string().describe('The type of sewing pattern (e.g., dress, skirt, top).'),
  difficulty: z.string().describe('The difficulty level of the pattern (e.g., beginner, intermediate, advanced).'),
  style: z.string().describe('The style of the pattern (e.g., vintage, modern, bohemian).'),
  occasion: z.string().optional().describe('Optional: The occasion for which the garment is suitable (e.g., casual, formal, party).'),
});
export type GeneratePatternDescriptionInput = z.infer<typeof GeneratePatternDescriptionInputSchema>;

const GeneratePatternDescriptionOutputSchema = z.object({
  description: z.string().describe('A marketing-friendly product description for the sewing pattern.'),
});
export type GeneratePatternDescriptionOutput = z.infer<typeof GeneratePatternDescriptionOutputSchema>;

export async function generatePatternDescription(input: GeneratePatternDescriptionInput): Promise<GeneratePatternDescriptionOutput> {
  return generatePatternDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePatternDescriptionPrompt',
  input: {schema: GeneratePatternDescriptionInputSchema},
  output: {schema: GeneratePatternDescriptionOutputSchema},
  prompt: `You are a creative marketing copywriter for "Costuras Anabel", a sewing and patterns business with a "Coquette" aesthetic. Your goal is to write an engaging and detailed product description for a new sewing pattern.

The description should be feminine, artisanal, clean, welcoming, and highlight the unique aspects of the pattern.

Use the following details to craft the description:

Pattern Type: {{{patternType}}}
Difficulty: {{{difficulty}}}
Style: {{{style}}}
{{#if occasion}}
Occasion: {{{occasion}}}
{{/if}}

Focus on evoking emotions, highlighting benefits for the sewer, and making the pattern sound irresistible. Ensure the tone aligns with Costuras Anabel's brand identity. Start with a catchy title or opening line.`,
});

const generatePatternDescriptionFlow = ai.defineFlow(
  {
    name: 'generatePatternDescriptionFlow',
    inputSchema: GeneratePatternDescriptionInputSchema,
    outputSchema: GeneratePatternDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
