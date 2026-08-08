import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, BookOpen, Lightbulb } from 'lucide-react';

interface AITutorModalProps {
  hinglishMode: boolean;
}

interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

export const AITutorModal: React.FC<AITutorModalProps> = ({ hinglishMode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'ai',
      text: hinglishMode
        ? 'Namaste! Main aapka AI Chemistry Professor hoon! Aap Chemistry ka koi bhi sawaal, equation balancing, reaction logic, ya lab query pooch sakte hain!'
        : 'Hello! I am your AI Chemistry Professor. Ask me any chemistry question, equation balancing, reaction mechanism, or lab safety question!',
    },
  ]);
  const [inputQuery, setInputQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const sampleQuestions = [
    hinglishMode ? 'Sodium paani me daalne par kyu dhamaaka karta hai?' : 'Why does Sodium explode in water?',
    hinglishMode ? 'Redox reactions kya hoti hain?' : 'What are Redox reactions?',
    hinglishMode ? 'KMnO4 ka oxidation number kaise nikaalein?' : 'How to find oxidation state in KMnO4?',
    hinglishMode ? 'Golden Rain reaction me konsa precipitate banta hai?' : 'What is the chemistry behind Golden Rain?',
  ];

  const handleSendQuery = async (queryText?: string) => {
    const query = queryText || inputQuery;
    if (!query.trim() || isLoading) return;

    // Add User Message
    const updatedMsgs: ChatMessage[] = [...messages, { sender: 'user', text: query }];
    setMessages(updatedMsgs);
    setInputQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          language: hinglishMode ? 'hinglish' : 'english',
        }),
      });

      const data = await res.json();
      setMessages([
        ...updatedMsgs,
        {
          sender: 'ai',
          text: data.answer || (hinglishMode ? 'Aapka jawaab mil gaya hai.' : 'Here is your chemistry explanation.'),
        },
      ]);
    } catch (err) {
      setMessages([
        ...updatedMsgs,
        {
          sender: 'ai',
          text: hinglishMode
            ? 'Kshama karein, server se connect karne me dikkat aayi. Kripya dhyan dein ki Gemini API key active hai.'
            : 'Sorry, failed to connect to AI server. Please check your Gemini API key.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col h-[520px]">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <span>{hinglishMode ? 'AI Chemistry Professor' : 'AI Chemistry Tutor'}</span>
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded-full font-semibold">
                Powered by Gemini 3.6 Flash
              </span>
            </h2>
            <p className="text-[11px] text-slate-400">
              {hinglishMode ? 'Aapke sabhi rasayanik sawaalo ka sahyog' : 'Instant AI explanations for reactions & formulas'}
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none mb-2">
        <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
        {sampleQuestions.map((sq, i) => (
          <button
            key={i}
            onClick={() => handleSendQuery(sq)}
            className="px-3 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-[11px] text-slate-300 whitespace-nowrap transition-all"
          >
            {sq}
          </button>
        ))}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex items-start space-x-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.sender === 'ai' && (
              <div className="w-7 h-7 rounded-lg bg-purple-900 border border-purple-700 flex items-center justify-center text-purple-200 text-xs font-bold shrink-0">
                AI
              </div>
            )}

            <div
              className={`p-3.5 rounded-2xl text-xs max-w-[85%] leading-relaxed whitespace-pre-wrap ${
                m.sender === 'user'
                  ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                  : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
              }`}
            >
              {m.text}
            </div>

            {m.sender === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-blue-900 border border-blue-700 flex items-center justify-center text-blue-200 text-xs font-bold shrink-0">
                You
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-xs text-purple-400 p-2">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>{hinglishMode ? 'Professor answer soch rahe hain...' : 'AI Professor thinking...'}</span>
          </div>
        )}
      </div>

      {/* Input Field */}
      <div className="relative">
        <input
          type="text"
          placeholder={hinglishMode ? 'Sawaal poochhein (e.g. Acid aur Base ke beech kya antar hai?)...' : 'Ask any chemistry question...'}
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
          className="w-full bg-slate-950 border border-slate-800 focus:border-purple-500 rounded-2xl pl-4 pr-12 py-3 text-xs text-white placeholder-slate-500 focus:outline-none shadow-inner"
        />
        <button
          onClick={() => handleSendQuery()}
          disabled={!inputQuery.trim() || isLoading}
          className="absolute right-2 top-2 p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl disabled:opacity-40 transition-all"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
