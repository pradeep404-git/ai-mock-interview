"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Mic } from 'lucide-react';

interface AnswerInputBoxProps {
  answer: string;
  onAnswerChange: (answer: string) => void;
  isListening: boolean;
  onMicClick: () => void;
  disabled?: boolean;
}
    
const AnswerInputBox: React.FC<AnswerInputBoxProps> = ({ answer, onAnswerChange, isListening, onMicClick, disabled }) => {
  return (
    <Card className="flex-grow flex flex-col shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Your Answer</CardTitle>
        <CardDescription>You can type or use the microphone to answer.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col">
        <div className="relative flex-grow">
          <Textarea
            placeholder="Your answer..."
            value={answer}
            onChange={(e) => onAnswerChange(e.target.value)}
            className="h-full resize-none pr-12"
            disabled={disabled}
          />
          <Button
            size="icon"
            variant={isListening ? "destructive" : "outline"}
            onClick={onMicClick}
            className="absolute top-2 right-2"
            disabled={disabled}
          >
            <Mic className="h-5 w-5" />
            <span className="sr-only">{isListening ? 'Stop recording' : 'Start recording'}</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AnswerInputBox;
