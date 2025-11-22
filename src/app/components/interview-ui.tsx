"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import WebcamFeed from './webcam-feed';
import TranscriptionBox from './transcription-box';
import QAHistory from './qa-history';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Play, Square, AlertCircle, Mic, Bot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/app/hooks/use-local-storage';
import { QAPair } from '@/lib/types';
import { generateInitialQuestion } from '@/ai/flows/generate-initial-question';
import { analyzeUserAnswer } from '@/ai/flows/analyze-user-answer';
import { generateFollowUpQuestion } from '@/ai/flows/generate-follow-up-question';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const InterviewUI = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [interviewActive, setInterviewActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [transcript, setTranscript] = useState('');
  const [history, setHistory] = useLocalStorage<QAPair[]>('interviewHistory', []);
  const { toast } = useToast();

  const recognitionRef = useRef<any>(null);
  const pauseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleSpeechPause = useCallback(async () => {
    if (!transcript.trim()) return;
    
    setIsListening(false);
    setIsLoading(true);

    try {
      const analysis = await analyzeUserAnswer({ answer: transcript });
      
      const newHistoryEntry: QAPair = {
        question: currentQuestion!,
        answer: transcript,
        correctedAnswer: analysis.correctedAnswer,
        keywords: analysis.keywords,
      };
      setHistory(prev => [...prev, newHistoryEntry]);

      const followUp = await generateFollowUpQuestion({
        previousQuestion: currentQuestion!,
        answer: transcript,
        keywords: analysis.keywords,
      });

      setCurrentQuestion(followUp.followUpQuestion);
      setTranscript('');

    } catch (error) {
      console.error("AI Error:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not process your answer. Please try again.",
      });
      // Allow user to retry
    } finally {
      setIsLoading(false);
      if (interviewActive) {
        recognitionRef.current?.start();
      }
    }
  }, [transcript, currentQuestion, setHistory, toast, interviewActive]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        variant: "destructive",
        title: "Browser Not Supported",
        description: "Speech recognition is not supported in this browser. Please use Chrome or Edge.",
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
        setIsListening(false);
        // If the interview is still active, it might have been an automatic timeout.
        // We let the pause handler decide if it should restart.
    };
    recognition.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      toast({
        variant: "destructive",
        title: "Speech Recognition Error",
        description: event.error,
      });
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      setTranscript(prev => prev + finalTranscript);
      // For live feedback, you might want a separate state for interim results
      // but for simplicity, we focus on the final transcript pause.
      
      if (pauseTimeoutRef.current) {
        clearTimeout(pauseTimeoutRef.current);
      }
      pauseTimeoutRef.current = setTimeout(() => {
        handleSpeechPause();
      }, 1500);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      if (pauseTimeoutRef.current) {
        clearTimeout(pauseTimeoutRef.current);
      }
    };
  }, [toast, handleSpeechPause]);

  const startInterview = async () => {
    if (!jobTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Job Title Required",
        description: "Please enter a job title to start the interview.",
      });
      return;
    }
    setHistory([]);
    setInterviewActive(true);
    setIsLoading(true);
    setCurrentQuestion(null);

    try {
      const { question } = await generateInitialQuestion({ jobTitle });
      setCurrentQuestion(question);
      recognitionRef.current?.start();
    } catch (error) {
      console.error("Error starting interview:", error);
      toast({
        variant: "destructive",
        title: "Failed to Start Interview",
        description: "Could not generate the first question. Please check your API key and try again.",
      });
      setInterviewActive(false);
    } finally {
      setIsLoading(false);
    }
  };

  const endInterview = () => {
    setInterviewActive(false);
    recognitionRef.current?.stop();
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    setCurrentQuestion(null);
    setTranscript('');
    setJobTitle('');
    toast({ title: "Interview Ended", description: "Your interview history is saved." });
  };
  
  if (!interviewActive) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Bot className="w-12 h-12 text-primary"/>
            </div>
            <CardTitle className="text-center text-2xl font-bold">AI Mock Interview</CardTitle>
            <CardDescription className="text-center">
              Prepare for your next interview. Enter a job title to begin.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="text"
              placeholder="e.g., Senior Frontend Developer"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              disabled={isLoading}
              className="h-12 text-base"
            />
            <Button
              onClick={startInterview}
              disabled={isLoading}
              className="w-full h-12 text-lg"
              size="lg"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Play className="mr-2 h-5 w-5" />
              )}
              Start Interview
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-screen p-4 gap-4">
      <div className="md:w-1/2 flex flex-col gap-4">
        <WebcamFeed />
        <TranscriptionBox transcript={transcript} isListening={isListening} />
      </div>
      <div className="md:w-1/2 flex flex-col">
        <QAHistory history={history} currentQuestion={currentQuestion} isLoading={isLoading} />
      </div>
      <Button
        onClick={endInterview}
        variant="destructive"
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        aria-label="End Interview"
      >
        <Square className="h-6 w-6" />
      </Button>
    </div>
  );
};

export default InterviewUI;
