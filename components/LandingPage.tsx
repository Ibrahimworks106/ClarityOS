import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Check, Zap, Brain, Layout, Shield, Users, Play, ChevronRight, Star, Globe, MessageSquare, Menu, X } from 'lucide-react';
import { clsx } from 'clsx';

interface LandingPageProps {
  onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDemoTab, setActiveDemoTab] = useState('dashboard');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black font-sans text-slate-900 dark:text-[#F5F5F5] selection:bg-brand-500/30 selection:text-brand-200 overflow-x-hidden transition-colors duration-500">
      
      {/* Background Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-brand-500/10 dark:bg-brand-900/20 rounded-full blur-[120px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-purple-500/10 dark:bg-purple-900/20 rounded-full blur-[120px] animate-pulse delay-1000"></div>
      </div>

      {/* Navigation */}
      <nav className={clsx(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
          isScrolled 
            ? "bg-white/80 dark:bg-black/80 backdrop-blur-md border-slate-200 dark:border-dark-border py-4 shadow-sm" 
            : "bg-transparent border-transparent py-6"
      )}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
            <div className="flex items-center gap-2 group cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/20 group-hover:rotate-6 transition-transform duration-300">
                    <Sparkles size={20} fill="currentColor" className="text-white/90" />
                </div>
                <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-[#BBBBBB]">ClarityOS</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
                <a href="#features" className="text-sm font-medium text-slate-600 dark:text-[#BBBBBB] hover:text-brand-600 dark:hover:text-white transition-colors">Features</a>
                <a href="#pricing" className="text-sm font-medium text-slate-600 dark:text-[#BBBBBB] hover:text-brand-600 dark:hover:text-white transition-colors">Pricing</a>
                <button onClick={onGetStarted} className="text-sm font-medium text-slate-900 dark:text-white hover:opacity-70 transition-opacity">Sign In</button>
                <button 
                    onClick={onGetStarted} 
                    className="bg-slate-900 dark:bg-gradient-to-r dark:from-neon-pink dark:to-neon-purple text-white px-6 py-2.5 rounded-full text-sm font-bold hover:scale-105 transition-transform shadow-lg shadow-brand-500/10 dark:shadow-neon"
                >
                    Get Started
                </button>
            </div>

            {/* Mobile Menu Toggle */}
            <button className="md:hidden text-slate-900 dark:text-white" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
            <div className="md:hidden absolute top-full left-0 right-0 bg-white dark:bg-dark-card border-b border-slate-200 dark:border-dark-border p-6 animate-fade-in flex flex-col gap-4 shadow-xl">
                <a href="#features" className="text-lg font-medium text-slate-600 dark:text-[#BBBBBB]" onClick={() => setMobileMenuOpen(false)}>Features</a>
                <a href="#pricing" className="text-lg font-medium text-slate-600 dark:text-[#BBBBBB]" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
                <div className="h-px bg-slate-100 dark:bg-dark-border my-2"></div>
                <button onClick={onGetStarted} className="text-lg font-medium text-left text-slate-900 dark:text-white">Sign In</button>
                <button onClick={onGetStarted} className="bg-brand-600 dark:bg-gradient-to-r dark:from-neon-pink dark:to-neon-purple text-white px-6 py-3 rounded-xl font-bold text-center">Get Started</button>
            </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 overflow-hidden">
         <div className="max-w-7xl mx-auto text-center relative z-10">
             
             {/* Badge */}
             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50/50 dark:bg-[#111111] text-brand-600 dark:text-[#F5F5F5] text-xs font-bold uppercase tracking-wider mb-8 animate-fade-in border border-brand-100 dark:border-dark-border backdrop-blur-md shadow-sm hover:scale-105 transition-transform cursor-default">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500 dark:bg-neon-pink"></span>
                </span>
                <span>v2.5 Public Beta</span>
             </div>

             {/* Headline */}
             <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-8 leading-[1.1] animate-slide-up">
                Your Personal <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-purple-600 to-brand-600 dark:from-white dark:via-[#BBBBBB] dark:to-white animate-gradient-x">AI Workspace</span>
             </h1>

             <p className="text-xl text-slate-600 dark:text-[#BBBBBB] max-w-2xl mx-auto mb-12 leading-relaxed animate-slide-up delay-100">
                Stop organizing files manually. ClarityOS uses advanced AI to centralize, summarize, and connect your entire digital life in seconds.
             </p>

             {/* CTAs */}
             <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-24 animate-slide-up delay-200">
                 <button 
                    onClick={onGetStarted} 
                    className="h-14 px-8 rounded-full bg-brand-600 dark:bg-gradient-to-r dark:from-neon-pink dark:to-neon-purple hover:bg-brand-700 text-white font-bold text-lg shadow-xl shadow-brand-500/30 dark:shadow-neon transition-all hover:scale-105 hover:-translate-y-1 flex items-center gap-2 group"
                 >
                    Start Free Forever 
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                 </button>
                 <button 
                    onClick={() => {
                        const demoSection = document.getElementById('demo-preview');
                        demoSection?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="h-14 px-8 rounded-full bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-dark-border text-slate-700 dark:text-[#F5F5F5] font-bold text-lg hover:bg-slate-50 dark:hover:bg-[#222222] transition-all shadow-sm backdrop-blur-sm flex items-center gap-2"
                 >
                    <Play size={18} fill="currentColor" className="opacity-50" />
                    Interactive Demo
                 </button>
             </div>

             {/* Interactive 3D Mockup */}
             <div id="demo-preview" className="relative mx-auto max-w-6xl animate-fade-in delay-300 perspective-1000">
                {/* Glow behind mockup */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-brand-500/20 blur-[100px] rounded-full pointer-events-none"></div>
                
                <div className="relative rounded-2xl bg-slate-900/5 p-2 md:p-4 ring-1 ring-inset ring-slate-900/10 dark:ring-white/5 lg:rounded-3xl backdrop-blur-3xl transition-transform duration-500 hover:scale-[1.01]">
                    <div className="rounded-xl bg-slate-50 dark:bg-[#000000] shadow-2xl ring-1 ring-slate-900/5 overflow-hidden aspect-[16/10] md:aspect-[16/9] flex flex-col relative group cursor-default border border-slate-200 dark:border-dark-border">
                        
                        {/* Mockup Toolbar */}
                        <div className="h-10 border-b border-slate-200 dark:border-dark-border flex items-center px-4 gap-2 bg-white dark:bg-[#050505]">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                            </div>
                            <div className="flex-1 text-center text-xs font-medium text-slate-400 dark:text-[#444444] font-mono">clarity-os.app</div>
                        </div>

                        {/* Mockup Body */}
                        <div className="flex-1 flex overflow-hidden">
                            {/* Fake Sidebar */}
                            <div className="w-16 md:w-64 border-r border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-[#050505] flex flex-col p-4 gap-6">
                                <div className="hidden md:flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white"><Sparkles size={16}/></div>
                                    <div className="h-3 w-20 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                </div>
                                <div className="space-y-1">
                                    {['dashboard', 'files', 'study'].map(tab => (
                                        <div 
                                            key={tab}
                                            onClick={() => setActiveDemoTab(tab)}
                                            className={clsx(
                                                "h-10 w-full rounded-lg flex items-center gap-3 px-3 cursor-pointer transition-all",
                                                activeDemoTab === tab 
                                                    ? "bg-white dark:bg-[#1A1A1A] shadow-sm text-brand-600 dark:text-white" 
                                                    : "text-slate-400 dark:text-[#666666] hover:bg-slate-100 dark:hover:bg-[#111111]"
                                            )}
                                        >
                                            <div className={clsx("w-5 h-5 rounded", activeDemoTab === tab ? "bg-brand-100 dark:bg-brand-900/50" : "bg-slate-200 dark:bg-[#222222]")}></div>
                                            <div className={clsx("h-2 rounded hidden md:block", activeDemoTab === tab ? "w-24 bg-slate-800 dark:bg-[#DDDDDD]" : "w-16 bg-slate-300 dark:bg-[#333333]")}></div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Fake Content Area */}
                            <div className="flex-1 bg-white dark:bg-black p-6 md:p-8 flex flex-col gap-6 relative">
                                {/* Dashboard View */}
                                {activeDemoTab === 'dashboard' && (
                                    <div className="animate-fade-in space-y-6 w-full h-full">
                                        <div className="flex justify-between items-center">
                                            <div className="h-8 w-48 bg-slate-100 dark:bg-[#1A1A1A] rounded-lg"></div>
                                            <div className="h-8 w-8 bg-slate-100 dark:bg-[#1A1A1A] rounded-full"></div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="h-32 bg-gradient-to-br from-brand-500 to-purple-600 dark:from-neon-pink dark:to-neon-purple rounded-2xl shadow-lg opacity-90 p-6 text-white flex flex-col justify-between transform transition-transform hover:scale-105 duration-300">
                                                <div className="w-8 h-8 bg-white/20 rounded-lg backdrop-blur-md"></div>
                                                <div className="space-y-2">
                                                    <div className="h-2 w-20 bg-white/40 rounded"></div>
                                                    <div className="h-2 w-32 bg-white/40 rounded"></div>
                                                </div>
                                            </div>
                                            <div className="h-32 bg-slate-50 dark:bg-dark-card border border-slate-100 dark:border-dark-border rounded-2xl p-6 flex flex-col justify-between">
                                                 <div className="w-8 h-8 bg-slate-200 dark:bg-[#222222] rounded-lg"></div>
                                                 <div className="h-2 w-24 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                            </div>
                                            <div className="h-32 bg-slate-50 dark:bg-dark-card border border-slate-100 dark:border-dark-border rounded-2xl p-6 flex flex-col justify-between">
                                                 <div className="w-8 h-8 bg-slate-200 dark:bg-[#222222] rounded-lg"></div>
                                                 <div className="h-2 w-24 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                            </div>
                                        </div>
                                        <div className="flex-1 bg-slate-50 dark:bg-dark-card border border-slate-100 dark:border-dark-border rounded-2xl p-6 space-y-4">
                                            <div className="flex justify-between">
                                                <div className="h-4 w-32 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                                <div className="h-4 w-16 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                            </div>
                                            {[1,2,3].map(i => (
                                                <div key={i} className="h-12 w-full bg-white dark:bg-[#050505] rounded-xl border border-slate-100 dark:border-dark-border flex items-center px-4 gap-4">
                                                    <div className="w-8 h-8 rounded bg-slate-100 dark:bg-[#222222]"></div>
                                                    <div className="h-2 w-48 bg-slate-100 dark:bg-[#222222] rounded"></div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Files View */}
                                {activeDemoTab === 'files' && (
                                    <div className="animate-fade-in w-full h-full p-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {[1,2,3,4,5,6,7,8].map(i => (
                                            <div key={i} className="aspect-square bg-slate-50 dark:bg-dark-card rounded-xl border border-slate-100 dark:border-dark-border flex flex-col items-center justify-center gap-3 hover:border-brand-300 dark:hover:border-[#444444] transition-colors">
                                                <div className="w-10 h-10 bg-slate-200 dark:bg-[#222222] rounded-lg"></div>
                                                <div className="h-2 w-16 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Study View */}
                                {activeDemoTab === 'study' && (
                                    <div className="animate-fade-in w-full h-full flex items-center justify-center">
                                        <div className="w-64 h-80 bg-white dark:bg-dark-card rounded-2xl border-2 border-slate-100 dark:border-dark-border shadow-xl flex flex-col items-center justify-center p-8 text-center rotate-3 transform transition-transform hover:rotate-0 duration-500">
                                            <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center text-brand-600 mb-4">
                                                <Brain size={32} />
                                            </div>
                                            <div className="h-4 w-32 bg-slate-100 dark:bg-[#222222] rounded mb-2"></div>
                                            <div className="h-2 w-20 bg-slate-100 dark:bg-[#222222] rounded"></div>
                                        </div>
                                    </div>
                                )}

                                {/* Floating Live Badge */}
                                <div className="absolute bottom-6 right-6 bg-slate-900/90 dark:bg-white/90 backdrop-blur text-white dark:text-black px-4 py-2 rounded-full text-xs font-bold shadow-lg flex items-center gap-2 z-10 pointer-events-none">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                    </span>
                                    Live Preview
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
             </div>
         </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6 bg-white dark:bg-black relative">
          <div className="max-w-7xl mx-auto">
              <div className="text-center mb-20">
                  <h2 className="text-3xl md:text-5xl font-bold mb-6 text-slate-900 dark:text-white tracking-tight">Everything you need to regain clarity</h2>
                  <p className="text-slate-600 dark:text-[#BBBBBB] max-w-2xl mx-auto text-lg">Stop switching between 10 apps. ClarityOS unifies your workflow with powerful AI agents working in the background.</p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[
                      { icon: Brain, title: "AI Study Engine", desc: "Turn any file into quizzes, flashcards, and summaries instantly.", color: "text-purple-500", bg: "bg-purple-50 dark:bg-[#1A1A1A]" },
                      { icon: Layout, title: "Productivity OS", desc: "A unified dashboard for notes, tasks, and calendar events.", color: "text-blue-500", bg: "bg-blue-50 dark:bg-[#1A1A1A]" },
                      { icon: Zap, title: "Digital Twin", desc: "An AI assistant that knows your data and answers questions in context.", color: "text-amber-500", bg: "bg-amber-50 dark:bg-[#1A1A1A]" },
                      { icon: Shield, title: "Private & Secure", desc: "Your data is encrypted. We prioritize privacy by design.", color: "text-green-500", bg: "bg-green-50 dark:bg-[#1A1A1A]" },
                      { icon: Sparkles, title: "Smart Organization", desc: "Auto-sort clutter, deduplicate files, and categorize automatically.", color: "text-brand-500", bg: "bg-brand-50 dark:bg-[#1A1A1A]" },
                      { icon: Users, title: "Multi-Account Sync", desc: "Connect Google Drive and GitHub seamlessly in one place.", color: "text-pink-500", bg: "bg-pink-50 dark:bg-[#1A1A1A]" },
                  ].map((feature, i) => (
                      <div key={i} className="group p-8 rounded-[2rem] bg-slate-50 dark:bg-dark-card border border-slate-100 dark:border-dark-border hover:border-brand-200 dark:hover:border-[#444444] transition-all hover:shadow-xl hover:-translate-y-1">
                          <div className={clsx("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300", feature.bg, feature.color)}>
                              <feature.icon size={28} />
                          </div>
                          <h3 className="font-bold text-xl mb-3 text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-white transition-colors">{feature.title}</h3>
                          <p className="text-slate-500 dark:text-[#BBBBBB] text-sm leading-relaxed">{feature.desc}</p>
                      </div>
                  ))}
              </div>
          </div>
      </section>

      {/* Why ClarityOS */}
      <section className="py-24 px-6 bg-slate-50 dark:bg-[#050505] border-y border-slate-200 dark:border-dark-border overflow-hidden">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
              <div className="order-2 md:order-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-bold uppercase tracking-wider mb-6">
                    <Star size={12} fill="currentColor" />
                    <span>The Clarity Difference</span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-bold mb-8 text-slate-900 dark:text-white tracking-tight">Intelligent by Design</h2>
                  <div className="space-y-8">
                      {[
                          { title: "Contextual Awareness", desc: "Unlike standard clouds, ClarityOS understands what your files contain and links them together." },
                          { title: "Zero setup required", desc: "Connect your accounts and we handle the rest. No complex tagging or manual sorting needed." },
                          { title: "Built for speed", desc: "Every interaction is under 100ms. We optimized the render engine for pure performance." }
                      ].map((item, i) => (
                          <div key={i} className="flex gap-5 group">
                              <div className="w-8 h-8 rounded-full bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0 mt-1 shadow-sm group-hover:scale-110 transition-transform">
                                  <Check size={16} strokeWidth={3} />
                              </div>
                              <div>
                                  <h4 className="font-bold text-lg text-slate-900 dark:text-white mb-1 group-hover:text-brand-600 dark:group-hover:text-white transition-colors">{item.title}</h4>
                                  <p className="text-slate-500 dark:text-[#BBBBBB] leading-relaxed">{item.desc}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
              
              <div className="order-1 md:order-2 relative">
                   <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/20 to-purple-500/20 dark:from-neon-pink/10 dark:to-neon-purple/10 blur-[60px] rounded-full animate-pulse"></div>
                   
                   {/* Card Stack Animation */}
                   <div className="relative">
                       <div className="absolute top-0 left-8 right-8 h-full bg-white dark:bg-dark-card rounded-[2.5rem] border border-slate-200 dark:border-dark-border opacity-40 transform -rotate-6 scale-95 translate-y-4"></div>
                       <div className="absolute top-0 left-4 right-4 h-full bg-white dark:bg-dark-card rounded-[2.5rem] border border-slate-200 dark:border-dark-border opacity-70 transform -rotate-3 scale-95 translate-y-2"></div>
                       
                       <div className="relative bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-[2.5rem] p-8 shadow-2xl transform transition-transform hover:scale-[1.01] duration-500">
                           <div className="flex items-center gap-4 mb-8">
                               <div className="w-14 h-14 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-[#222222] dark:to-[#333333] rounded-2xl"></div>
                               <div>
                                   <div className="h-4 w-32 bg-slate-100 dark:bg-[#222222] rounded mb-2"></div>
                                   <div className="h-3 w-20 bg-slate-100 dark:bg-[#222222] rounded"></div>
                               </div>
                           </div>
                           <div className="space-y-4 mb-8">
                               <div className="h-24 bg-slate-50 dark:bg-[#050505] rounded-2xl w-full p-4 flex gap-4 items-center border border-slate-100 dark:border-dark-border">
                                   <div className="w-12 h-12 rounded-lg bg-white dark:bg-dark-card shadow-sm"></div>
                                   <div className="flex-1 space-y-2">
                                       <div className="h-2 w-3/4 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                       <div className="h-2 w-1/2 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                   </div>
                               </div>
                               <div className="h-24 bg-slate-50 dark:bg-[#050505] rounded-2xl w-full p-4 flex gap-4 items-center border border-slate-100 dark:border-dark-border">
                                   <div className="w-12 h-12 rounded-lg bg-white dark:bg-dark-card shadow-sm"></div>
                                   <div className="flex-1 space-y-2">
                                       <div className="h-2 w-2/3 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                       <div className="h-2 w-1/3 bg-slate-200 dark:bg-[#222222] rounded"></div>
                                   </div>
                               </div>
                           </div>
                           
                           {/* Floating Badge */}
                           <div className="absolute -bottom-6 -right-6 bg-white dark:bg-dark-card p-4 rounded-2xl shadow-xl border border-slate-100 dark:border-dark-border flex items-center gap-3 animate-bounce shadow-brand-500/10">
                               <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/50 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-400">
                                   <Sparkles size={20} />
                               </div>
                               <div>
                                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Clarity AI</p>
                                   <p className="font-bold text-sm text-slate-900 dark:text-white">Organized 42 files</p>
                               </div>
                           </div>
                       </div>
                   </div>
              </div>
          </div>
      </section>

      {/* Pricing / CTA */}
      <section id="pricing" className="py-32 px-6 text-center relative overflow-hidden">
          <div className="max-w-4xl mx-auto relative z-10">
              <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight text-slate-900 dark:text-white">Ready to organize your life?</h2>
              <p className="text-xl text-slate-600 dark:text-[#BBBBBB] mb-12 max-w-2xl mx-auto leading-relaxed">
                  Join thousands of students and professionals using ClarityOS to reclaim their digital sanity.
              </p>
              
              <div className="bg-white dark:bg-dark-card p-1 rounded-[2.5rem] shadow-2xl border border-slate-200 dark:border-dark-border inline-block max-w-md w-full relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-purple-600 dark:from-neon-pink dark:to-neon-purple rounded-[2.6rem] blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                  <div className="relative bg-white dark:bg-[#0F1218] rounded-[2.3rem] p-10 overflow-hidden">
                      <div className="absolute top-0 right-0 bg-brand-500 dark:bg-neon-pink text-white text-xs font-bold px-4 py-1 rounded-bl-xl">BETA</div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Explorer Plan</h3>
                      <div className="flex items-baseline justify-center gap-1 mb-6">
                          <span className="text-5xl font-black text-slate-900 dark:text-white">$0</span>
                          <span className="text-slate-500 font-medium">/forever</span>
                      </div>
                      <ul className="text-left space-y-4 mb-8 text-sm text-slate-600 dark:text-[#BBBBBB]">
                          <li className="flex items-center gap-3">
                              <Check size={16} className="text-brand-500 dark:text-neon-pink" /> Unlimited file organization
                          </li>
                          <li className="flex items-center gap-3">
                              <Check size={16} className="text-brand-500 dark:text-neon-pink" /> AI Study Engine access
                          </li>
                          <li className="flex items-center gap-3">
                              <Check size={16} className="text-brand-500 dark:text-neon-pink" /> 50 AI queries / day
                          </li>
                          <li className="flex items-center gap-3">
                              <Check size={16} className="text-brand-500 dark:text-neon-pink" /> Google Drive & GitHub sync
                          </li>
                      </ul>
                      <button onClick={onGetStarted} className="w-full py-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black font-bold hover:scale-[1.02] transition-transform shadow-lg">
                          Get Started Now
                      </button>
                      <p className="text-xs text-slate-400 mt-4">No credit card required.</p>
                  </div>
              </div>
          </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-dark-border py-16 px-6 bg-white dark:bg-black">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
              <div className="max-w-xs">
                  <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
                          <Sparkles size={16} fill="currentColor" />
                      </div>
                      <span className="font-bold text-xl text-slate-900 dark:text-white">ClarityOS</span>
                  </div>
                  <p className="text-sm text-slate-500 dark:text-[#888888] leading-relaxed">
                      The intelligent operating system for your digital life. Built with ❤️ for the future of work.
                  </p>
              </div>
              
              <div className="flex gap-16">
                  <div>
                      <h4 className="font-bold text-slate-900 dark:text-white mb-4">Product</h4>
                      <div className="flex flex-col gap-3 text-sm text-slate-500 dark:text-[#888888]">
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Features</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Pricing</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Integrations</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Changelog</a>
                      </div>
                  </div>
                  <div>
                      <h4 className="font-bold text-slate-900 dark:text-white mb-4">Company</h4>
                      <div className="flex flex-col gap-3 text-sm text-slate-500 dark:text-[#888888]">
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">About</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Careers</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Blog</a>
                          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Contact</a>
                      </div>
                  </div>
              </div>
          </div>
          <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-100 dark:border-dark-border flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-400">
              <p>© 2024 Clarity Inc. All rights reserved.</p>
              <div className="flex gap-6">
                  <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300">Privacy Policy</a>
                  <a href="#" className="hover:text-slate-600 dark:hover:text-slate-300">Terms of Service</a>
              </div>
          </div>
      </footer>
    </div>
  );
};

export default LandingPage;