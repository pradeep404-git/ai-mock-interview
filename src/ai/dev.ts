import { config } from 'dotenv';
config();

import '@/ai/flows/generate-initial-question.ts';
import '@/ai/flows/analyze-user-answer.ts';
import '@/ai/flows/generate-follow-up-question.ts';