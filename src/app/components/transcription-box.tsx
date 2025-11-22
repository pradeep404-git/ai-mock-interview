"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic } from 'lucide-react';

interface TranscriptionBoxProps {
  transcript: string;
    isListening: boolean;
    }
    
    const TranscriptionBox: React.FC<TranscriptionBoxProps> = ({ transcript, isListening }) => {
      return (
          <Card className="flex-grow flex flex-col shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg font-semibold">Live Transcription</CardTitle>
                                <div className={`flex items-center gap-2 transition-opacity ${isListening ? 'opacity-100' : 'opacity-50'}`}>
                                          <span className="text-sm font-medium text-muted-foreground">{isListening ? 'Listening...' : 'Paused'}</span>
                                                    <div className="relative flex h-3 w-3">
                                                                {isListening && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>}
                                                                            <span className={`relative inline-flex rounded-full h-3 w-3 ${isListening ? 'bg-destructive' : 'bg-muted'}`}></span>
                                                                                      </div>
                                                                                              </div>
                                                                                                    </CardHeader>
                                                                                                          <CardContent className="flex-grow overflow-y-auto">
                                                                                                                  <p className="text-muted-foreground min-h-[50px]">
                                                                                                                            {transcript || "Your transcribed answer will appear here..."}
                                                                                                                                    </p>
                                                                                                                                          </CardContent>
                                                                                                                                              </Card>
                                                                                                                                                );
                                                                                                                                                };
                                                                                                                                                
                                                                                                                                                export default TranscriptionBox;
                                                                                                                                                