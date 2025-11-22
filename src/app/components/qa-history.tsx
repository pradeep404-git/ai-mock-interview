"use client";

import { QAPair } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bot, User, Loader2, Wand2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface QAHistoryProps {
  history: QAPair[];
  currentQuestion: string | null;
  isLoading: boolean;
}

const QAHistory: React.FC<QAHistoryProps> = ({ history, currentQuestion, isLoading }) => {
  return (
    <Card className="flex flex-col h-full max-h-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Interview History</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col min-h-0">
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-primary text-primary-foreground p-2 rounded-full">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-primary">Current Question</h3>
          </div>
          {isLoading && !currentQuestion ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating initial question...</span>
            </div>
          ) : (
            <p className="font-medium">{currentQuestion}</p>
          )}
        </div>

        <Separator className="my-2" />

        <ScrollArea className="flex-1 -mr-6 pr-6">
          {history.length === 0 && !isLoading && (
            <div className="text-center text-muted-foreground py-10">
              <p>Your previous questions and answers will appear here.</p>
            </div>
          )}
          <div className="space-y-6">
            {history.map((item, index) => (
              <div key={index} className="space-y-4">
                <div>
                  <div className="flex items-center gap-3 mb-2 text-primary">
                     <div className="bg-primary text-primary-foreground p-2 rounded-full">
                        <Bot className="w-4 h-4" />
                     </div>
                    <p className="font-semibold">{item.question}</p>
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2 text-accent-foreground/80">
                    <div className="bg-accent text-accent-foreground p-2 rounded-full">
                      <User className="w-4 h-4" />
                    </div>
                    <p className="font-semibold">Your Answer</p>
                  </div>
                  <p className="text-muted-foreground pl-10">{item.answer}</p>
                  
                  {item.correctedAnswer && (
                    <div className="mt-3 pl-10">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Wand2 className="w-3.5 h-3.5" />
                            <span className="font-medium">AI Feedback</span>
                        </div>
                        <p className="text-sm bg-secondary/50 p-3 rounded-md border text-secondary-foreground">{item.correctedAnswer}</p>
                    </div>
                  )}

                  {item.keywords && item.keywords.length > 0 && (
                    <div className="mt-3 pl-10">
                      <h4 className="text-sm font-semibold mb-2">Keywords</h4>
                      <div className="flex flex-wrap gap-2">
                        {item.keywords.map((keyword, i) => (
                          <Badge key={i} variant="secondary">{keyword}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && currentQuestion && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>AI is analyzing your answer and preparing the next question...</span>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default QAHistory;
