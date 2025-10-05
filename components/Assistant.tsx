
import React, { useState, useEffect } from 'react';
import { WeatherData } from '../types';
import { getAssistantResponse } from '../services/geminiService';
import { SparkleIcon } from './icons/SparkleIcon';
import { BotIcon } from './icons/BotIcon';
import { SpeakerIcon } from './icons/SpeakerIcon';
import { SpeakerOffIcon } from './icons/SpeakerOffIcon';

interface AssistantProps {
  weatherData: WeatherData;
  location: string;
  date: string;
}

export const Assistant: React.FC<AssistantProps> = ({ weatherData, location, date }) => {
  const [question, setQuestion] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [isAssistantLoading, setIsAssistantLoading] = useState<boolean>(false);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const speak = (text: string) => {
    if (isMuted || !('speechSynthesis' in window) || !text) {
      return;
    }
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechSynthesis.speak(utterance);
  };

  const toggleMute = () => {
    const newMutedState = !isMuted;
    setIsMuted(newMutedState);
    if (newMutedState && 'speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  useEffect(() => {
    if (answer) {
      speak(answer);
    }
    return () => {
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
    };
  }, [answer]);

  const handleQuestionSubmit = async (currentQuestion: string) => {
    if (!currentQuestion) return;
    setIsAssistantLoading(true);
    setAssistantError(null);
    setAnswer('');
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }

    try {
      const result = await getAssistantResponse(currentQuestion, weatherData, location, date);
      setAnswer(result);
    } catch (err) {
      console.error(err);
      setAssistantError("Sorry, the assistant is currently unavailable. Please try again later.");
    } finally {
      setIsAssistantLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleQuestionSubmit(question);
  };
  
  const handleQuickQuestion = (quickQuestion: string) => {
    setQuestion(quickQuestion);
    handleQuestionSubmit(quickQuestion);
  }

  const quickQuestions = [
    "Is this good weather for a picnic?",
    "What kind of clothes should I wear?",
    "Should I bring an umbrella?",
    "Will it be too windy for large parade floats?"
  ];

  return (
    <div className="lg:col-span-2 bg-blue-900/40 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-blue-800 animate-fade-in">
        <div className="flex justify-center items-center gap-3 mb-4">
            <h3 className="font-bold text-xl text-gray-200 flex items-center justify-center gap-2">
                <SparkleIcon className="text-red-500" />
                <span>Ask the AI Assistant</span>
            </h3>
            <button
                onClick={toggleMute}
                className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-700 transition"
                aria-label={isMuted ? 'Unmute assistant' : 'Mute assistant'}
            >
                {isMuted ? <SpeakerOffIcon /> : <SpeakerIcon />}
            </button>
        </div>
        <div className="flex flex-wrap gap-2 mb-4 justify-center">
            {quickQuestions.map(q => (
                <button 
                    key={q}
                    onClick={() => handleQuickQuestion(q)}
                    disabled={isAssistantLoading}
                    className="px-3 py-1 bg-blue-800/50 text-sky-300 rounded-full text-sm hover:bg-blue-700/50 transition disabled:opacity-50"
                >
                    {q}
                </button>
            ))}
        </div>
        <form onSubmit={handleFormSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a follow-up question..."
                className="flex-grow w-full px-4 py-2 bg-gray-800/50 text-white border border-blue-800 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition"
                required
                aria-label="Ask a follow-up question"
            />
            <button
                type="submit"
                disabled={isAssistantLoading}
                className="w-full sm:w-auto bg-gradient-to-r from-sky-600 to-blue-700 text-white font-bold py-2 px-6 rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
                {isAssistantLoading ? 'Thinking...' : 'Ask'}
            </button>
        </form>

        {isAssistantLoading && (
             <div className="mt-6 flex items-center justify-center gap-3 text-gray-300" aria-live="polite">
                <div className="flex-shrink-0 w-8 h-8 bg-blue-800/50 rounded-full flex items-center justify-center">
                    <BotIcon className="w-5 h-5 text-sky-400 animate-pulse" />
                </div>
                <p>Assistant is thinking...</p>
            </div>
        )}

        {assistantError && (
            <div className="mt-4 text-center bg-red-900/50 border border-red-500 text-red-200 px-4 py-3 rounded-lg" role="alert">
                {assistantError}
            </div>
        )}

        {answer && (
            <div className="mt-6 flex items-start gap-4" aria-live="polite">
                <div className={`flex-shrink-0 w-10 h-10 bg-blue-800/50 rounded-full flex items-center justify-center border-2 border-gray-900 shadow transition-transform duration-300 ${isSpeaking ? 'animate-talk' : ''}`}>
                    <BotIcon className="w-6 h-6 text-sky-400" />
                </div>
                <div className="flex-grow bg-gray-800 py-4 pl-4 pr-12 rounded-lg border border-blue-700 text-gray-200 relative">
                    <p>{answer}</p>
                    <button
                      onClick={() => speak(answer)}
                      className="absolute top-2 right-2 text-sky-400 hover:text-sky-200 p-1 rounded-full hover:bg-gray-700 transition"
                      aria-label="Read answer aloud"
                    >
                      <SpeakerIcon />
                    </button>
                </div>
            </div>
        )}
    </div>
  );
};
