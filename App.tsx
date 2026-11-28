import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { addJob as addJobRecord, addWorker as addWorkerRecord, Application, createApplication, deleteJob, deleteWorker, getApplications, getJobs, getMyJobs, getMyWorkers, getPendingJobs, getPendingWorkers, getWorkers, Job, setJobStatus, setWorkerStatus, updateApplication, updateJob, updateWorker, Worker } from './lib/data';
import { supabase } from './lib/supabase';

type Language = 'en' | 'kn';
type Screen = 'home' | 'worker' | 'job' | 'mine' | 'admin';
const copy = {
  en: {
    title: 'Krushi Sahaaya', subtitle: 'Find trusted agricultural workers near you', heroTitle: 'Work together. Grow together.', heroText: 'Connect farmers with reliable local labour teams.', farmer: 'I need workers', worker: 'I am a worker', teams: 'Available teams', jobs: 'Recent jobs', browse: 'Browse all',
    teamExample: 'Ravi team · 8 workers', teamMeta: 'Harvesting · Available this week', jobExample: 'Groundnut harvesting', jobMeta: 'Hassan · 10 workers · ₹450/day', workerTitle: 'Register as a worker', workerIntro: 'Create a profile so nearby farmers can contact you.', name: 'Full name', phone: 'Phone number', village: 'Village', skill: 'Main work skill', team: 'Team size', individual: 'I work alone', teamOption: 'I work in a team', saveWorker: 'Save worker profile', jobTitle: 'Post an agriculture job', jobIntro: 'Tell local workers what help you need.', workType: 'Work type', location: 'Work location', workersNeeded: 'Workers needed', dailyWage: 'Daily wage per worker', postJob: 'Post job', back: 'Back to home', saved: 'Worker profile saved on this device.', posted: 'Job saved on this device.', placeholderName: 'e.g. Ramesh Kumar', placeholderPhone: '10-digit phone number', placeholderVillage: 'Village, taluk', placeholderSkill: 'e.g. harvesting, weeding', placeholderLocation: 'Village or farm location', searchPlaceholder: 'Search village, skill, or work type', noWorkers: 'No worker profiles saved yet.', noJobs: 'No jobs posted yet.', noMatches: 'No matching results found.', required: 'Please fill in all required fields.', saving: 'Saving…', call: 'Call',
  },
  kn: {
    title: 'ಕೃಷಿ ಸಹಾಯ', subtitle: 'ನಿಮ್ಮ ಹತ್ತಿರದ ನಂಬಿಕಸ್ಥ ಕೃಷಿ ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ', heroTitle: 'ಒಟ್ಟಿಗೆ ಕೆಲಸ, ಒಟ್ಟಿಗೆ ಬೆಳವಣಿಗೆ.', heroText: 'ರೈತರನ್ನು ನಂಬಿಕಸ್ಥ ಸ್ಥಳೀಯ ಕಾರ್ಮಿಕ ತಂಡಗಳೊಂದಿಗೆ ಸಂಪರ್ಕಿಸಿ.', farmer: 'ನನಗೆ ಕಾರ್ಮಿಕರು ಬೇಕು', worker: 'ನಾನು ಕಾರ್ಮಿಕ', teams: 'ಲಭ್ಯವಿರುವ ತಂಡಗಳು', jobs: 'ಇತ್ತೀಚಿನ ಕೆಲಸಗಳು', browse: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ',
    teamExample: 'ರವಿ ತಂಡ · 8 ಕಾರ್ಮಿಕರು', teamMeta: 'ಕೊಯ್ಲು ಕೆಲಸ · ಈ ವಾರ ಲಭ್ಯವಿದೆ', jobExample: 'ಕಡಲೆಕಾಯಿ ಕೊಯ್ಲು', jobMeta: 'ಹಾಸನ · 10 ಕಾರ್ಮಿಕರು · ₹450/ದಿನ', workerTitle: 'ಕಾರ್ಮಿಕರಾಗಿ ನೋಂದಾಯಿಸಿ', workerIntro: 'ಹತ್ತಿರದ ರೈತರು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಪ್ರೊಫೈಲ್ ರಚಿಸಿ.', name: 'ಪೂರ್ಣ ಹೆಸರು', phone: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ', village: 'ಗ್ರಾಮ', skill: 'ಮುಖ್ಯ ಕೆಲಸದ ಕೌಶಲ್ಯ', team: 'ತಂಡದ ಗಾತ್ರ', individual: 'ನಾನು ಒಬ್ಬಂಟಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ', teamOption: 'ನಾನು ತಂಡದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ', saveWorker: 'ಕಾರ್ಮಿಕ ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', jobTitle: 'ಕೃಷಿ ಕೆಲಸ ಪ್ರಕಟಿಸಿ', jobIntro: 'ನಿಮಗೆ ಬೇಕಾದ ಸಹಾಯದ ವಿವರಗಳನ್ನು ನೀಡಿ.', workType: 'ಕೆಲಸದ ಪ್ರಕಾರ', location: 'ಕೆಲಸದ ಸ್ಥಳ', workersNeeded: 'ಬೇಕಾದ ಕಾರ್ಮಿಕರು', dailyWage: 'ಪ್ರತಿ ಕಾರ್ಮಿಕನ ದಿನದ ಕೂಲಿ', postJob: 'ಕೆಲಸ ಪ್ರಕಟಿಸಿ', back: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ', saved: 'ಕಾರ್ಮಿಕರ ಪ್ರೊಫೈಲ್ ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.', posted: 'ಕೆಲಸದ ವಿವರಗಳು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.', placeholderName: 'ಉದಾ. ರಮೇಶ್ ಕುಮಾರ್', placeholderPhone: '10 ಅಂಕಿಯ ದೂರವಾಣಿ ಸಂಖ್ಯೆ', placeholderVillage: 'ಗ್ರಾಮ, ತಾಲೂಕು', placeholderSkill: 'ಉದಾ. ಕೊಯ್ಲು, ಕಳೆ ತೆಗೆಯುವುದು', placeholderLocation: 'ಗ್ರಾಮ ಅಥವಾ ಜಮೀನಿನ ಸ್ಥಳ', searchPlaceholder: 'ಗ್ರಾಮ, ಕೌಶಲ್ಯ ಅಥವಾ ಕೆಲಸ ಹುಡುಕಿ', noWorkers: 'ಇನ್ನೂ ಯಾವುದೇ ಕಾರ್ಮಿಕರ ಪ್ರೊಫೈಲ್ ಇಲ್ಲ.', noJobs: 'ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸ ಪ್ರಕಟವಾಗಿಲ್ಲ.', noMatches: 'ಯಾವುದೇ ಫಲಿತಾಂಶ ಕಂಡುಬಂದಿಲ್ಲ.', required: 'ದಯವಿಟ್ಟು ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.', saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…', call: 'ಕರೆ ಮಾಡಿ',
  },
};

const authCopy = {
  en: { guest: 'Guest mode', guestText: 'Browse and use the pilot without an account.', account: 'Optional account', signIn: 'Sign in', signUp: 'Create account', signOut: 'Sign out', email: 'Email', password: 'Password', submitSignIn: 'Sign in', submitSignUp: 'Create account', switchToSignUp: 'Need an account? Create one', switchToSignIn: 'Already have an account? Sign in', accountCreated: 'Account created. Check your email if confirmation is required.', signedIn: 'You are signed in.', signedOut: 'Signed out.', authRequired: 'Enter your email and password.', authError: 'Could not complete this request.' },
  kn: { guest: 'ಅತಿಥಿ ಮೋಡ್', guestText: 'ಖಾತೆಯಿಲ್ಲದೆ ಆ್ಯಪ್ ಬಳಸಿ.', account: 'ಐಚ್ಛಿಕ ಖಾತೆ', signIn: 'ಲಾಗಿನ್', signUp: 'ಖಾತೆ ರಚಿಸಿ', signOut: 'ಲಾಗ್ ಔಟ್', email: 'ಇಮೇಲ್', password: 'ಪಾಸ್‌ವರ್ಡ್', submitSignIn: 'ಲಾಗಿನ್', submitSignUp: 'ಖಾತೆ ರಚಿಸಿ', switchToSignUp: 'ಖಾತೆ ಬೇಕೇ? ರಚಿಸಿ', switchToSignIn: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಲಾಗಿನ್', accountCreated: 'ಖಾತೆ ರಚಿಸಲಾಗಿದೆ. ದೃಢೀಕರಣ ಬೇಕಾದರೆ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ.', signedIn: 'ನೀವು ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ.', signedOut: 'ಲಾಗ್ ಔಟ್ ಆಗಿದೆ.', authRequired: 'ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.', authError: 'ವಿನಂತಿ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.' },
};
const properKannada = { ...copy.en, title: 'ಕೃಷಿ ಸಹಾಯ', subtitle: 'ನಿಮ್ಮ ಹತ್ತಿರದ ವಿಶ್ವಾಸಾರ್ಹ ಕೃಷಿ ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ', heroTitle: 'ಒಟ್ಟಿಗೆ ಕೆಲಸ, ಒಟ್ಟಿಗೆ ಬೆಳವಣಿಗೆ.', heroText: 'ರೈತರು ಮತ್ತು ಸ್ಥಳೀಯ ಕಾರ್ಮಿಕ ತಂಡಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ.', farmer: 'ನನಗೆ ಕಾರ್ಮಿಕರು ಬೇಕು', worker: 'ನಾನು ಕಾರ್ಮಿಕ', teams: 'ಲಭ್ಯವಿರುವ ತಂಡಗಳು', jobs: 'ಇತ್ತೀಚಿನ ಕೆಲಸಗಳು', browse: 'ಎಲ್ಲವನ್ನೂ ನೋಡಿ', workerTitle: 'ಕಾರ್ಮಿಕರಾಗಿ ನೋಂದಾಯಿಸಿ', workerIntro: 'ಹತ್ತಿರದ ರೈತರು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಲು ಪ್ರೊಫೈಲ್ ರಚಿಸಿ.', name: 'ಪೂರ್ಣ ಹೆಸರು', phone: 'ದೂರವಾಣಿ ಸಂಖ್ಯೆ', village: 'ಗ್ರಾಮ', skill: 'ಮುಖ್ಯ ಕೆಲಸದ ಕೌಶಲ್ಯ', team: 'ತಂಡದ ಗಾತ್ರ', individual: 'ನಾನು ಒಬ್ಬಂಟಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ', teamOption: 'ನಾನು ತಂಡದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೇನೆ', saveWorker: 'ಕಾರ್ಮಿಕ ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ', jobTitle: 'ಕೃಷಿ ಕೆಲಸ ಪ್ರಕಟಿಸಿ', jobIntro: 'ನಿಮಗೆ ಬೇಕಾದ ಸಹಾಯದ ವಿವರಗಳನ್ನು ನೀಡಿ.', workType: 'ಕೆಲಸದ ಪ್ರಕಾರ', location: 'ಕೆಲಸದ ಸ್ಥಳ', workersNeeded: 'ಬೇಕಾದ ಕಾರ್ಮಿಕರು', dailyWage: 'ಪ್ರತಿ ಕಾರ್ಮಿಕನ ದಿನಗೂಲಿ', postJob: 'ಕೆಲಸ ಪ್ರಕಟಿಸಿ', back: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ', saved: 'ಕಾರ್ಮಿಕ ಪ್ರೊಫೈಲ್ ಉಳಿಸಲಾಗಿದೆ.', posted: 'ಕೆಲಸದ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.', placeholderName: 'ಉದಾ. ರಮೇಶ್ ಕುಮಾರ್', placeholderPhone: '10 ಅಂಕಿಯ ದೂರವಾಣಿ ಸಂಖ್ಯೆ', placeholderVillage: 'ಗ್ರಾಮ, ತಾಲ್ಲೂಕು', placeholderSkill: 'ಉದಾ. ಕೊಯ್ಲು, ಕಳೆ ತೆಗೆಯುವುದು', placeholderLocation: 'ಗ್ರಾಮ ಅಥವಾ ಜಮೀನಿನ ಸ್ಥಳ', searchPlaceholder: 'ಗ್ರಾಮ, ಕೌಶಲ್ಯ ಅಥವಾ ಕೆಲಸ ಹುಡುಕಿ', noWorkers: 'ಇನ್ನೂ ಯಾವುದೇ ಕಾರ್ಮಿಕ ಪ್ರೊಫೈಲ್ ಇಲ್ಲ.', noJobs: 'ಇನ್ನೂ ಯಾವುದೇ ಕೆಲಸ ಪ್ರಕಟವಾಗಿಲ್ಲ.', noMatches: 'ಯಾವುದೇ ಫಲಿತಾಂಶ ಕಂಡುಬಂದಿಲ್ಲ.', required: 'ದಯವಿಟ್ಟು ಅಗತ್ಯವಿರುವ ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ.', saving: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…', call: 'ಕರೆ ಮಾಡಿ' };
const properAuthKn = { guest: 'ಅತಿಥಿ ಮೋಡ್', guestText: 'ಖಾತೆಯಿಲ್ಲದೆ ಪೈಲಟ್ ಆ್ಯಪ್ ಬಳಸಿ.', account: 'ಐಚ್ಛಿಕ ಖಾತೆ', signIn: 'ಲಾಗಿನ್', signUp: 'ಖಾತೆ ರಚಿಸಿ', signOut: 'ಲಾಗ್ ಔಟ್', email: 'ಇಮೇಲ್', password: 'ಪಾಸ್‌ವರ್ಡ್', submitSignIn: 'ಲಾಗಿನ್', submitSignUp: 'ಖಾತೆ ರಚಿಸಿ', switchToSignUp: 'ಖಾತೆ ಬೇಕೇ? ರಚಿಸಿ', switchToSignIn: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ? ಲಾಗಿನ್', accountCreated: 'ಖಾತೆ ರಚಿಸಲಾಗಿದೆ. ದೃಢೀಕರಣ ಬೇಕಾದರೆ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ.', signedIn: 'ನೀವು ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ.', signedOut: 'ಲಾಗ್ ಔಟ್ ಆಗಿದೆ.', authRequired: 'ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.', authError: 'ವಿನಂತಿ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ.' };

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [screen, setScreen] = useState<Screen>('home');
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [sessionEmail, setSessionEmail] = useState('');
  const [myWorkers, setMyWorkers] = useState<Worker[]>([]);
  const [myJobs, setMyJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingWorkers, setPendingWorkers] = useState<Worker[]>([]);
  const [pendingJobs, setPendingJobs] = useState<Job[]>([]);
  const t = language === 'kn' ? properKannada : copy.en;

  useEffect(() => { Promise.all([getWorkers(), getJobs()]).then(([savedWorkers, savedJobs]) => { setWorkers(savedWorkers); setJobs(savedJobs); }); }, []);
  useEffect(() => {
    if (!supabase) return;
    const loadSession = async (nextSession: Session | null) => { const admin = nextSession?.user.app_metadata?.role === 'admin'; setSessionEmail(nextSession?.user.email ?? ''); setIsAdmin(admin); const ownedWorkers = nextSession ? await getMyWorkers() : []; const ownedJobs = nextSession ? await getMyJobs() : []; setMyWorkers(ownedWorkers); setMyJobs(ownedJobs); setApplications(nextSession ? await getApplications(ownedJobs.map((job) => job.id)) : []); if (admin) { setPendingWorkers(await getPendingWorkers()); setPendingJobs(await getPendingJobs()); } else { setPendingWorkers([]); setPendingJobs([]); } };
    supabase.auth.getSession().then(({ data }) => loadSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => { void loadSession(nextSession); });
    return () => listener.subscription.unsubscribe();
  }, []);

  const addWorker = async (worker: Omit<Worker, 'id'>) => {
    const saved = await addWorkerRecord(worker);
    setWorkers((current) => [saved, ...current]);
  };
  const addJob = async (job: Omit<Job, 'id'>) => {
    const saved = await addJobRecord(job);
    setJobs((current) => [saved, ...current]);
  };

  return <ScrollView contentContainerStyle={styles.container}>
    <View style={styles.header}><Pressable onPress={() => setScreen('home')}><Text style={styles.brand}>{t.title}</Text></Pressable><View style={styles.languageToggle}>{(['en', 'kn'] as Language[]).map((item) => <Pressable key={item} onPress={() => setLanguage(item)} style={[styles.languageButton, language === item && styles.activeLanguage]}><Text style={[styles.languageText, language === item && styles.activeLanguageText]}>{item === 'en' ? 'EN' : 'ಕನ್ನಡ'}</Text></Pressable>)}</View></View>
    {screen === 'home' ? <Home language={language} t={t} workers={workers} jobs={jobs} onWorker={() => setScreen('worker')} onJob={() => setScreen('job')} onMine={() => setScreen('mine')} onAdmin={() => setScreen('admin')} isAdmin={isAdmin} sessionEmail={sessionEmail} onEmailChange={setSessionEmail} /> : screen === 'mine' ? <MyListings t={t} workers={myWorkers} jobs={myJobs} applications={applications} sessionEmail={sessionEmail} onBack={() => setScreen('home')} onRefresh={async () => { const ownedWorkers = await getMyWorkers(); const ownedJobs = await getMyJobs(); setMyWorkers(ownedWorkers); setMyJobs(ownedJobs); setApplications(await getApplications(ownedJobs.map((job) => job.id))); }} /> : screen === 'admin' ? <AdminPanel language={language} workers={pendingWorkers} jobs={pendingJobs} onBack={() => setScreen('home')} onWorkerStatus={async (id, status) => { await setWorkerStatus(id, status); setPendingWorkers(await getPendingWorkers()); }} onJobStatus={async (id, status) => { await setJobStatus(id, status); setPendingJobs(await getPendingJobs()); }} /> : <FormScreen t={t} screen={screen} onBack={() => setScreen('home')} onWorkerSave={addWorker} onJobSave={addJob} />}
    <Footer />
    <StatusBar style="auto" />
  </ScrollView>;
}

function Home({ language, t, workers, jobs, onWorker, onJob, onMine, onAdmin, isAdmin, sessionEmail, onEmailChange }: { language: Language; t: typeof copy.en; workers: Worker[]; jobs: Job[]; onWorker: () => void; onJob: () => void; onMine: () => void; onAdmin: () => void; isAdmin: boolean; sessionEmail: string; onEmailChange: (email: string) => void }) {
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLowerCase();
  const filteredWorkers = workers.filter((worker) => `${worker.name} ${worker.village} ${worker.skill} ${worker.team}`.toLowerCase().includes(normalizedQuery));
  const filteredJobs = jobs.filter((job) => `${job.workType} ${job.location} ${job.count} ${job.wage}`.toLowerCase().includes(normalizedQuery));
  return <>
    <Text style={styles.subtitle}>{t.subtitle}</Text><LiveClock language={language} /><View style={styles.hero}><Text style={styles.heroTitle}>{t.heroTitle}</Text><Text style={styles.heroText}>{t.heroText}</Text></View>
    <AuthPanel language={language} sessionEmail={sessionEmail} onEmailChange={onEmailChange} />
    {sessionEmail ? <Pressable onPress={onMine} style={authStyles.myListingsButton}><Text style={authStyles.myListingsText}>My listings</Text></Pressable> : null}
    {isAdmin ? <Pressable onPress={onAdmin} style={authStyles.adminButton}><Text style={authStyles.adminText}>Admin moderation</Text></Pressable> : null}
    <View style={styles.actionRow}><Pressable onPress={onJob} style={[styles.actionCard, styles.primaryCard]}><Text style={styles.primaryActionText}>{t.farmer}</Text></Pressable><Pressable onPress={onWorker} style={styles.actionCard}><Text style={styles.actionText}>{t.worker}</Text></Pressable></View>
    <TextInput value={query} onChangeText={setQuery} placeholder={t.searchPlaceholder} placeholderTextColor="#91a197" style={styles.searchInput} />
    <SectionTitle title={t.teams} action={t.browse} />{workers.length === 0 ? <InfoCard title={t.teamExample} meta={t.teamMeta} detail={t.noWorkers} /> : filteredWorkers.length === 0 ? <InfoCard title={t.noMatches} meta="" detail="" /> : filteredWorkers.map((worker) => <WorkerCard key={worker.id} worker={worker} callLabel={t.call} />)}
    <SectionTitle title={t.jobs} action={t.browse} />{jobs.length === 0 ? <InfoCard title={t.jobExample} meta={t.jobMeta} detail={t.noJobs} /> : filteredJobs.length === 0 ? <InfoCard title={t.noMatches} meta="" detail="" /> : filteredJobs.map((job) => <JobCard key={job.id} job={job} />)}
  </>;
  return <>
    <Text style={styles.subtitle}>{t.subtitle}</Text><View style={styles.hero}><Text style={styles.heroTitle}>{t.heroTitle}</Text><Text style={styles.heroText}>{t.heroText}</Text></View>
    <AuthPanel language={language} sessionEmail={sessionEmail} onEmailChange={onEmailChange} />
    {sessionEmail ? <Pressable onPress={onMine} style={authStyles.myListingsButton}><Text style={authStyles.myListingsText}>{language === 'en' ? 'My listings' : 'ನನ್ನ ಪಟ್ಟಿಗಳು'}</Text></Pressable> : null}
    {isAdmin ? <Pressable onPress={onAdmin} style={authStyles.adminButton}><Text style={authStyles.adminText}>{language === 'en' ? 'Admin moderation' : 'ನಿರ್ವಹಣೆ'}</Text></Pressable> : null}
    <View style={styles.actionRow}><Pressable onPress={onJob} style={[styles.actionCard, styles.primaryCard]}><Text style={styles.actionIcon}>🌾</Text><Text style={styles.primaryActionText}>{t.farmer}</Text></Pressable><Pressable onPress={onWorker} style={styles.actionCard}><Text style={styles.actionIcon}>👥</Text><Text style={styles.actionText}>{t.worker}</Text></Pressable></View>
    <TextInput value={query} onChangeText={setQuery} placeholder={t.searchPlaceholder} placeholderTextColor="#91a197" style={styles.searchInput} />
    <SectionTitle title={t.teams} action={t.browse} />{workers.length === 0 ? <InfoCard title={t.teamExample} meta={t.teamMeta} detail={t.noWorkers} /> : filteredWorkers.length === 0 ? <InfoCard title={t.noMatches} meta="" detail="" /> : filteredWorkers.map((worker) => <WorkerCard key={worker.id} worker={worker} callLabel={t.call} />)}
    <SectionTitle title={t.jobs} action={t.browse} />{jobs.length === 0 ? <InfoCard title={t.jobExample} meta={t.jobMeta} detail={t.noJobs} /> : filteredJobs.length === 0 ? <InfoCard title={t.noMatches} meta="" detail="" /> : filteredJobs.map((job) => <InfoCard key={job.id} title={job.workType} meta={`${job.location} · ${job.count} workers · ₹${job.wage}/day`} detail="📅 Open job" />)}
  </>;
}

function LiveClock({ language }: { language: Language }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const locale = language === 'kn' ? 'kn-IN' : 'en-IN';
  const date = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  return <View style={styles.clockPanel}><View><Text style={styles.clockEyebrow}>{language === 'kn' ? 'ಸ್ಥಳೀಯ ಸಮಯ' : 'LOCAL TIME'}</Text><Text style={styles.clockDate}>{date}</Text></View><Text style={styles.clockTime}>{time}</Text></View>;
}

function Footer() {
  return <View style={styles.footer}><View style={styles.footerRule} /><Text style={styles.footerText}>Developed by <Text style={styles.footerName}>Vinumahanthesh G</Text></Text></View>;
}

function AdminPanel({ language, workers, jobs, onBack, onWorkerStatus, onJobStatus }: { language: Language; workers: Worker[]; jobs: Job[]; onBack: () => void; onWorkerStatus: (id: string, status: 'approved' | 'rejected') => Promise<void>; onJobStatus: (id: string, status: 'approved' | 'rejected') => Promise<void> }) {
  const approve = language === 'en' ? 'Approve' : 'ಅನುಮೋದಿಸಿ';
  const reject = language === 'en' ? 'Reject' : 'ತಿರಸ್ಕರಿಸಿ';
  return <View><Pressable onPress={onBack}><Text style={styles.back}>‹ Back</Text></Pressable><Text style={styles.formTitle}>{language === 'en' ? 'Admin moderation' : 'ನಿರ್ವಹಣೆ'}</Text><Text style={styles.formIntro}>{language === 'en' ? 'Review new listings before they appear publicly.' : 'ಹೊಸ ಪಟ್ಟಿಗಳನ್ನು ಸಾರ್ವಜನಿಕವಾಗಿ ತೋರಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ.'}</Text>
    <SectionTitle title={language === 'en' ? 'Worker profiles' : 'ಕಾರ್ಮಿಕರ ಪ್ರೊಫೈಲ್‌ಗಳು'} action={`${workers.length}`} />
    {workers.length ? workers.map((worker) => <View key={worker.id} style={authStyles.moderationCard}><Text style={styles.cardTitle}>{worker.name}</Text><Text style={styles.cardMeta}>{worker.skill} · {worker.village}</Text><View style={authStyles.moderationRow}><Pressable onPress={() => onWorkerStatus(worker.id, 'approved')} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>{approve}</Text></Pressable><Pressable onPress={() => onWorkerStatus(worker.id, 'rejected')} style={authStyles.rejectButton}><Text style={authStyles.moderationButtonText}>{reject}</Text></Pressable></View></View>) : <InfoCard title={language === 'en' ? 'No pending worker profiles' : 'ಬಾಕಿ ಇರುವ ಪ್ರೊಫೈಲ್‌ಗಳಿಲ್ಲ'} meta="" detail="" />}
    <SectionTitle title={language === 'en' ? 'Jobs' : 'ಕೆಲಸಗಳು'} action={`${jobs.length}`} />
    {jobs.length ? jobs.map((job) => <View key={job.id} style={authStyles.moderationCard}><Text style={styles.cardTitle}>{job.workType}</Text><Text style={styles.cardMeta}>{job.location} · {job.count} workers</Text><View style={authStyles.moderationRow}><Pressable onPress={() => onJobStatus(job.id, 'approved')} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>{approve}</Text></Pressable><Pressable onPress={() => onJobStatus(job.id, 'rejected')} style={authStyles.rejectButton}><Text style={authStyles.moderationButtonText}>{reject}</Text></Pressable></View></View>) : <InfoCard title={language === 'en' ? 'No pending jobs' : 'ಬಾಕಿ ಇರುವ ಕೆಲಸಗಳಿಲ್ಲ'} meta="" detail="" />}
  </View>;
}

function MyListings({ t, workers, jobs, applications, sessionEmail, onBack, onRefresh }: { t: typeof copy.en; workers: Worker[]; jobs: Job[]; applications: Application[]; sessionEmail: string; onBack: () => void; onRefresh: () => Promise<void> }) {
  return <View><Pressable onPress={onBack}><Text style={styles.back}>‹ {t.back}</Text></Pressable><Text style={styles.formTitle}>{sessionEmail ? 'My listings' : 'Sign in required'}</Text>{!sessionEmail ? <Text style={styles.formIntro}>Please sign in from the home screen to view your listings.</Text> : <>
    <SectionTitle title="Worker profiles" action={`${workers.length}`} />
    {workers.length ? workers.map((worker) => <View key={worker.id}><OwnedWorkerCard worker={worker} callLabel={t.call} /><Text style={authStyles.listingStatus}>{worker.status ?? 'approved'}</Text></View>) : <InfoCard title="No worker profiles" meta="" detail="Your worker registrations will appear here." />}
    <SectionTitle title="Posted jobs" action={`${jobs.length}`} />
    {jobs.length ? jobs.map((job) => <View key={job.id}><OwnedJobCard job={job} /><Text style={authStyles.listingStatus}>{job.status ?? 'approved'}</Text></View>) : <InfoCard title="No jobs posted" meta="" detail="Your agriculture jobs will appear here." />}
    <SectionTitle title="Applications" action={`${applications.length}`} />
    {applications.length ? applications.map((application) => <View key={application.id} style={authStyles.moderationCard}><Text style={styles.cardTitle}>{application.applicant_name}</Text><Text style={styles.cardMeta}>{application.applicant_phone} · {application.status ?? 'new'}</Text><View style={authStyles.moderationRow}><Pressable onPress={() => Linking.openURL(`tel:${application.applicant_phone}`)} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>Call</Text></Pressable><Pressable onPress={async () => { await updateApplication(application.id ?? '', 'contacted'); await onRefresh(); }} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>Contacted</Text></Pressable><Pressable onPress={async () => { await updateApplication(application.id ?? '', 'closed'); await onRefresh(); }} style={authStyles.rejectButton}><Text style={authStyles.moderationButtonText}>Close</Text></Pressable></View></View>) : <InfoCard title="No applications yet" meta="" detail="Applicants will appear here when they respond to your jobs." />}
  </>}</View>;
}

function OwnedWorkerCard({ worker, callLabel }: { worker: Worker; callLabel: string }) { const [editing, setEditing] = useState(false); const [name, setName] = useState(worker.name); const [phone, setPhone] = useState(worker.phone); const save = async () => { await updateWorker(worker.id, { name, phone }); setEditing(false); }; return <View style={styles.listCard}>{editing ? <><TextInput value={name} onChangeText={setName} style={authStyles.smallInput} /><TextInput value={phone} onChangeText={setPhone} style={authStyles.smallInput} /><Pressable onPress={save} style={styles.submit}><Text style={styles.submitText}>Save changes</Text></Pressable></> : <><WorkerCard worker={worker} callLabel={callLabel} /><View style={authStyles.moderationRow}><Pressable onPress={() => setEditing(true)} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>Edit</Text></Pressable><Pressable onPress={() => deleteWorker(worker.id)} style={authStyles.rejectButton}><Text style={authStyles.moderationButtonText}>Delete</Text></Pressable></View></>}</View>; }
function OwnedJobCard({ job }: { job: Job }) { const [editing, setEditing] = useState(false); const [location, setLocation] = useState(job.location); const [wage, setWage] = useState(job.wage); const save = async () => { await updateJob(job.id, { location, wage }); setEditing(false); }; return editing ? <View style={styles.listCard}><TextInput value={location} onChangeText={setLocation} style={authStyles.smallInput} /><TextInput value={wage} onChangeText={setWage} style={authStyles.smallInput} keyboardType="number-pad" /><Pressable onPress={save} style={styles.submit}><Text style={styles.submitText}>Save changes</Text></Pressable></View> : <View><InfoCard title={job.workType} meta={`${job.location} · ${job.count} workers · ₹${job.wage}/day`} detail="Your listing" /><View style={authStyles.moderationRow}><Pressable onPress={() => setEditing(true)} style={authStyles.approveButton}><Text style={authStyles.moderationButtonText}>Edit</Text></Pressable><Pressable onPress={() => deleteJob(job.id)} style={authStyles.rejectButton}><Text style={authStyles.moderationButtonText}>Delete</Text></Pressable></View></View>; }

function AuthPanel({ language, sessionEmail, onEmailChange }: { language: Language; sessionEmail: string; onEmailChange: (email: string) => void }) {
  const a = language === 'kn' ? properAuthKn : authCopy.en;
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!supabase) { setMessage(a.authError); return; }
    if (!email.trim() || password.length < 6) { setMessage(a.authRequired); return; }
    setBusy(true); setMessage('');
    const result = mode === 'signIn'
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password });
    if (result.error) setMessage(result.error.message || a.authError);
    else if (mode === 'signUp') setMessage(a.accountCreated);
    else { onEmailChange(result.data.user?.email ?? email.trim()); setMessage(a.signedIn); }
    setBusy(false);
  };

  const signOut = async () => { if (supabase) await supabase.auth.signOut(); onEmailChange(''); setMessage(a.signedOut); };

  return <View style={authStyles.authCard}>
    <Text style={authStyles.authTitle}>{sessionEmail ? a.account : a.guest}</Text>
    {sessionEmail ? <><Text style={authStyles.authText}>{sessionEmail}</Text><Pressable onPress={signOut} style={authStyles.authSecondary}><Text style={authStyles.authSecondaryText}>{a.signOut}</Text></Pressable></> : <>
      <Text style={authStyles.authText}>{a.guestText}</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder={a.email} autoCapitalize="none" keyboardType="email-address" placeholderTextColor="#91a197" style={authStyles.authInput} />
      <TextInput value={password} onChangeText={setPassword} placeholder={a.password} secureTextEntry placeholderTextColor="#91a197" style={authStyles.authInput} />
      {message ? <Text style={authStyles.authMessage}>{message}</Text> : null}
      <Pressable disabled={busy} onPress={submit} style={[authStyles.authButton, busy && styles.submitDisabled]}><Text style={authStyles.authButtonText}>{busy ? '…' : mode === 'signIn' ? a.submitSignIn : a.submitSignUp}</Text></Pressable>
      <Pressable onPress={() => { setMode(mode === 'signIn' ? 'signUp' : 'signIn'); setMessage(''); }}><Text style={authStyles.authLink}>{mode === 'signIn' ? a.switchToSignUp : a.switchToSignIn}</Text></Pressable>
    </>}
  </View>;
}

function FormScreen({ t, screen, onBack, onWorkerSave, onJobSave }: { t: typeof copy.en; screen: 'worker' | 'job'; onBack: () => void; onWorkerSave: (worker: Omit<Worker, 'id'>) => Promise<void>; onJobSave: (job: Omit<Job, 'id'>) => Promise<void> }) {
  const isWorker = screen === 'worker'; const [submitted, setSubmitted] = useState(false); const [isSaving, setIsSaving] = useState(false); const [error, setError] = useState(''); const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [place, setPlace] = useState(''); const [skill, setSkill] = useState(''); const [count, setCount] = useState(''); const [wage, setWage] = useState(''); const [team, setTeam] = useState('I work alone');
  const submit = async () => {
    const values = isWorker ? [name, phone, place, skill] : [skill, place, count, wage];
    if (values.some((value) => !value.trim())) { setError(t.required); return; }
    setError(''); setIsSaving(true);
    try { if (isWorker) await onWorkerSave({ name: name.trim(), phone: phone.trim(), village: place.trim(), skill: skill.trim(), team }); else await onJobSave({ workType: skill.trim(), location: place.trim(), count: count.trim(), wage: wage.trim() }); setSubmitted(true); } catch { setError(t.required); } finally { setIsSaving(false); }
  };
  return <View><Pressable onPress={onBack}><Text style={styles.back}>‹ {t.back}</Text></Pressable><Text style={styles.formTitle}>{isWorker ? t.workerTitle : t.jobTitle}</Text><Text style={styles.formIntro}>{isWorker ? t.workerIntro : t.jobIntro}</Text>{!submitted ? <>
    {isWorker && <><Field label={t.name} value={name} onChangeText={setName} placeholder={t.placeholderName} /><Field label={t.phone} value={phone} onChangeText={setPhone} placeholder={t.placeholderPhone} keyboardType="phone-pad" /><Field label={t.village} value={place} onChangeText={setPlace} placeholder={t.placeholderVillage} /><Field label={t.skill} value={skill} onChangeText={setSkill} placeholder={t.placeholderSkill} /><Text style={styles.fieldLabel}>{t.team}</Text><View style={styles.choiceRow}><Pressable onPress={() => setTeam(t.individual)} style={styles.choice}><Text style={styles.choiceText}>{t.individual}</Text></Pressable><Pressable onPress={() => setTeam(t.teamOption)} style={styles.choice}><Text style={styles.choiceText}>{t.teamOption}</Text></Pressable></View></>}
    {!isWorker && <><Field label={t.workType} value={skill} onChangeText={setSkill} placeholder={t.placeholderSkill} /><Field label={t.location} value={place} onChangeText={setPlace} placeholder={t.placeholderLocation} /><Field label={t.workersNeeded} value={count} onChangeText={setCount} placeholder="e.g. 8" keyboardType="number-pad" /><Field label={t.dailyWage} value={wage} onChangeText={setWage} placeholder="e.g. 450" keyboardType="number-pad" /></>}
    {error ? <Text style={styles.errorText}>{error}</Text> : null}<Pressable disabled={isSaving} onPress={submit} style={[styles.submit, isSaving && styles.submitDisabled]}><Text style={styles.submitText}>{isSaving ? t.saving : isWorker ? t.saveWorker : t.postJob}</Text></Pressable></> : <View style={styles.success}><Text style={styles.successIcon}>✓</Text><Text style={styles.successText}>{isWorker ? t.saved : t.posted}</Text><Pressable onPress={onBack}><Text style={styles.browse}>{t.back}</Text></Pressable></View>}</View>;
}

function Field({ label, value, onChangeText, placeholder, keyboardType }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; keyboardType?: 'default' | 'phone-pad' | 'number-pad' }) { return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#91a197" keyboardType={keyboardType} style={styles.input} /></View>; }
function SectionTitle({ title, action }: { title: string; action: string }) { return <View style={styles.sectionTitleRow}><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.browse}>{action}</Text></View>; }
 function InfoCard({ title, meta, detail }: { title: string; meta: string; detail: string }) { return <View style={styles.listCard}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.cardMeta}>{meta}</Text><Text style={styles.location}>{detail}</Text></View>; }
 function JobCard({ job }: { job: Job }) {
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [sent, setSent] = useState(false);
  const submit = async () => { if (!name.trim() || !phone.trim()) return; await createApplication({ job_id: job.id, applicant_name: name.trim(), applicant_phone: phone.trim() }); setSent(true); };
  return <View style={styles.listCard}><Text style={styles.cardTitle}>{job.workType}</Text><Text style={styles.cardMeta}>{job.location} · {job.count} workers · ₹{job.wage}/day</Text><Text style={styles.location}>Agriculture job</Text><Pressable onPress={() => setOpen(!open)} style={authStyles.interestButton}><Text style={authStyles.interestText}>{sent ? 'Interest sent' : 'I am interested'}</Text></Pressable>{open && !sent ? <View style={authStyles.interestForm}><TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#91a197" style={authStyles.smallInput} /><TextInput value={phone} onChangeText={setPhone} placeholder="Phone number" keyboardType="phone-pad" placeholderTextColor="#91a197" style={authStyles.smallInput} /><Pressable onPress={submit} style={styles.submit}><Text style={styles.submitText}>Send request</Text></Pressable></View> : null}</View>;
 }
function WorkerCard({ worker, callLabel }: { worker: Worker; callLabel: string }) { return <View style={styles.listCard}><Text style={styles.cardTitle}>{worker.name}</Text><Text style={styles.cardMeta}>{worker.skill} · {worker.team}</Text><Text style={styles.location}>📍 {worker.village}</Text><Pressable onPress={() => Linking.openURL(`tel:${worker.phone}`)} style={styles.callButton}><Text style={styles.callButtonText}>☎ {callLabel}: {worker.phone}</Text></Pressable></View>; }

const authStyles = {
  authCard: { backgroundColor: '#fffdf8', borderRadius: 2, padding: 22, marginBottom: 26, borderWidth: 1, borderColor: '#ddd4c4', shadowColor: '#3d3023', shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 2 },
  authTitle: { color: '#243b2d', fontWeight: '800' as const, fontSize: 17, marginBottom: 6, letterSpacing: 0.2 },
  authText: { color: '#6d756c', marginBottom: 15, lineHeight: 20 },
  authInput: { backgroundColor: '#f8f5ee', borderWidth: 1, borderColor: '#d8d0c0', borderRadius: 2, paddingHorizontal: 13, paddingVertical: 12, marginBottom: 10, color: '#243b2d' },
  authButton: { backgroundColor: '#294b36', borderRadius: 2, padding: 13, alignItems: 'center' as const, marginTop: 4 },
  authButtonText: { color: '#fffdf8', fontWeight: '800' as const, letterSpacing: 0.2 },
  authSecondary: { backgroundColor: '#eee9df', borderRadius: 2, padding: 11, alignSelf: 'flex-start' as const },
  authSecondaryText: { color: '#294b36', fontWeight: '800' as const },
  authLink: { color: '#a1583b', fontWeight: '800' as const, marginTop: 14, textAlign: 'center' as const },
  authMessage: { color: '#48624f', marginBottom: 9, fontSize: 13 },
  myListingsButton: { backgroundColor: '#e8eee7', borderRadius: 2, padding: 13, marginBottom: 14, alignItems: 'center' as const, borderWidth: 1, borderColor: '#cfdacf' },
  myListingsText: { color: '#294b36', fontWeight: '800' as const },
  listingStatus: { color: '#7b8179', fontSize: 12, textTransform: 'capitalize' as const, marginTop: -14, marginBottom: 14, letterSpacing: 0.5 },
  adminButton: { backgroundColor: '#f4e9cf', borderRadius: 2, padding: 13, marginBottom: 14, alignItems: 'center' as const, borderWidth: 1, borderColor: '#e4d2a9' },
  adminText: { color: '#8a5a2e', fontWeight: '800' as const },
  moderationCard: { backgroundColor: '#fffdf8', borderRadius: 2, padding: 17, marginBottom: 12, borderWidth: 1, borderColor: '#ddd4c4' },
  moderationRow: { flexDirection: 'row' as const, gap: 10, marginTop: 10 },
  approveButton: { backgroundColor: '#294b36', borderRadius: 2, paddingHorizontal: 13, paddingVertical: 10 },
  rejectButton: { backgroundColor: '#a1583b', borderRadius: 2, paddingHorizontal: 13, paddingVertical: 10 },
  moderationButtonText: { color: '#fffdf8', fontWeight: '800' as const, fontSize: 13 },
  interestButton: { backgroundColor: '#e8eee7', borderRadius: 2, padding: 11, marginTop: 14, alignSelf: 'flex-start' as const, borderWidth: 1, borderColor: '#cfdacf' },
  interestText: { color: '#294b36', fontWeight: '800' as const },
  interestForm: { marginTop: 12 },
  smallInput: { backgroundColor: '#f8f5ee', borderWidth: 1, borderColor: '#d8d0c0', borderRadius: 2, paddingHorizontal: 11, paddingVertical: 10, marginBottom: 9, color: '#243b2d' },
};

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 28, paddingTop: 34, backgroundColor: '#f4f1e9', maxWidth: 920, width: '100%', alignSelf: 'center' }, header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 20, marginBottom: 24, borderBottomWidth: 1, borderBottomColor: '#d9d1c3' }, brand: { fontSize: 30, fontWeight: '800', color: '#294b36', letterSpacing: 0.3, fontFamily: 'Georgia' }, subtitle: { color: '#77766e', marginTop: 6, marginBottom: 22, maxWidth: 420, fontSize: 14, letterSpacing: 0.2 }, clockPanel: { alignSelf: 'flex-end', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 24, minWidth: 280, paddingVertical: 13, paddingHorizontal: 17, marginBottom: 20, backgroundColor: '#fffdf8', borderWidth: 1, borderColor: '#ddd4c4', borderRadius: 2, shadowColor: '#3d3023', shadowOpacity: 0.05, shadowRadius: 9, shadowOffset: { width: 0, height: 3 }, elevation: 1 }, clockEyebrow: { color: '#a1583b', fontWeight: '800', fontSize: 10, letterSpacing: 1.4, marginBottom: 4 }, clockDate: { color: '#6d756c', fontSize: 12 }, clockTime: { color: '#294b36', fontSize: 20, fontWeight: '800', fontFamily: 'Georgia' }, languageToggle: { flexDirection: 'row', backgroundColor: '#e8e3d8', borderRadius: 2, padding: 3, borderWidth: 1, borderColor: '#d8d0c0' }, languageButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 1 }, activeLanguage: { backgroundColor: '#294b36' }, languageText: { fontSize: 12, color: '#59685c', fontWeight: '800' }, activeLanguageText: { color: '#fffdf8' }, hero: { backgroundColor: '#e7eee4', borderRadius: 2, padding: 28, marginBottom: 22, borderLeftWidth: 4, borderLeftColor: '#a1583b', shadowColor: '#3d3023', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 1 }, heroTitle: { fontSize: 27, fontWeight: '800', fontFamily: 'Georgia', color: '#294b36', marginBottom: 9, letterSpacing: 0.1 }, heroText: { color: '#59685c', fontSize: 15, lineHeight: 23, maxWidth: 580 }, actionRow: { flexDirection: 'row', gap: 14, marginBottom: 30 }, actionCard: { flex: 1, backgroundColor: '#fffdf8', borderRadius: 2, padding: 20, minHeight: 82, justifyContent: 'center', borderWidth: 1, borderColor: '#ddd4c4', shadowColor: '#3d3023', shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 }, primaryCard: { backgroundColor: '#294b36', borderColor: '#294b36' }, actionIcon: { fontSize: 24, marginBottom: 10 }, actionText: { color: '#294b36', fontWeight: '800', fontSize: 15 }, primaryActionText: { color: '#fffdf8', fontWeight: '800', fontSize: 15 }, searchInput: { backgroundColor: '#fffdf8', borderWidth: 1, borderColor: '#d8d0c0', borderRadius: 2, paddingHorizontal: 15, paddingVertical: 14, fontSize: 15, color: '#243b2d', marginBottom: 30, shadowColor: '#3d3023', shadowOpacity: 0.03, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 1 }, sectionTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#ddd4c4', paddingBottom: 9 }, sectionTitle: { fontSize: 20, fontWeight: '800', fontFamily: 'Georgia', color: '#294b36', letterSpacing: 0.2 }, browse: { color: '#a1583b', fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }, listCard: { backgroundColor: '#fffdf8', borderRadius: 2, padding: 20, marginBottom: 18, borderWidth: 1, borderColor: '#ddd4c4', shadowColor: '#3d3023', shadowOpacity: 0.035, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 1 }, cardTitle: { fontSize: 17, fontWeight: '800', color: '#294b36', marginBottom: 7, fontFamily: 'Georgia' }, cardMeta: { color: '#6d756c', marginBottom: 12, lineHeight: 20 }, location: { color: '#85877f', fontSize: 13 }, callButton: { backgroundColor: '#e8eee7', borderRadius: 2, padding: 11, marginTop: 15, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#cfdacf' }, callButtonText: { color: '#294b36', fontWeight: '800', fontSize: 13 }, back: { color: '#a1583b', fontWeight: '800', fontSize: 14, marginBottom: 24, letterSpacing: 0.2 }, formTitle: { fontSize: 29, fontFamily: 'Georgia', color: '#294b36', fontWeight: '800', marginBottom: 9 }, formIntro: { color: '#6d756c', marginBottom: 26, lineHeight: 21 }, field: { marginBottom: 17 }, fieldLabel: { color: '#48624f', fontWeight: '800', marginBottom: 8, fontSize: 13, letterSpacing: 0.2 }, input: { backgroundColor: '#fffdf8', borderWidth: 1, borderColor: '#d8d0c0', borderRadius: 2, paddingHorizontal: 14, paddingVertical: 14, fontSize: 15, color: '#243b2d' }, choiceRow: { marginBottom: 22 }, choice: { backgroundColor: '#fffdf8', borderWidth: 1, borderColor: '#d8d0c0', borderRadius: 2, padding: 14, marginTop: 8 }, choiceText: { color: '#59685c' }, submit: { backgroundColor: '#294b36', borderRadius: 2, padding: 16, alignItems: 'center', marginTop: 9 }, submitDisabled: { opacity: 0.6 }, submitText: { color: '#fffdf8', fontWeight: '800', fontSize: 15, letterSpacing: 0.2 }, errorText: { color: '#a1583b', marginTop: 12, marginBottom: 4 }, success: { backgroundColor: '#e7eee4', borderRadius: 2, padding: 30, alignItems: 'center', marginTop: 20, borderWidth: 1, borderColor: '#cfdacf' }, successIcon: { fontSize: 40, color: '#294b36', marginBottom: 12 }, successText: { color: '#48624f', textAlign: 'center', lineHeight: 22, marginBottom: 18 }, footer: { marginTop: 36, paddingTop: 4, alignItems: 'center' as const }, footerRule: { width: '100%', height: 1, backgroundColor: '#d9d1c3', marginBottom: 16 }, footerText: { color: '#8a8a80', fontSize: 12, letterSpacing: 0.4 }, footerName: { color: '#294b36', fontWeight: '800' as const },
});
