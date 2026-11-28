import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './supabase';

export type ListingStatus = 'pending' | 'approved' | 'rejected';
export type Worker = { id: string; owner_id?: string | null; status?: ListingStatus; name: string; phone: string; village: string; skill: string; team: string };
export type Job = { id: string; owner_id?: string | null; status?: ListingStatus; workType: string; location: string; count: string; wage: string };
export type Application = { id?: string; job_id: string; applicant_id?: string | null; applicant_name: string; applicant_phone: string; message?: string; status?: 'new' | 'contacted' | 'closed' };
type DatabaseJob = { id: string; owner_id?: string | null; status?: ListingStatus; work_type: string; location: string; count: string; wage: string };

const WORKERS_KEY = 'krushi-sahaaya-workers';
const JOBS_KEY = 'krushi-sahaaya-jobs';

async function localList<T>(key: string): Promise<T[]> {
  const saved = await AsyncStorage.getItem(key);
  return saved ? JSON.parse(saved) : [];
}

async function localAdd<T extends { id: string }>(key: string, item: T): Promise<T> {
  const next = [item, ...(await localList<T>(key))];
  await AsyncStorage.setItem(key, JSON.stringify(next));
  return item;
}

export async function getWorkers(): Promise<Worker[]> {
  if (supabase) {
    const { data, error } = await supabase.from('workers').select('*').eq('status', 'approved').order('created_at', { ascending: false });
    if (!error && data) return data as Worker[];
  }
  return localList<Worker>(WORKERS_KEY);
}

export async function getJobs(): Promise<Job[]> {
  if (supabase) {
    const { data, error } = await supabase.from('jobs').select('*').eq('status', 'approved').order('created_at', { ascending: false });
    if (!error && data) return (data as DatabaseJob[]).map(({ work_type, ...job }) => ({ ...job, workType: work_type }));
  }
  return localList<Job>(JOBS_KEY);
}

export async function getMyWorkers(): Promise<Worker[]> {
  if (!supabase) return [];
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return [];
  const { data, error } = await supabase.from('workers').select('*').eq('owner_id', authData.user.id).order('created_at', { ascending: false });
  return !error && data ? data as Worker[] : [];
}

export async function getMyJobs(): Promise<Job[]> {
  if (!supabase) return [];
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return [];
  const { data, error } = await supabase.from('jobs').select('*').eq('owner_id', authData.user.id).order('created_at', { ascending: false });
  return !error && data ? (data as DatabaseJob[]).map(({ work_type, ...job }) => ({ ...job, workType: work_type })) : [];
}

export async function getPendingWorkers(): Promise<Worker[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('workers').select('*').eq('status', 'pending').order('created_at', { ascending: false });
  return !error && data ? data as Worker[] : [];
}

export async function getPendingJobs(): Promise<Job[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.from('jobs').select('*').eq('status', 'pending').order('created_at', { ascending: false });
  return !error && data ? (data as DatabaseJob[]).map(({ work_type, ...job }) => ({ ...job, workType: work_type })) : [];
}

export async function setWorkerStatus(id: string, status: ListingStatus): Promise<void> {
  if (supabase) await supabase.from('workers').update({ status }).eq('id', id);
}

export async function setJobStatus(id: string, status: ListingStatus): Promise<void> {
  if (supabase) await supabase.from('jobs').update({ status }).eq('id', id);
}

export async function createApplication(application: Omit<Application, 'id'>): Promise<void> {
  if (!supabase) return;
  const { data: authData } = await supabase.auth.getUser();
  await supabase.from('applications').insert({ ...application, applicant_id: authData.user?.id ?? null });
}

export async function getApplications(jobIds: string[]): Promise<Application[]> {
  if (!supabase || jobIds.length === 0) return [];
  const { data, error } = await supabase.from('applications').select('*').in('job_id', jobIds).order('created_at', { ascending: false });
  return !error && data ? data as Application[] : [];
}

export async function updateApplication(id: string, status: NonNullable<Application['status']>): Promise<void> {
  if (supabase) await supabase.from('applications').update({ status }).eq('id', id);
}

export async function updateWorker(id: string, values: Partial<Pick<Worker, 'name' | 'phone' | 'village' | 'skill' | 'team'>>): Promise<void> {
  if (supabase) await supabase.from('workers').update(values).eq('id', id);
}

export async function updateJob(id: string, values: Partial<Pick<Job, 'workType' | 'location' | 'count' | 'wage'>>): Promise<void> {
  if (supabase) { const { workType, ...rest } = values; await supabase.from('jobs').update({ ...rest, ...(workType ? { work_type: workType } : {}) }).eq('id', id); }
}

export async function deleteWorker(id: string): Promise<void> { if (supabase) await supabase.from('workers').delete().eq('id', id); }
export async function deleteJob(id: string): Promise<void> { if (supabase) await supabase.from('jobs').delete().eq('id', id); }

export async function addWorker(worker: Omit<Worker, 'id'>): Promise<Worker> {
  if (supabase) {
    const { data: authData } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('workers').insert({ ...worker, owner_id: authData.user?.id ?? null, status: 'pending' }).select().single();
    if (!error && data) return data as Worker;
  }
  return localAdd(WORKERS_KEY, { ...worker, id: Date.now().toString() });
}

export async function addJob(job: Omit<Job, 'id'>): Promise<Job> {
  if (supabase) {
    const { workType, ...rest } = job;
    const { data: authData } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('jobs').insert({ ...rest, owner_id: authData.user?.id ?? null, status: 'pending', work_type: workType }).select().single();
    if (!error && data) {
      const { work_type, ...savedJob } = data as DatabaseJob;
      return { ...savedJob, workType: work_type };
    }
  }
  return localAdd(JOBS_KEY, { ...job, id: Date.now().toString() });
}
