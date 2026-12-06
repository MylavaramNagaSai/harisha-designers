"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import { Send, Paperclip, Sparkles, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";

// Types for our chat messages
type Sender = "user" | "stylist";
interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
}

export default function StylistChatPage() {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initial Greeting
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Welcome to the Virtual Atelier. I am your personal Harisha Designers concierge. How may I assist you with your wardrobe today?",
      sender: "stylist",
      timestamp: new Date(),
    }
  ]);

  // Auto-scroll to the bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Handle sending a message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // 1. Add User Message
    const newUserMsg: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: "user",
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, newUserMsg]);
    setInputText("");
    setIsTyping(true);

    // 2. Simulate Stylist Response (Delayed for realism)
    setTimeout(() => {
      const responses = [
        "That sounds like a beautiful vision. Would you prefer to focus on intricate Zardozi embroidery or something more subtle?",
        "I can certainly help with that. Are we designing for a specific upcoming event or ceremony?",
        "Excellent choice. Our master tailors have extensive experience with that silhouette. I recommend we schedule a brief video consultation to discuss fabrics.",
        "To achieve that perfect drape, I would suggest a pure crepe silk. Shall I prepare some fabric swatches for you?"
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      const newStylistMsg: Message = {
        id: (Date.now() + 1).toString(),
        text: randomResponse,
        sender: "stylist",
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, newStylistMsg]);
      setIsTyping(false);
    }, 2500); // 2.5 second delay
  };

  // Format time (e.g., "10:42 AM")
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] font-sans selection:bg-[#0A0A0A] selection:text-[#FAF8F5] flex flex-col">
      <Navbar />

      {/* HEADER SECTION */}
      <section className="pt-32 pb-8 px-6 lg:px-12 max-w-[1200px] mx-auto w-full text-center shrink-0">
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="flex items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.3em] text-[#0A0A0A]/40 mb-4">
            <span>Studio</span>
            <span>/</span>
            <span>Virtual Atelier</span>
            <span>/</span>
            <span className="text-[#0A0A0A]">Stylist Chat</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-light tracking-[0.15em] text-[#0A0A0A] uppercase mb-4">
            Atelier Concierge
          </h1>
          <p className="text-xs font-medium uppercase tracking-[0.1em] text-[#0A0A0A]/40 flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0A3622] animate-pulse" />
            Stylist is Online
          </p>
        </motion.div>
      </section>

      {/* MAIN CHAT INTERFACE */}
      <section className="flex-1 px-4 lg:px-12 pb-12 w-full max-w-[1000px] mx-auto flex flex-col min-h-[60vh] h-[60vh]">
        
        <div className="flex-1 bg-white border border-[#0A0A0A]/10 rounded-sm shadow-sm flex flex-col overflow-hidden">
          
          {/* Top Info Bar */}
          <div className="h-14 border-b border-[#0A0A0A]/10 bg-[#FAF8F5] flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#0A0A0A] text-[#FAF8F5] flex items-center justify-center">
                <Sparkles size={14} />
              </div>
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]">Harisha Master Stylist</h3>
                <span className="text-[9px] text-[#0A0A0A]/40 uppercase tracking-widest font-bold">Bespoke Advisory</span>
              </div>
            </div>
            <Link href="/book-consult" className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A3622] hover:text-[#0A0A0A] transition-colors flex items-center gap-1 border-b border-transparent hover:border-[#0A0A0A] pb-0.5">
              Book Video Call <ArrowRight size={10} />
            </Link>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-6 bg-white custom-scrollbar">
            
            <div className="text-center pb-4">
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/30 bg-[#FAF8F5] px-4 py-1 rounded-full">
                Today
              </span>
            </div>

            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
                >
                  <div 
                    className={`max-w-[85%] md:max-w-[70%] p-4 text-sm font-medium leading-relaxed tracking-wide ${
                      msg.sender === "user" 
                        ? "bg-[#0A0A0A] text-[#FAF8F5] rounded-l-xl rounded-tr-xl" 
                        : "bg-[#FAF8F5] text-[#0A0A0A] border border-[#0A0A0A]/10 rounded-r-xl rounded-tl-xl"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div className="flex items-center gap-1 mt-2 px-1 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">
                    <Clock size={9} /> {formatTime(msg.timestamp)}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-start"
              >
                <div className="bg-[#FAF8F5] border border-[#0A0A0A]/10 rounded-r-xl rounded-tl-xl p-4 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#0A0A0A]/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-[#0A0A0A]/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-[#0A0A0A]/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span className="mt-2 px-1 text-[9px] font-bold uppercase tracking-widest text-[#0A0A0A]/30">
                  Stylist is typing
                </span>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-[#0A0A0A]/10 bg-white shrink-0">
            <form 
              onSubmit={handleSendMessage} 
              className="flex items-center gap-3 bg-[#FAF8F5] border border-[#0A0A0A]/10 p-2 rounded-sm focus-within:border-[#0A0A0A]/40 transition-colors"
            >
              <button type="button" className="p-2 text-[#0A0A0A]/40 hover:text-[#0A0A0A] transition-colors">
                <Paperclip size={18} strokeWidth={1.5} />
              </button>
              
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Message the Atelier..."
                className="flex-1 bg-transparent text-sm font-medium text-[#0A0A0A] placeholder:text-[#0A0A0A]/30 outline-none px-2"
                autoComplete="off"
              />

              <button 
                type="submit" 
                disabled={!inputText.trim()}
                className="w-10 h-10 flex items-center justify-center bg-[#0A0A0A] text-[#FAF8F5] disabled:bg-[#0A0A0A]/20 disabled:text-[#FAF8F5]/50 transition-colors rounded-sm"
              >
                <Send size={16} strokeWidth={1.5} className="ml-1" />
              </button>
            </form>
            <p className="text-center text-[8px] font-bold uppercase tracking-[0.2em] text-[#0A0A0A]/30 mt-3">
              Replies may take up to 24 hours outside of business hours.
            </p>
          </div>

        </div>
      </section>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E5E5; border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #CCCCCC; }
      `}} />
    </main>
  );
}