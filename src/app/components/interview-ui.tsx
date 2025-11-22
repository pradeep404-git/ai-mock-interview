"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import WebcamFeed from './webcam-feed';
import QAHistory from './qa-history';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Play, Square, Mic, Bot, Award, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import useLocalStorage from '@/app/hooks/use-local-storage';
import { QAPair } from '@/lib/types';
import { generateInitialQuestion } from '@/ai/flows/generate-initial-question';
import { analyzeUserAnswer } from '@/ai/flows/analyze-user-answer';
import { generateFollowUpQuestion } from '@/ai/flows/generate-follow-up-question';
import { Textarea } from '@/components/ui/textarea';

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const INTERVIEW_LENGTH = 5;

const InterviewUI = () => {
  const [jobTitle, setJobTitle] = useState('');
  const [interviewState, setInterviewState] = useState<'pre-interview' | 'in-progress' | 'finished'>('pre-interview');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [history, setHistory] = useLocalStorage<QAPair[]>('interviewHistory', []);
  const { toast } = useToast();

  const recognitionRef = useRef<any>(null);
  const pauseTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const endInterview = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.abort();
    }
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    setInterviewState('finished');
    setIsListening(false);
    setCurrentQuestion(null);
    setCurrentAnswer('');
    toast({
      title: "Interview Complete!",
      description: `Great job! You've completed the interview.`,
      duration: 5000,
    });
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  }, [toast]);

  const processAnswer = useCallback(async (answer: string, question: string, currentHistory: QAPair[]) => {
    if (!answer.trim()) {
      toast({
        variant: "destructive",
        title: "No Answer Provided",
        description: "Please provide an answer before submitting.",
      });
      return;
    }

    setIsLoading(true);
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }
    
    try {
      const analysis = await analyzeUserAnswer({ answer, question });

      const newHistoryEntry: QAPair = {
        question: question,
        answer: answer,
        correctedAnswer: analysis.correctedAnswer,
        keywords: analysis.keywords,
        scores: analysis.scores,
      };
      const updatedHistory = [...currentHistory, newHistoryEntry];
      setHistory(updatedHistory);
      setCurrentAnswer('');

      if (updatedHistory.length >= INTERVIEW_LENGTH) {
        endInterview();
        return;
      }

      const followUp = await generateFollowUpQuestion({
        previousQuestion: question,
        answer: answer,
        keywords: analysis.keywords,
        questionHistory: updatedHistory.map(h => h.question),
      });

      setCurrentQuestion(followUp.followUpQuestion);
    } catch (error) {
      console.error("AI Error:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not process your answer. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [setHistory, toast, endInterview, isListening]);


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

    recognition.onstart = () => {
      console.log("recognition started");
      setIsListening(true);
    };
    
    recognition.onend = () => {
      console.log("recognition ended");
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      console.error("recognition error:", event);
      if (event?.error && event.error !== 'no-speech' && event.error !== 'aborted') {
        toast({
          variant: "destructive",
          title: "Speech Recognition Error",
          description: event.error,
        });
      }
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript.trim() + ' ';
        }
      }
      
      if (finalTranscript) {
          setCurrentAnswer(prev => (prev.trim() + ' ' + finalTranscript.trim()).trim());
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if(recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, [toast]);

  const toggleRecording = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!recognitionRef.current) {
      toast({ variant: "destructive", title: "Recognizer unavailable", description: "SpeechRecognition not initialized." });
      return;
    }
  
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      console.error("getUserMedia failed:", err);
      toast({
        variant: "destructive",
        title: "Microphone Permission",
        description: "Please allow microphone access in your browser.",
      });
      return;
    }
  
    try {
      recognitionRef.current.start();
    } catch (err: any) {
      console.error("recognition.start error:", err);
      if (err?.name === 'InvalidStateError' || /already/i.test(String(err))) {
        try {
          recognitionRef.current.stop();
          recognitionRef.current.start();
        } catch (e) {
          console.error("restart failed:", e);
          toast({
            variant: "destructive",
            title: "Mic Start Failed",
            description: "Could not start speech recognition. Try again.",
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Mic Start Failed",
          description: String(err),
        });
      }
    }
  };

  const startInterview = async () => {
    if (!jobTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Job Title Required",
        description: "Please enter a job title to start the interview.",
      });
      return;
    }

    try {
        await document.documentElement.requestFullscreen();
    } catch (error) {
        console.warn("Could not enter fullscreen mode:", error);
    }
    
    setHistory([]);
    setCurrentAnswer('');
    setInterviewState('in-progress');
    setIsLoading(true);
    setCurrentQuestion(null);

    try {
      const { question } = await generateInitialQuestion({ jobTitle });
      setCurrentQuestion(question);
    } catch (error) {
      console.error("Error starting interview:", error);
      toast({
        variant: "destructive",
        title: "Failed to Start Interview",
        description: "Could not generate the first question. Please try again.",
      });
      setInterviewState('pre-interview');
    } finally {
      setIsLoading(false);
    }
  };

  const forceEndInterview = () => {
    endInterview();
  }


  const resetInterview = () => {
    setInterviewState('pre-interview');
    setJobTitle('');
    setHistory([]);
    setCurrentAnswer('');
    setCurrentQuestion(null);
    setIsLoading(false);
  };

  const handleSubmitAnswer = () => {
    if (currentQuestion) {
      processAnswer(currentAnswer, currentQuestion, history);
    }
  };


  const renderContent = () => {
    switch (interviewState) {
      case 'pre-interview':
        return (
          <motion.div
            key="pre-interview"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
            className="flex items-center justify-center min-h-screen p-4"
          >
            <Card className="w-full max-w-lg shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center">
                 <div className="flex justify-center mb-4">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1]}}
                    transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
                  >
                    <Bot className="w-16 h-16 text-primary"/>
                  </motion.div>
                </div>
                <CardTitle className="text-3xl font-bold tracking-tight">AI Mock Interview</CardTitle>
                <CardDescription className="text-lg text-muted-foreground mt-2">
                  Hone your skills for your dream job. Enter a role to begin.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 p-8">
                <Input
                  type="text"
                  placeholder="e.g., Senior Frontend Developer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  disabled={isLoading}
                  className="h-14 text-lg text-center"
                />
                <Button
                  onClick={startInterview}
                  disabled={isLoading}
                  className="w-full h-14 text-xl font-semibold"
                  size="lg"
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  ) : (
                    <Play className="mr-2 h-6 w-6" />
                  )}
                  Start Interview
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        );

      case 'in-progress':
        return (
          <motion.div
            key="in-progress"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col md:flex-row h-screen p-4 gap-6"
          >
            <div className="md:w-1/2 flex flex-col gap-6">
              <WebcamFeed />
              <Card className="flex-grow flex flex-col shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Your Answer</CardTitle>
                  <CardDescription>You can type or use the microphone to answer.</CardDescription>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <div className="relative flex-grow">
                    <Textarea
                      placeholder="Your answer..."
                      value={currentAnswer}
                      onChange={(e) => setCurrentAnswer(e.target.value)}
                      className="h-full resize-none pr-12"
                      disabled={isLoading}
                    />
                    <Button
                      size="icon"
                      variant={isListening ? "destructive" : "outline"}
                      onClick={toggleRecording}
                      className="absolute top-2 right-2"
                      disabled={isLoading}
                    >
                      <Mic className="h-5 w-5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="md:w-1/2 flex flex-col">
              <QAHistory history={history} currentQuestion={currentQuestion} isLoading={isLoading} />
                 {!isLoading && currentQuestion && (
                <div className="mt-4 flex justify-center">
                  <Button onClick={handleSubmitAnswer} size="lg" className="h-16 text-xl">
                    <Send className="mr-2 h-6 w-6" />
                    Submit Answer
                  </Button>
                </div>
              )}
            </div>
            <Button
              onClick={forceEndInterview}
              variant="destructive"
              className="fixed bottom-6 right-6 h-16 w-48 rounded-full shadow-lg z-50"
              size="lg"
            >
              <Square className="mr-2 h-6 w-6" />
              Submit Test
            </Button>
          </motion.div>
        );

      case 'finished':
        return (
           <motion.div
            key="finished"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center justify-center min-h-screen p-4 space-y-8"
          >
            <Card className="w-full max-w-2xl text-center shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                 <div className="flex justify-center mb-4">
                   <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    transition={{ type: 'spring', stiffness: 150, delay: 0.2 }}
                  >
                    <Award className="w-20 h-20 text-yellow-500"/>
                  </motion.div>
                </div>
                <CardTitle className="text-4xl font-bold tracking-tight">Interview Complete!</CardTitle>
                <CardDescription className="text-xl text-muted-foreground mt-2">
                  You did a great job. Here's your performance summary.
                </CardDescription>
              </CardHeader>
            </Card>
            <div className="w-full max-w-4xl">
              <QAHistory history={history} currentQuestion={null} isLoading={false} />
            </div>
            <Button onClick={resetInterview} size="lg" className="h-14 text-xl font-semibold">
              Start New Interview
            </Button>
          </motion.div>
        );
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen">
      <AnimatePresence mode="wait">
        {renderContent()}
      </AnimatePresence>
    </div>
  );
};

export default InterviewUI;
