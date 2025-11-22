'use server';

/**
 * @fileOverview Generates a follow-up question based on the user's answer and extracted keywords.
 *
 * - generateFollowUpQuestion - A function that generates a follow-up question.
 * - GenerateFollowUpQuestionInput - The input type for the generateFollowUpQuestion function.
 * - GenerateFollowUpQuestionOutput - The return type for the generateFollowUpQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateFollowUpQuestionInputSchema = z.object({
  answer: z.string().describe('The user\s answer to the previous question.'),
  keywords: z.array(z.string()).describe('Keywords extracted from the user\s answer.'),
  previousQuestion: z.string().describe('The previous question asked to the user.'),
});
export type GenerateFollowUpQuestionInput = z.infer<typeof GenerateFollowUpQuestionInputSchema>;

const GenerateFollowUpQuestionOutputSchema = z.object({
  followUpQuestion: z.string().describe('A relevant follow-up question.'),
});
export type GenerateFollowUpQuestionOutput = z.infer<typeof GenerateFollowUpQuestionOutputSchema>;

export async function generateFollowUpQuestion(input: GenerateFollowUpQuestionInput): Promise<GenerateFollowUpQuestionOutput> {
  return generateFollowUpQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFollowUpQuestionPrompt',
  input: {schema: GenerateFollowUpQuestionInputSchema},
  output: {schema: GenerateFollowUpQuestionOutputSchema},
  prompt: `You are an experienced interviewer. Based on the user's answer to the previous question and the keywords extracted from their answer, generate a relevant follow-up question.

Previous Question: {{{previousQuestion}}}

Answer: {{{answer}}}

Keywords: {{#each keywords}}{{{this}}} {{/each}}

Follow-up Question:`, 
});

const generateFollowUpQuestionFlow = ai.defineFlow(
  {
    name: 'generateFollowUpQuestionFlow',
    inputSchema: GenerateFollowUpQuestionInputSchema,
    outputSchema: GenerateFollowUpQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
