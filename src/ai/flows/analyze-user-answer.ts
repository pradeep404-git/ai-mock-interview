'use server';

/**
 * @fileOverview A flow for analyzing user answers using the Gemini API to provide grammar correction, extract keywords, and score the answer.
 *
 * - analyzeUserAnswer - A function that handles the analysis of user answers.
 * - AnalyzeUserAnswerInput - The input type for the analyzeUserAnswer function.
 * - AnalyzeUserAnswerOutput - The return type for the analyzeUserAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserAnswerInputSchema = z.object({
  question: z.string().describe('The interview question that was asked.'),
  answer: z.string().describe('The user-provided answer to analyze.'),
});
export type AnalyzeUserAnswerInput = z.infer<typeof AnalyzeUserAnswerInputSchema>;

const ScoreSchema = z.object({
  grammar: z.number().min(0).max(10).describe('Score for grammar and language usage, from 0 to 10.'),
  relevance: z.number().min(0).max(10).describe('Score for how relevant the answer is to the question, from 0 to 10.'),
  technical: z.number().min(0).max(10).describe('Score for technical knowledge demonstrated in the answer, from 0 to 10. If not a technical question, base on clarity and structure.'),
});

const AnalyzeUserAnswerOutputSchema = z.object({
  correctedAnswer: z.string().describe('The grammar-corrected version of the answer.'),
  keywords: z.array(z.string()).describe('Keywords extracted from the answer.'),
  scores: ScoreSchema.describe('Scores for the answer based on different criteria.'),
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

  Evaluate the user's answer based on the question asked.
  
  Provide:
  1. A grammar-corrected version of the answer.
  2. Keywords extracted from the answer. If no relevant keywords are found that would add value for a follow-up, return an empty array.
  3. A score out of 10 for each of the following:
     - grammar: Assess language proficiency, sentence structure, and clarity.
     - relevance: How well the answer addresses the specific question asked.
     - technical: The depth and accuracy of technical knowledge. For non-technical questions, evaluate the structure and coherence of the response.

  Question: {{{question}}}
  Answer: {{{answer}}}
  
  Output the result in JSON format according to the schema.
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
