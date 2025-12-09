import React, { useState } from 'react';
import { Sparkles, Github, ArrowRight, Mail, Lock, User, AlertCircle, CheckSquare, X, ChevronLeft, ArrowLeft } from 'lucide-react';
import { useStore } from '../store/useStore';
import { authService } from '../services/authService';
import { mockGoogleAccounts, mockGitHubAccounts, simulateApiCall } from '../services/mockDataService';
import { clsx } from 'clsx';

interface LoginProps {
    onBack?: () => void;
}

const Login: React.FC<LoginProps> = ({ onBack }) => {
  const { login, addNotification } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [isLoading, setIsLoading] = useState<'google' | 'github' | 'email' | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  
  // OAuth Simulation State
  const [showAccountChooser, setShowAccountChooser] = useState<'google' | 'github' | null>(null);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [newAccountEmail, setNewAccountEmail] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleOAuthClick = (provider: 'google' | 'github') => {
      setShowAccountChooser(provider);
      setIsAddingAccount(false); // Reset to list view
  };

  const completeOAuth = async (account: any, provider: 'google' | 'github') => {
    setShowAccountChooser(null);
    setIsLoading(provider);
    
    // Simulate network delay for token exchange
    await simulateApiCall(null, 1500);

    const user = {
        name: account.name,
        email: account.email || (account.username + '@github.com'),
        avatar: account.avatar
    };
    
    login(user, provider);
    addNotification('success', `Welcome back, ${user.name.split(' ')[0]}!`);
  };

  const handleManualOAuthLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccountEmail) return;

    // Create a mock account object from the manual input
    const provider = showAccountChooser || 'google';
    const newAccount = {
        name: newAccountEmail.split('@')[0],
        email: newAccountEmail,
        avatar: `https://ui-avatars.com/api/?name=${newAccountEmail}&background=random`
    };

    await completeOAuth(newAccount, provider);
  };

  const validateForm = () => {
    if (!email.includes('@')) {
        setFormError('Please enter a valid email address.');
        return false;
    }
    if (password.length < 8) {
        setFormError('Password must be at least 8 characters long.');
        return false;
    }
    if (mode === 'signup') {
        if (!name.trim()) {
            setFormError('Please enter your full name.');
            return false;
        }
        if (password !== confirmPassword) {
            setFormError('Passwords do not match.');
            return false;
        }
    }
    setFormError(null);
    return true;
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setIsLoading('email');
    setFormError(null);

    try {
        let response;
        if (mode === 'signup') {
            response = await authService.signup(email, password, name);
            addNotification('success', 'Account created successfully!');
        } else {
            response = await authService.login(email, password);
            addNotification('success', 'Welcome back to ClarityOS.');
        }
        
        // Pass real user data to store
        login(response.user);

    } catch (err: any) {
        setFormError(err.message || 'Authentication failed. Please try again.');
        addNotification('error', err.message);
    } finally {
        setIsLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black flex items-center justify-center p-4 relative transition-colors font-sans">
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-900/10 rounded-full blur-[120px] animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-violet-500/10 dark:bg-violet-900/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>

      {/* Account Chooser Modal (OAuth Simulation) */}
      {showAccountChooser && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white dark:bg-dark-card w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-dark-border animate-scale-in">
                  
                  {/* Modal Header */}
                  <div className="p-4 border-b border-slate-100 dark:border-dark-border flex justify-between items-center bg-slate-50 dark:bg-[#050505]">
                      <div className="flex items-center gap-2">
                          {isAddingAccount && (
                              <button onClick={() => setIsAddingAccount(false)} className="mr-1 text-slate-400 hover:text-slate-600">
                                  <ChevronLeft size={20} />
                              </button>
                          )}
                          <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                              {showAccountChooser === 'google' ? 'Sign in with Google' : 'Sign in with GitHub'}
                          </h3>
                      </div>
                      <button onClick={() => setShowAccountChooser(null)} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                      </button>
                  </div>

                  {/* Modal Content */}
                  <div className="p-2">
                      {!isAddingAccount ? (
                          <>
                              <p className="px-4 py-2 text-xs text-slate-500 uppercase tracking-wider font-bold">Choose an account</p>
                              <div className="space-y-1">
                                  {(showAccountChooser === 'google' ? mockGoogleAccounts : mockGitHubAccounts).map((acc: any, idx) => (
                                      <button 
                                        key={idx}
                                        onClick={() => completeOAuth(acc, showAccountChooser)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 dark:hover:bg-[#222222] rounded-xl transition-colors text-left group"
                                      >
                                          <img src={acc.avatar} alt="" className="w-10 h-10 rounded-full border border-slate-200 dark:border-dark-border" />
                                          <div className="flex-1 min-w-0">
                                              <p className="font-medium text-slate-800 dark:text-white truncate">{acc.name}</p>
                                              <p className="text-sm text-slate-500 truncate">{acc.email || acc.username}</p>
                                          </div>
                                          <ArrowRight size={16} className="text-slate-300 group-hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all" />
                                      </button>
                                  ))}
                                  <button 
                                    onClick={() => setIsAddingAccount(true)}
                                    className="w-full flex items-center gap-3 p-3 hover:bg-slate-100 dark:hover:bg-[#222222] rounded-xl transition-colors text-left text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                                  >
                                        <div className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
                                            <User size={18} />
                                        </div>
                                        <span className="text-sm font-medium">Use another account</span>
                                  </button>
                              </div>
                          </>
                      ) : (
                          <div className="p-4 space-y-4 animate-fade-in">
                              <div className="text-center mb-4">
                                  <div className="w-16 h-16 bg-slate-100 dark:bg-[#111111] rounded-full flex items-center justify-center mx-auto mb-3 text-slate-500">
                                      <User size={32} />
                                  </div>
                                  <h4 className="font-bold text-slate-800 dark:text-white">Sign in</h4>
                                  <p className="text-sm text-slate-500">to continue to ClarityOS</p>
                              </div>
                              <form onSubmit={handleManualOAuthLogin} className="space-y-4">
                                  <div>
                                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Email or Phone</label>
                                      <input 
                                        type="email" 
                                        required
                                        value={newAccountEmail}
                                        onChange={(e) => setNewAccountEmail(e.target.value)}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none dark:bg-[#050505] dark:border-dark-border dark:text-white"
                                        placeholder="email@example.com"
                                      />
                                  </div>
                                  <div className="flex justify-end gap-3 pt-2">
                                      <button 
                                        type="submit" 
                                        className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors"
                                      >
                                          Next
                                      </button>
                                  </div>
                              </form>
                          </div>
                      )}
                  </div>
                  
                  {/* Modal Footer */}
                  <div className="p-4 bg-slate-50 dark:bg-[#050505] border-t border-slate-100 dark:border-dark-border text-center">
                        <p className="text-xs text-slate-400">
                            To continue, {showAccountChooser === 'google' ? 'Google' : 'GitHub'} will share your name, email address, and language preference with ClarityOS.
                        </p>
                  </div>
              </div>
          </div>
      )}

      {onBack && (
          <button 
              onClick={onBack}
              className="absolute top-6 left-6 p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-white dark:hover:bg-dark-card transition-all z-20 flex items-center gap-2 font-medium text-sm"
          >
              <ArrowLeft size={18} /> Back to Home
          </button>
      )}

      <div className="bg-white dark:bg-dark-card w-full max-w-[420px] p-8 rounded-3xl shadow-2xl shadow-indigo-100 dark:shadow-none border border-slate-100 dark:border-dark-border relative z-10 animate-fade-in transition-colors">
         
         <div className="text-center mb-8">
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 mx-auto mb-5 transform hover:rotate-6 transition-transform duration-500">
                <Sparkles className="text-white w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome to ClarityOS</h1>
            <p className="text-slate-500 dark:text-[#888888] text-sm">Your life. Organized, predicted, automated.</p>
         </div>

         {/* Mode Switcher */}
         <div className="flex bg-slate-100 dark:bg-[#1A1A1A] p-1 rounded-xl mb-6">
            <button 
                onClick={() => { setMode('login'); setFormError(null); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${mode === 'login' ? 'bg-white dark:bg-[#333333] text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-[#888888] hover:text-slate-700'}`}
            >
                Log In
            </button>
            <button 
                onClick={() => { setMode('signup'); setFormError(null); }}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${mode === 'signup' ? 'bg-white dark:bg-[#333333] text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-[#888888] hover:text-slate-700'}`}
            >
                Sign Up
            </button>
         </div>

         {/* Email Form */}
         <form onSubmit={handleEmailSubmit} className="space-y-4 mb-6">
            {formError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 text-xs rounded-lg mb-2">
                    <AlertCircle size={14} className="shrink-0" />
                    {formError}
                </div>
            )}

            {mode === 'signup' && (
                <div className="relative animate-slide-up">
                    <User className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#050505] border border-slate-200 dark:border-dark-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
                        required={mode === 'signup'}
                    />
                </div>
            )}
            <div className="relative">
                <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                    type="email" 
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#050505] border border-slate-200 dark:border-dark-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
                    required
                />
            </div>
            <div className="relative">
                <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                    type="password" 
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#050505] border border-slate-200 dark:border-dark-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
                    required
                />
            </div>

            {mode === 'signup' && (
                <div className="relative animate-slide-up">
                    <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
                    <input 
                        type="password" 
                        placeholder="Confirm Password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-[#050505] border border-slate-200 dark:border-dark-border rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all dark:text-white"
                        required={mode === 'signup'}
                    />
                </div>
            )}

            {/* Remember Me */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setRememberMe(!rememberMe)}>
                <div className={clsx("w-5 h-5 rounded border flex items-center justify-center transition-colors", rememberMe ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 text-transparent")}>
                    <CheckSquare size={14} fill="currentColor" className={rememberMe ? "block" : "hidden"} />
                </div>
                <span className="text-sm text-slate-600 dark:text-slate-400 select-none">Remember this device</span>
            </div>
            
            <button
                type="submit"
                disabled={!!isLoading}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-black py-3 rounded-xl font-medium text-sm hover:bg-slate-800 dark:hover:bg-gray-100 transition-all shadow-lg shadow-slate-200 dark:shadow-none disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {isLoading === 'email' ? 'Authenticating...' : (mode === 'login' ? 'Sign In' : 'Create Account')}
                {!isLoading && <ArrowRight size={16} />}
            </button>
         </form>

         <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-dark-border"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-dark-card px-2 text-slate-400">Or continue with</span>
            </div>
         </div>

         <div className="grid grid-cols-2 gap-3">
            <button
                onClick={() => handleOAuthClick('google')}
                disabled={!!isLoading}
                className="flex items-center justify-center gap-2 bg-white dark:bg-[#1A1A1A] border border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-[#222222] py-2.5 rounded-xl text-slate-700 dark:text-white text-sm font-medium transition-all"
            >
                {isLoading === 'google' ? (
                    <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <>
                        <svg className="w-4 h-4" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                        Google
                    </>
                )}
            </button>

            <button
                onClick={() => handleOAuthClick('github')}
                disabled={!!isLoading}
                className="flex items-center justify-center gap-2 bg-[#24292F] hover:bg-[#24292F]/90 py-2.5 rounded-xl text-white text-sm font-medium transition-all"
            >
                {isLoading === 'github' ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                    <>
                        <Github size={16} />
                        GitHub
                    </>
                )}
            </button>
         </div>

         <div className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
            By continuing, you agree to our <a href="#" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">Terms</a> and <a href="#" className="underline hover:text-indigo-600 dark:hover:text-indigo-400">Privacy Policy</a>.
         </div>
      </div>
    </div>
  );
};

export default Login;