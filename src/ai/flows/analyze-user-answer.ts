'use server';

/**
 * @fileOverview A flow for analyzing user answers using the Gemini API to provide grammar correction and extract keywords.
 *
 * - analyzeUserAnswer - A function that handles the analysis of user answers.
 * - AnalyzeUserAnswerInput - The input type for the analyzeUserAnswer function.
 * - AnalyzeUserAnswerOutput - The return type for the analyzeUserAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserAnswerInputSchema = z.object({
  answer: z.string().describe('The user-provided answer to analyze.'),
});
export type AnalyzeUserAnswerInput = z.infer<typeof AnalyzeUserAnswerInputSchema>;

const AnalyzeUserAnswerOutputSchema = z.object({
  correctedAnswer: z.string().describe('The grammar-corrected version of the answer.'),
  keywords: z.array(z.string()).describe('Keywords extracted from the answer.'),
});
export type AnalyzeUserAnswerOutput = z.infer<typeof AnalyzeUserAnswerOutputSchema>;

export async function analyzeUserAnswer(input: AnalyzeUserAnswerInput): Promise<AnalyzeUserAnswerOutput> {
  return analyzeUserAnswerFlow(input);
}

const analyzeUserAnswerPrompt = ai.definePrompt({
  name: 'analyzeUserAnswerPrompt',
  input: {schema: AnalyzeUserAnswerInputSchema},
  output: {schema: AnalyzeUserAnswerOutputSchema},
  prompt: `You are an AI assistant that analyzes user answers to interview questions.

  Provide a grammar-corrected version of the answer and extract keywords from it.
  Make a determination of whether the keywords would add value to a follow-up question. If not, do not return the keywords.

  Answer: {{{answer}}}
  
  Output the answer in JSON format according to the schema.
  `,
});

const analyzeUserAnswerFlow = ai.defineFlow(
  {
    name: 'analyzeUserAnswerFlow',
    inputSchema: AnalyzeUserAnswerInputSchema,
    outputSchema: AnalyzeUserAnswerOutputSchema,
  },
  async input => {
    const {output} = await analyzeUserAnswerPrompt(input);
    return output!;
  }
);
