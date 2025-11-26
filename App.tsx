
import React, { useState, useEffect } from 'react';
import { Screen, UserState, Module, Badge, DailyChallenge } from './types';
import { LessonView } from './components/LessonView';
import { MapView } from './components/MapView';
import { AboutView } from './components/AboutView';

const INITIAL_MODULES: Module[] = [
  { id: 'm1', title: 'Ideation & Problem Solving', description: 'Identify real problems in Bharat.', icon: '💡', color: 'orange', level: 1, locked: false },
  { id: 'm2', title: 'Market Validation', description: 'Talk to customers before building.', icon: '🎯', color: 'blue', level: 1, locked: true },
  { id: 'm3', title: 'Business Structure', description: 'Sole Prop vs LLP vs Pvt Ltd.', icon: '⚖️', color: 'green', level: 2, locked: true },
  { id: 'm4', title: 'Digital Marketing', description: 'WhatsApp & Social Media growth.', icon: '📢', color: 'pink', level: 2, locked: true },
  { id: 'm5', title: 'Unit Economics', description: 'Profit, Loss & Margins.', icon: '💰', color: 'yellow', level: 3, locked: true },
  { id: 'm6', title: 'Fundraising 101', description: 'Angels, VCs & Pitch Decks.', icon: '🤝', color: 'purple', level: 3, locked: true },
  { id: 'm7', title: 'Scaling Operations', description: 'Hiring & Logistics.', icon: '🚀', color: 'red', level: 4, locked: true },
  { id: 'm8', title: 'Exit Strategy', description: 'IPO & Acquisitions.', icon: '🏁', color: 'indigo', level: 4, locked: true },
];

const INITIAL_BADGES: Badge[] = [
  { id: 'b1', name: 'First Step', icon: '🚀', description: 'Joined the movement', unlocked: true },
  { id: 'b2', name: 'Idea Machine', icon: '💡', description: 'Completed Ideation', unlocked: false },
  { id: 'b3', name: 'Customer Whisperer', icon: '🗣️', description: 'Finished Market Validation', unlocked: false },
  { id: 'b4', name: 'Legal Eagle', icon: '⚖️', description: 'Mastered Regulations', unlocked: false },
  { id: 'b5', name: 'Funded', icon: '💰', description: 'Learned Fundraising', unlocked: false },
  { id: 'b6', name: 'Unicorn', icon: '🦄', description: 'Completed all modules', unlocked: false },
];

const INITIAL_CHALLENGES: DailyChallenge[] = [
  { id: 'c1', text: 'Complete 1 Lesson', current: 0, total: 1, reward: 50, completed: false },
  { id: 'c2', text: 'Earn 100 XP', current: 20, total: 100, reward: 30, completed: false },
  { id: 'c3', text: 'Perfect Score Streak', current: 0, total: 3, reward: 100, completed: false },
];

const INITIAL_USER: UserState = {
  name: 'Founder',
  district: 'Not Set',
  streak: 1,
  xp: 0,
  hearts: 5,
  gems: 100,
  completedLessons: [],
  currentModuleId: 'm1',
  badges: INITIAL_BADGES,
  dailyChallenges: INITIAL_CHALLENGES,
  lastActiveDate: new Date().toISOString()
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.ONBOARDING);
  const [user, setUser] = useState<UserState>(INITIAL_USER);
  const [modules, setModules] = useState<Module[]>(INITIAL_MODULES);
  const [activeModule, setActiveModule] = useState<Module | null>(null);

  useEffect(() => {
    const savedUserString = localStorage.getItem('founder_saathi_user');
    if (savedUserString) {
      const savedUser: UserState = JSON.parse(savedUserString);
      
      // --- Streak Logic ---
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Normalize to midnight

      const lastActive = savedUser.lastActiveDate ? new Date(savedUser.lastActiveDate) : new Date();
      lastActive.setHours(0, 0, 0, 0);

      const diffTime = Math.abs(today.getTime() - lastActive.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let newStreak = savedUser.streak;

      if (diffDays === 1) {
        // Logged in the next day: Increment streak
        newStreak += 1;
      } else if (diffDays > 1) {
        // Missed a day: Reset streak
        newStreak = 1;
      }
      // If diffDays === 0, do nothing (same day login)

      const updatedUser = {
        ...savedUser,
        streak: newStreak,
        lastActiveDate: new Date().toISOString()
      };

      // Persist streak update immediately
      localStorage.setItem('founder_saathi_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setScreen(Screen.HOME);
    }
  }, []);

  useEffect(() => {
    if (user.district !== 'Not Set') {
      localStorage.setItem('founder_saathi_user', JSON.stringify(user));
    }
    
    setModules(prev => prev.map((m, idx) => {
      if (idx === 0) return m;
      const prevModuleId = prev[idx - 1].id;
      if (user.completedLessons.includes(prevModuleId)) {
        return { ...m, locked: false };
      }
      return m;
    }));
  }, [user]);

  const handleOnboardingComplete = (name: string, district: string) => {
    const newUser = { 
      ...user, 
      name, 
      district,
      lastActiveDate: new Date().toISOString() 
    };
    setUser(newUser);
    localStorage.setItem('founder_saathi_user', JSON.stringify(newUser));
    setScreen(Screen.HOME);
  };

  const handleModuleClick = (moduleId: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (module) {
      setActiveModule(module);
      setScreen(Screen.LESSON);
    }
  };

  const handleLessonComplete = (score: number, earnedXp: number) => {
    if (!activeModule) return;
    setUser(prev => {
      const isNewCompletion = !prev.completedLessons.includes(activeModule.id);
      
      // Unlock badge logic
      let updatedBadges = [...prev.badges];
      if (activeModule.id === 'm1' && isNewCompletion) {
        updatedBadges = updatedBadges.map(b => b.id === 'b2' ? { ...b, unlocked: true } : b);
      }

      // Challenge Logic (Simple increments)
      const updatedChallenges = prev.dailyChallenges.map(c => {
         if (c.id === 'c1' && !c.completed) return { ...c, current: 1, completed: true };
         if (c.id === 'c2' && !c.completed) {
            const newCurrent = c.current + earnedXp;
            return { ...c, current: newCurrent, completed: newCurrent >= c.total };
         }
         return c;
      });

      return {
        ...prev,
        xp: prev.xp + earnedXp,
        gems: prev.gems + (score * 5),
        completedLessons: isNewCompletion ? [...prev.completedLessons, activeModule.id] : prev.completedLessons,
        currentModuleId: activeModule.id,
        badges: updatedBadges,
        dailyChallenges: updatedChallenges
      };
    });
    setScreen(Screen.HOME);
    setActiveModule(null);
  };

  const handleLoseHeart = () => {
    setUser(prev => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1)
    }));
  };

  // --- Views ---

  if (screen === Screen.ONBOARDING) {
    return (
      <div className="min-h-screen bg-bharat-bg flex">
        {/* Left Side - Visual */}
        <div className="w-1/2 bg-bharat-green flex flex-col justify-center items-center p-12 text-white relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                 <path d="M0 100 L100 0 L100 100 Z" fill="currentColor" />
                 <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="2" fill="none" />
              </svg>
           </div>
           <div className="z-10 text-center">
             <h1 className="text-6xl font-bold mb-6 font-sans">FounderSaathi</h1>
             <div className="w-32 h-1 bg-bharat-orange mx-auto mb-6 rounded-full"></div>
             <p className="text-xl text-bharat-lightGreen max-w-lg">
               Building the next generation of Indian entrepreneurs. From District to Unicorn.
             </p>
           </div>
        </div>

        {/* Right Side - Form */}
        <div className="w-1/2 flex items-center justify-center p-12">
          <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-bharat-lightOrange">
            <h2 className="text-3xl font-bold text-bharat-green mb-2">Welcome, Future Founder</h2>
            <p className="text-gray-500 mb-8">Let's set up your profile for the Bharat Project.</p>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleOnboardingComplete(
                formData.get('name') as string || 'Founder',
                formData.get('district') as string || 'India'
              );
            }} className="space-y-6">
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Full Name</label>
                <input name="name" type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bharat-orange focus:border-bharat-orange outline-none transition-all bg-bharat-bg" placeholder="e.g. Rahul Kumar" required />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Your District</label>
                <input name="district" type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-bharat-orange focus:border-bharat-orange outline-none transition-all bg-bharat-bg" placeholder="e.g. Indore, Madhya Pradesh" required />
              </div>

              <button type="submit" className="w-full bg-bharat-green text-white font-bold py-4 rounded-xl shadow-lg hover:bg-emerald-900 transition-all transform hover:-translate-y-1">
                Join The Movement
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Layout for Desktop
  return (
    <div className="flex h-screen bg-bharat-bg text-gray-800 font-sans overflow-hidden">
      
      {/* 1. LEFT SIDEBAR */}
      <aside className="w-64 bg-bharat-green text-white flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b border-emerald-800">
          <h1 className="text-2xl font-bold tracking-tight text-white">FounderSaathi</h1>
          <div className="text-xs text-bharat-lightGreen mt-1 uppercase tracking-wider">The Bharat Project</div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem icon="🏠" label="Dashboard" active={screen === Screen.HOME} onClick={() => { if(screen !== Screen.LESSON) setScreen(Screen.HOME); }} />
          <SidebarItem icon="ℹ️" label="About Mission" active={screen === Screen.ABOUT} onClick={() => { if(screen !== Screen.LESSON) setScreen(Screen.ABOUT); }} />
          <SidebarItem icon="📚" label="My Library" />
          <SidebarItem icon="🏆" label="Leaderboard" />
          <SidebarItem icon="💼" label="Investors" />
        </nav>

        <div className="p-4 bg-emerald-800 m-4 rounded-xl border border-emerald-700">
          <div className="flex items-center space-x-3 mb-3">
             <div className="w-10 h-10 rounded-full bg-bharat-orange flex items-center justify-center text-lg font-bold text-white shadow-md">
               {user.name.charAt(0)}
             </div>
             <div>
               <div className="font-bold text-sm text-white">{user.name}</div>
               <div className="text-xs text-emerald-200">{user.district}</div>
             </div>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col min-w-0 bg-bharat-bg relative">
        
        {/* Top Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-bharat-lightOrange flex items-center justify-between px-8 shadow-sm z-10">
           <div>
             <div className="font-bold text-bharat-green text-sm uppercase tracking-wide">
               {screen === Screen.LESSON ? "Active Session" : "Mission Control"}
             </div>
             <div className="text-xl font-bold text-gray-900">
                {screen === Screen.LESSON ? activeModule?.title : 
                 screen === Screen.ABOUT ? "About FounderSaathi" : 
                 "Idea to IPO Journey"}
             </div>
           </div>
           
           <div className="flex items-center space-x-8">
              <StatDisplay icon="🔥" value={user.streak} label="Streak" color="text-bharat-orange" />
              <StatDisplay icon="💎" value={user.gems} label="Capital" color="text-blue-600" />
              <StatDisplay icon="⚡" value={user.xp} label="XP" color="text-yellow-600" />
              <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full border border-red-100 cursor-pointer hover:bg-red-100 transition-colors shadow-sm">
                <span className="text-red-500 text-xl">❤️</span>
                <span className="font-bold text-red-600">{user.hearts}</span>
              </div>
           </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden relative">
          {screen === Screen.LESSON && activeModule ? (
             <div className="absolute inset-0 z-50 bg-bharat-bg">
               <LessonView
                 moduleId={activeModule.id}
                 moduleTitle={activeModule.title}
                 userDistrict={user.district}
                 onComplete={handleLessonComplete}
                 onExit={() => setScreen(Screen.HOME)}
                 loseHeart={handleLoseHeart}
                 hearts={user.hearts}
               />
             </div>
          ) : screen === Screen.ABOUT ? (
             <AboutView />
          ) : (
             <MapView 
               modules={modules}
               currentModuleId={user.currentModuleId}
               onModuleClick={handleModuleClick}
               userXP={user.xp}
               userName={user.name}
               streak={user.streak}
             />
          )}
        </div>
      </main>

      {/* 3. RIGHT PANEL (STATS & COMMUNITY) */}
      <aside className="w-80 bg-white border-l border-bharat-lightOrange p-6 flex flex-col overflow-y-auto hidden lg:flex shadow-xl z-10">
         <div className="mb-8">
           <h3 className="text-xs font-bold text-bharat-orange uppercase tracking-wider mb-4 border-b border-bharat-lightOrange pb-2">Mission 10 Lakh</h3>
           <div className="bg-bharat-lightGreen rounded-xl p-5 border border-emerald-100 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-2 opacity-10 text-5xl text-bharat-green">🚀</div>
             <div className="relative z-10">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-3xl font-bold text-bharat-green">14,205</span>
                </div>
                <div className="text-xs text-emerald-700 font-bold uppercase mb-3">Founders Joined</div>
                <div className="w-full bg-white rounded-full h-2">
                  <div className="bg-bharat-green h-2 rounded-full" style={{ width: '1.4%' }}></div>
                </div>
             </div>
           </div>
         </div>

         {/* Daily Quests */}
         <div className="mb-8">
           <div className="flex justify-between items-center mb-4 border-b border-bharat-lightOrange pb-2">
             <h3 className="text-xs font-bold text-bharat-orange uppercase tracking-wider">Daily Quests</h3>
             <span className="text-[10px] bg-bharat-orange text-white px-2 py-0.5 rounded-full">3h left</span>
           </div>
           
           <div className="space-y-4">
             {user.dailyChallenges.map((challenge) => (
               <div key={challenge.id} className="bg-gray-50 border border-gray-100 p-4 rounded-xl shadow-sm">
                 <div className="flex justify-between items-start mb-2">
                   <div className="text-sm font-bold text-gray-800">{challenge.text}</div>
                   <div className="flex items-center text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-1 rounded-lg border border-yellow-100">
                     <span>⚡</span>
                     <span className="ml-1">+{challenge.reward}</span>
                   </div>
                 </div>
                 <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                   <div 
                     className={`h-2 rounded-full transition-all duration-500 ${challenge.completed ? 'bg-green-500' : 'bg-bharat-orange'}`} 
                     style={{ width: `${Math.min(100, (challenge.current / challenge.total) * 100)}%` }}
                   ></div>
                 </div>
                 <div className="flex justify-between text-[10px] font-medium text-gray-500">
                    <span>{challenge.current} / {challenge.total}</span>
                    {challenge.completed && <span className="text-green-600 font-bold">COMPLETED</span>}
                 </div>
               </div>
             ))}
           </div>
         </div>

         {/* Achievements Badges */}
         <div className="mb-8">
           <h3 className="text-xs font-bold text-bharat-orange uppercase tracking-wider mb-4 border-b border-bharat-lightOrange pb-2">Achievements</h3>
           <div className="grid grid-cols-4 gap-3">
             {user.badges.map((badge) => (
               <div key={badge.id} className="flex flex-col items-center group relative cursor-pointer">
                 <div className={`
                   w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2 transition-all
                   ${badge.unlocked 
                     ? 'bg-white border-bharat-orange text-bharat-orange shadow-md' 
                     : 'bg-gray-100 border-gray-200 text-gray-300 grayscale'
                   }
                 `}>
                   {badge.icon}
                 </div>
                 {/* Tooltip */}
                 <div className="absolute bottom-full mb-2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity w-32 text-center pointer-events-none z-20">
                   <div className="font-bold">{badge.name}</div>
                   <div className="font-light">{badge.description}</div>
                   <div className="text-[9px] mt-1 text-gray-400">{badge.unlocked ? 'Unlocked' : 'Locked'}</div>
                 </div>
               </div>
             ))}
           </div>
         </div>

         <div className="mt-auto bg-bharat-green rounded-xl p-6 text-white relative overflow-hidden group cursor-pointer shadow-lg hover:shadow-2xl transition-all">
           <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-bharat-orange rounded-full opacity-20 group-hover:scale-150 transition-transform"></div>
           <h3 className="font-bold text-lg mb-1 relative z-10">Submit Your Idea</h3>
           <p className="text-emerald-100 text-sm mb-4 relative z-10">Get validated by top mentors.</p>
           <button className="text-xs font-bold bg-white text-bharat-green px-4 py-2 rounded shadow hover:bg-gray-100 relative z-10">Start Application</button>
         </div>
      </aside>
    </div>
  );
};

// Sub-components for Cleaner Layout

const SidebarItem: React.FC<{ icon: string, label: string, active?: boolean, onClick?: () => void }> = ({ icon, label, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all border border-transparent
      ${active 
        ? 'bg-emerald-800 text-white shadow-inner border-emerald-700' 
        : 'text-emerald-100 hover:bg-emerald-800 hover:text-white'
      }`}
  >
    <span className="text-xl opacity-90">{icon}</span>
    <span className="font-medium tracking-wide">{label}</span>
  </button>
);

const StatDisplay: React.FC<{ icon: string, value: number, label: string, color: string }> = ({ icon, value, label, color }) => (
  <div className="flex flex-col items-center group cursor-help relative">
     <div className={`flex items-center space-x-1 font-bold text-lg ${color}`}>
       <span>{icon}</span>
       <span>{value}</span>
     </div>
     <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wide">{label}</span>
  </div>
);

export default App;
