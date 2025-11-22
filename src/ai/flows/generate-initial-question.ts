'use server';

/**
 * @fileOverview A flow to generate the initial interview question using the Gemini API.
 *
 * - generateInitialQuestion - A function that generates the initial interview question.
 * - GenerateInitialQuestionInput - The input type for the generateInitialQuestion function.
 * - GenerateInitialQuestionOutput - The return type for the generateInitialQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInitialQuestionInputSchema = z.object({
  jobTitle: z.string().describe('The job title for the interview.'),
});
export type GenerateInitialQuestionInput = z.infer<
  typeof GenerateInitialQuestionInputSchema
>;

const GenerateInitialQuestionOutputSchema = z.object({
  question: z.string().describe('The initial interview question.'),
});
export type GenerateInitialQuestionOutput = z.infer<
  typeof GenerateInitialQuestionOutputSchema
>;

export async function generateInitialQuestion(
  input: GenerateInitialQuestionInput
): Promise<GenerateInitialQuestionOutput> {
  return generateInitialQuestionFlow(input);
}

const initialQuestionPrompt = ai.definePrompt({
  name: 'initialQuestionPrompt',
  input: {schema: GenerateInitialQuestionInputSchema},
  output: {schema: GenerateInitialQuestionOutputSchema},
  prompt: `You are an expert interviewer. Generate an initial interview question for a candidate applying for the job title: {{{jobTitle}}}.`,
});

const generateInitialQuestionFlow = ai.defineFlow(
  {
    name: 'generateInitialQuestionFlow',
    inputSchema: GenerateInitialQuestionInputSchema,
    outputSchema: GenerateInitialQuestionOutputSchema,
  },
  async input => {
    const {output} = await initialQuestionPrompt(input);
    return output!;
  }
);
