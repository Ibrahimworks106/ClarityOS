import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { 
  User, 
  Palette, 
  Bell, 
  Shield, 
  Bot, 
  Link as LinkIcon, 
  Zap, 
  Check,
  Smartphone,
  Globe,
  Monitor,
  Trash2,
  LogOut,
  Download,
  FileText,
  Save,
  RotateCw,
  ExternalLink,
  X,
  ArrowRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { AppSettings, IntegrationAccount } from '../types';
import { mockGoogleAccounts, mockGitHubAccounts, simulateApiCall } from '../services/mockDataService';

const Settings: React.FC = () => {
  const { settings, updateSettings, addNotification, logout, connectIntegration } = useStore();
  const [activeSection, setActiveSection] = useState<keyof AppSettings | 'account'>('account');
  const [isSaving, setIsSaving] = useState(false);
  
  // Auth Modal State
  const [showAuthModal, setShowAuthModal] = useState<'google' | 'github' | null>(null);

  // Manual save handler
  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
        setIsSaving(false);
        addNotification('success', 'Settings saved successfully.');
    }, 600);
  };

  const handleIntegrationToggle = (id: keyof AppSettings['integrations']) => {
      const integration = settings.integrations[id];
      if (integration.isConnected) {
          // Disconnect
          updateSettings('integrations', { [id]: { ...integration, isConnected: false } });
          addNotification('info', `${id} disconnected.`);
      } else {
          // Show Simulation Modal
          if (id === 'google' || id === 'github') {
              setShowAuthModal(id as 'google' | 'github');
          } else {
             // Basic fallback for other integrations
             connectIntegration(id, {
                email: 'user@demo.com',
                name: 'Demo User',
                avatar: `https://ui-avatars.com/api/?name=${id}&background=random`
            });
            addNotification('success', `${id} connected successfully.`);
          }
      }
  };

  const completeAuth = async (account: any) => {
      const provider = showAuthModal;
      if (!provider) return;
      
      setShowAuthModal(null);
      await simulateApiCall(null, 1000);
      
      connectIntegration(provider, {
          email: account.email || account.username + '@github.com',
          name: account.name,
          avatar: account.avatar
      });
      addNotification('success', `${provider} connected successfully.`);
  };

  const Toggle = ({ checked, onChange, label, description }: { checked: boolean, onChange: (v: boolean) => void, label: string, description?: string }) => (
    <div className="flex items-center justify-between py-4">
        <div>
            <p className="font-medium text-slate-800 dark:text-[#F5F5F5]">{label}</p>
            {description && <p className="text-xs text-slate-500 dark:text-[#BBBBBB] mt-0.5">{description}</p>}
        </div>
        <button 
            onClick={() => onChange(!checked)}
            className={clsx(
                "w-11 h-6 rounded-full relative transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-800",
                checked ? "bg-indigo-600" : "bg-slate-200 dark:bg-[#333333]"
            )}
        >
            <span className={clsx(
                "absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200",
                checked ? "translate-x-5" : "translate-x-0"
            )} />
        </button>
    </div>
  );

  const SectionButton = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button
        onClick={() => setActiveSection(id as any)}
        className={clsx(
            "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left",
            activeSection === id 
                ? "bg-white dark:bg-[#1A1A1A] text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-50 dark:ring-dark-border" 
                : "text-slate-500 dark:text-[#BBBBBB] hover:bg-white/50 dark:hover:bg-[#111111] hover:text-slate-700 dark:hover:text-white"
        )}
    >
        <Icon size={18} />
        <span>{label}</span>
    </button>
  );

  const IntegrationCard = ({ id, label, icon: Icon, data }: { id: string, label: string, icon: any, data: IntegrationAccount }) => (
      <div className="p-5 border border-slate-200 dark:border-dark-border rounded-2xl bg-slate-50/50 dark:bg-[#111111]">
          <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-black rounded-xl flex items-center justify-center text-slate-600 dark:text-[#F5F5F5] shadow-sm">
                      <Icon size={24} />
                  </div>
                  <div>
                      <h4 className="font-bold text-slate-800 dark:text-white">{label}</h4>
                      <p className="text-xs text-slate-500 dark:text-[#BBBBBB]">
                          {data.isConnected ? 'Sync Active' : 'Not Connected'}
                      </p>
                  </div>
              </div>
              <button 
                  onClick={() => handleIntegrationToggle(id as any)}
                  className={clsx(
                      "px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
                      data.isConnected
                          ? "bg-white dark:bg-black border-slate-200 dark:border-dark-border text-slate-600 dark:text-[#F5F5F5] hover:bg-slate-50 dark:hover:bg-[#222222]"
                          : "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700"
                  )}
              >
                  {data.isConnected ? 'Disconnect' : 'Connect'}
              </button>
          </div>
          
          {data.isConnected && (
              <div className="pt-4 border-t border-slate-200 dark:border-dark-border animate-fade-in">
                  <div className="flex items-center gap-3 mb-3">
                      {data.avatar ? (
                          <img src={data.avatar} alt="" className="w-8 h-8 rounded-full border border-slate-200 dark:border-dark-border" />
                      ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 text-xs font-bold">
                              {data.name?.charAt(0) || 'U'}
                          </div>
                      )}
                      <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{data.name}</p>
                          <p className="text-xs text-slate-500 truncate">{data.email}</p>
                      </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                          <RotateCw size={12} /> Synced {data.lastSync || 'Just now'}
                      </span>
                      {data.scopes && (
                        <span className="flex items-center gap-1">
                            <Shield size={12} /> {data.scopes.length} Permissions
                        </span>
                      )}
                  </div>
              </div>
          )}
      </div>
  );

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col animate-fade-in relative">
        {/* Auth Simulation Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white dark:bg-dark-card w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-dark-border animate-scale-in">
                  <div className="p-4 border-b border-slate-100 dark:border-dark-border flex justify-between items-center bg-slate-50 dark:bg-[#050505]">
                      <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                          Connect {showAuthModal === 'google' ? 'Google' : 'GitHub'}
                      </h3>
                      <button onClick={() => setShowAuthModal(null)} className="text-slate-400 hover:text-slate-600">
                          <X size={18} />
                      </button>
                  </div>
                  <div className="p-2">
                      <p className="px-4 py-2 text-xs text-slate-500 uppercase tracking-wider font-bold">Select Account</p>
                      <div className="space-y-1">
                          {(showAuthModal === 'google' ? mockGoogleAccounts : mockGitHubAccounts).map((acc: any, idx) => (
                              <button 
                                key={idx}
                                onClick={() => completeAuth(acc)}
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
                      </div>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-[#050505] border-t border-slate-100 dark:border-dark-border text-center">
                        <p className="text-xs text-slate-400">
                            ClarityOS will access your files and calendar to organize your digital life.
                        </p>
                  </div>
              </div>
          </div>
        )}

        <div className="mb-8 flex justify-between items-end">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h2>
                <p className="text-slate-500 dark:text-[#BBBBBB]">Manage your account, preferences, and AI behavior.</p>
            </div>
            {/* Top Save Button for mobile */}
            <button 
                onClick={handleSave}
                disabled={isSaving}
                className="lg:hidden flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-indigo-600 text-white rounded-lg text-sm font-medium shadow-md transition-colors"
            >
                {isSaving ? 'Saving...' : 'Save'}
            </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 h-full pb-24">
            {/* Left Sidebar Navigation */}
            <div className="w-full lg:w-64 flex-shrink-0 space-y-1">
                <p className="px-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">General</p>
                <SectionButton id="account" icon={User} label="Account" />
                <SectionButton id="appearance" icon={Palette} label="Appearance" />
                <SectionButton id="notifications" icon={Bell} label="Notifications" />
                
                <p className="px-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-6">Intelligence</p>
                <SectionButton id="ai" icon={Bot} label="AI Personality" />
                <SectionButton id="privacy" icon={Shield} label="Privacy & Data" />
                
                <p className="px-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 mt-6">Workspace</p>
                <SectionButton id="integrations" icon={LinkIcon} label="Integrations" />
                <SectionButton id="workflow" icon={Zap} label="Productivity" />
            </div>

            {/* Right Content Panel */}
            <div className="flex-1 flex flex-col bg-white dark:bg-dark-card rounded-2xl border border-slate-100 dark:border-dark-border shadow-sm min-h-[500px] relative overflow-hidden transition-colors">
                <div className="p-8 flex-1">
                
                    {/* ACCOUNT */}
                    {activeSection === 'account' && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="flex items-center gap-4 border-b border-slate-100 dark:border-dark-border pb-8">
                                <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {settings.account.name.charAt(0)}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">{settings.account.name}</h3>
                                    <p className="text-slate-500 dark:text-[#BBBBBB]">{settings.account.email}</p>
                                    <button className="text-indigo-600 dark:text-indigo-400 text-sm font-medium mt-1 hover:underline">Change Avatar</button>
                                </div>
                            </div>
                            
                            <div className="space-y-4 max-w-lg">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Display Name</label>
                                    <input 
                                        type="text" 
                                        value={settings.account.name}
                                        onChange={(e) => updateSettings('account', { name: e.target.value })}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-dark-border dark:bg-[#222222] dark:text-white focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                                    <div className="flex gap-2">
                                        <input 
                                            type="email" 
                                            value={settings.account.email} 
                                            disabled
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-dark-border bg-slate-50 dark:bg-black text-slate-500 dark:text-slate-400"
                                        />
                                        <span className="px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-bold rounded-lg flex items-center">Verified</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-dark-border">
                                <h4 className="font-medium text-slate-800 dark:text-white mb-4">Security</h4>
                                <Toggle 
                                    label="Two-Factor Authentication" 
                                    description="Secure your account with 2FA."
                                    checked={settings.account.twoFactor}
                                    onChange={(v) => updateSettings('account', { twoFactor: v })}
                                />
                                <div className="flex gap-4 mt-4">
                                    <button onClick={logout} className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-dark-border rounded-lg text-sm font-medium text-slate-700 dark:text-[#F5F5F5] hover:bg-slate-50 dark:hover:bg-[#222222] transition-colors">
                                        <LogOut size={16} /> Sign out
                                    </button>
                                    <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-dark-border rounded-lg text-sm font-medium text-slate-700 dark:text-[#F5F5F5] hover:bg-slate-50 dark:hover:bg-[#222222]">
                                        <Download size={16} /> Download Data
                                    </button>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-dark-border">
                                <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">Danger Zone</h4>
                                <p className="text-sm text-slate-500 dark:text-[#BBBBBB] mb-4">Once you delete your account, there is no going back.</p>
                                <button className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/30 border border-red-100 dark:border-red-900/30 transition-colors">
                                    <Trash2 size={16} /> Delete Account
                                </button>
                            </div>
                        </div>
                    )}

                    {/* APPEARANCE */}
                    {activeSection === 'appearance' && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="grid grid-cols-3 gap-4">
                                {['light', 'dark', 'auto'].map((mode) => (
                                    <button 
                                        key={mode}
                                        onClick={() => updateSettings('appearance', { theme: mode })}
                                        className={clsx(
                                            "p-4 rounded-xl border-2 text-center transition-all",
                                            settings.appearance.theme === mode 
                                                ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-500" 
                                                : "border-slate-100 dark:border-dark-border hover:border-slate-200 dark:hover:border-slate-600"
                                        )}
                                    >
                                        {mode === 'light' && <div className="w-8 h-8 bg-white border border-slate-200 rounded-full mx-auto mb-2 shadow-sm"></div>}
                                        {mode === 'dark' && <div className="w-8 h-8 bg-slate-800 border border-slate-700 rounded-full mx-auto mb-2 shadow-sm"></div>}
                                        {mode === 'auto' && <div className="w-8 h-8 bg-gradient-to-r from-white to-slate-800 border border-slate-200 rounded-full mx-auto mb-2 shadow-sm"></div>}
                                        <span className="text-sm font-medium capitalize text-slate-700 dark:text-[#F5F5F5]">{mode}</span>
                                    </button>
                                ))}
                            </div>

                            <div>
                                <h4 className="font-medium text-slate-800 dark:text-white mb-4">Accent Color</h4>
                                <div className="flex gap-3">
                                    {['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6'].map((color) => (
                                        <button 
                                            key={color}
                                            onClick={() => updateSettings('appearance', { accentColor: color })}
                                            className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 border-2 border-transparent hover:border-white/20"
                                            style={{ backgroundColor: color }}
                                        >
                                            {settings.appearance.accentColor === color && <Check className="text-white" size={16} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-dark-border">
                                <h4 className="font-medium text-slate-800 dark:text-white mb-4">Interface Density</h4>
                                <div className="flex gap-4">
                                    {['compact', 'comfortable'].map((density) => (
                                        <button 
                                            key={density}
                                            onClick={() => updateSettings('appearance', { uiDensity: density })}
                                            className={clsx(
                                                "flex-1 p-3 border rounded-xl text-sm font-medium capitalize",
                                                settings.appearance.uiDensity === density 
                                                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" 
                                                    : "border-slate-200 dark:border-dark-border text-slate-600 dark:text-[#BBBBBB]"
                                            )}
                                        >
                                            {density}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {activeSection === 'notifications' && (
                        <div className="space-y-6 animate-fade-in">
                            <Toggle 
                                label="Email Digest" 
                                description="Receive a daily summary of your organized files."
                                checked={settings.notifications.emailDigest}
                                onChange={(v) => updateSettings('notifications', { emailDigest: v })}
                            />
                            <Toggle 
                                label="Push Notifications" 
                                description="Get real-time alerts on your desktop."
                                checked={settings.notifications.pushEnabled}
                                onChange={(v) => updateSettings('notifications', { pushEnabled: v })}
                            />
                            <Toggle 
                                label="Focus Mode Alerts" 
                                description="Notify when deep work sessions end."
                                checked={settings.notifications.focusModeAlerts}
                                onChange={(v) => updateSettings('notifications', { focusModeAlerts: v })}
                            />
                        </div>
                    )}

                    {/* AI PERSONALITY */}
                    {activeSection === 'ai' && (
                        <div className="space-y-8 animate-fade-in">
                            <div>
                                <h4 className="font-medium text-slate-800 dark:text-white mb-3">Response Mode</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    {[
                                        { id: 'detailed', label: 'Detailed', desc: 'Comprehensive explanations' },
                                        { id: 'balanced', label: 'Balanced', desc: 'The sweet spot' },
                                        { id: 'minimalist', label: 'Minimalist', desc: 'Short & concise' },
                                    ].map((m) => (
                                        <button
                                            key={m.id}
                                            onClick={() => updateSettings('ai', { mode: m.id })}
                                            className={clsx(
                                                "p-4 border rounded-xl text-left transition-all",
                                                settings.ai.mode === m.id 
                                                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 dark:border-indigo-500" 
                                                    : "border-slate-200 dark:border-dark-border hover:border-indigo-200 dark:hover:border-indigo-700"
                                            )}
                                        >
                                            <div className="font-medium text-slate-800 dark:text-white">{m.label}</div>
                                            <div className="text-xs text-slate-500 dark:text-[#BBBBBB]">{m.desc}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Creativity Level</label>
                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{settings.ai.creativity}%</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={settings.ai.creativity}
                                    onChange={(e) => updateSettings('ai', { creativity: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-200 dark:bg-[#333333] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                                <p className="text-xs text-slate-400 dark:text-[#BBBBBB] mt-1">Lower for factual tasks, higher for brainstorming.</p>
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tone Warmth</label>
                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{settings.ai.tone}%</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={settings.ai.tone}
                                    onChange={(e) => updateSettings('ai', { tone: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-200 dark:bg-[#333333] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                                <div className="flex justify-between text-xs text-slate-400 dark:text-[#BBBBBB] mt-1">
                                    <span>Professional</span>
                                    <span>Friendly</span>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-100 dark:border-dark-border">
                                <Toggle 
                                    label="Auto-Create Tasks" 
                                    description="Allow AI to automatically extract tasks from documents."
                                    checked={settings.ai.autoTasks}
                                    onChange={(v) => updateSettings('ai', { autoTasks: v })}
                                />
                            </div>
                        </div>
                    )}

                    {/* INTEGRATIONS */}
                    {activeSection === 'integrations' && (
                        <div className="space-y-6 animate-fade-in">
                            <IntegrationCard 
                                id="google" 
                                label="Google Drive" 
                                icon={Globe} 
                                data={settings.integrations.google} 
                            />
                            <IntegrationCard 
                                id="github" 
                                label="GitHub" 
                                icon={Monitor} 
                                data={settings.integrations.github} 
                            />
                            <IntegrationCard 
                                id="notion" 
                                label="Notion" 
                                icon={FileText} 
                                data={settings.integrations.notion} 
                            />
                        </div>
                    )}

                    {/* WORKFLOW */}
                    {activeSection === 'workflow' && (
                        <div className="space-y-6 animate-fade-in">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Default Focus Duration</label>
                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{settings.workflow.focusSessionDuration} min</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="15" 
                                    max="120" 
                                    step="5"
                                    value={settings.workflow.focusSessionDuration}
                                    onChange={(e) => updateSettings('workflow', { focusSessionDuration: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-200 dark:bg-[#333333] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Default Task Allocation</label>
                                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{settings.workflow.defaultTaskDuration} min</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="5" 
                                    max="60" 
                                    step="5"
                                    value={settings.workflow.defaultTaskDuration}
                                    onChange={(e) => updateSettings('workflow', { defaultTaskDuration: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-200 dark:bg-[#333333] rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Sticky Footer Save Button */}
                <div className="sticky bottom-0 left-0 right-0 p-4 bg-white dark:bg-dark-card border-t border-slate-100 dark:border-dark-border flex justify-end items-center gap-3">
                    <span className="text-xs text-slate-400">Autosave active</span>
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className={clsx(
                            "flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium text-sm text-white transition-all shadow-lg shadow-indigo-100 dark:shadow-none hover:shadow-indigo-200 hover:-translate-y-0.5 active:translate-y-0",
                            isSaving ? "bg-indigo-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700"
                        )}
                    >
                        {isSaving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Settings;