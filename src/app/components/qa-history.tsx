"use client";

import { QAPair, Score } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Loader2, Wand2, HelpCircle, Star, GraduationCap, Target } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { motion } from 'framer-motion';
import { Progress } from "@/components/ui/progress"


interface QAHistoryProps {
  history: QAPair[];
  currentQuestion: string | null;
  isLoading: boolean;
}

const INTERVIEW_LENGTH = 5;

const ScoreDisplay = ({ score, label, icon }: { score: number; label: string; icon: React.ReactNode }) => (
  <div className="flex items-center gap-2">
    {icon}
    <div className="flex-1">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <span className="text-xs font-bold">{score}/10</span>
      </div>
      <Progress value={score * 10} className="h-2" />
    </div>
  </div>
);

const AverageScoreDisplay = ({ history }: { history: QAPair[] }) => {
  if (history.length === 0) return null;

  const totalScores = history.reduce((acc, item) => {
    acc.grammar += item.scores.grammar;
    acc.relevance += item.scores.relevance;
    acc.technical += item.scores.technical;
    return acc;
  }, { grammar: 0, relevance: 0, technical: 0 });

  const avgGrammar = totalScores.grammar / history.length;
  const avgRelevance = totalScores.relevance / history.length;
  const avgTechnical = totalScores.technical / history.length;
  const overallAvg = (avgGrammar + avgRelevance + avgTechnical) / 3;

  return (
    <Card className="bg-primary/5 border-primary/10">
      <CardHeader>
        <CardTitle className="text-lg">Overall Performance</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-center justify-center">
             <div className="text-3xl font-bold text-primary">
               {overallAvg.toFixed(1)}
             </div>
             <div className="text-xs text-muted-foreground">Overall</div>
          </div>
          <div className="flex-1 space-y-3">
              <ScoreDisplay score={avgGrammar} label="Grammar" icon={<Wand2 className="w-4 h-4 text-purple-500" />} />
              <ScoreDisplay score={avgRelevance} label="Relevance" icon={<Target className="w-4 h-4 text-blue-500" />} />
              <ScoreDisplay score={avgTechnical} label="Technical" icon={<GraduationCap className="w-4 h-4 text-green-500" />} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const QAHistory: React.FC<QAHistoryProps> = ({ history, currentQuestion, isLoading }) => {
  const isFinished = !currentQuestion && !isLoading && history.length > 0;
  return (
    <Card className="flex flex-col h-full max-h-full shadow-lg border-0">
      <CardHeader>
        <CardTitle className="text-xl font-bold tracking-tight">
          {isFinished ? 'Interview Results' : 'Interview Progress'}
        </CardTitle>
        <CardDescription>
          {isFinished ? 'Here is a summary of your performance.' : 'Review your answers and the AI\'s feedback.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        {!isFinished && currentQuestion && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-4"
          >
            <div className="flex items-start gap-3 mb-2">
              <div className="bg-primary text-primary-foreground p-2 rounded-full mt-1">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">Current Question ({history.length + 1}/{INTERVIEW_LENGTH})</h3>
                <p className="font-medium text-lg">{currentQuestion}</p>
              </div>
            </div>
          </motion.div>
        )}

        {isFinished && <AverageScoreDisplay history={history} />}

        {(history.length > 0) && <Separator className="my-4" />}

        <ScrollArea className="flex-1 -mr-6 pr-6">
          {history.length === 0 && !isLoading && !currentQuestion && (
            <div className="text-center text-muted-foreground py-10">
              <p>Your previous questions and answers will appear here.</p>
            </div>
          )}
          <div className="space-y-8">
            {history.map((item, index) => (
              <motion.div
                key={index}
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <div>
                  <div className="flex items-start gap-3 mb-2 text-primary">
                     <div className="bg-primary text-primary-foreground p-2 rounded-full">
                        <Bot className="w-5 h-5" />
                     </div>
                     <div>
                        <p className="font-semibold">Question {index + 1}</p>
                        <p className="font-medium">{item.question}</p>
                     </div>
                  </div>
                </div>
                <div>
                  <div className="flex items-start gap-3 mb-2 text-accent-foreground/80">
                    <div className="bg-accent text-accent-foreground p-2 rounded-full">
                      <User className="w-5 h-5" />
                    </div>
                     <div>
                        <p className="font-semibold">Your Answer</p>
                        <p className="text-muted-foreground">{item.answer}</p>
                     </div>
                  </div>

                  {item.scores && (
                     <div className="mt-4 pl-12 space-y-3">
                         <ScoreDisplay score={item.scores.grammar} label="Grammar" icon={<Wand2 className="w-4 h-4 text-purple-500" />} />
                         <ScoreDisplay score={item.scores.relevance} label="Relevance" icon={<Target className="w-4 h-4 text-blue-500" />} />
                         <ScoreDisplay score={item.scores.technical} label="Technical" icon={<GraduationCap className="w-4 h-4 text-green-500" />} />
                     </div>
                  )}

                  {item.correctedAnswer && (
                    <div className="mt-3 pl-12">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Wand2 className="w-4 h-4 text-purple-500" />
                            <span className="font-medium">AI Feedback & Correction</span>
                        </div>
                        <p className="text-sm bg-purple-50 p-3 rounded-md border border-purple-100 text-purple-900">{item.correctedAnswer}</p>
                    </div>
                  )}

                  {item.keywords && item.keywords.length > 0 && (
                    <div className="mt-4 pl-12">
                      <h4 className="text-sm font-semibold mb-2">Extracted Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {item.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary">{keyword}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {index < history.length -1 && <Separator/>}
              </motion.div>
            ))}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-3 text-muted-foreground py-6"
              >
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-lg">AI is thinking...</span>
              </motion.div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default QAHistory;
