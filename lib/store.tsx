import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { firebaseConfigured } from './config';
import { auth, db, createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut as firebaseSignOut, updateProfile, type User } from './firebase';
import { doc, getDoc, setDoc, serverTimestamp } from './firebase';
import { signInWithGoogle } from './google';
import { addDaysISO, todayISO } from './filters';
import type { HistoryEntry, HomeItem, ItemInput } from './types';

const HISTORY_KEY = 'filterfresh:history:v1';
const ITEMS_KEY = 'filterfresh:items:v1';
const HISTORY_LIMIT = 40;
const ITEMS_LIMIT = 200;

/** Three seeded DEMO items, clearly labelled and removable. */
export function demoItems(): HomeItem[] {
  const now = Date.now();
  const today = todayISO(now);
  const mk = (n: number, rest: Omit<HomeItem, 'id' | 'demo' | 'savedAt'>): HomeItem => ({
    ...rest, id: 'demo-' + n, demo: true, savedAt: now,
  });
  return [
    mk(1, { name: 'Demo: HVAC filter', type: 'hvac', location: 'Hallway return vent', installedISO: addDaysISO(today, -80) ?? today, lifespanDays: 90, cost: 18, sizeNote: '16x25x1', storeType: 'hardware', replacements: 0, lastReplacedAt: null }),
    mk(2, { name: 'Demo: fridge water filter', type: 'fridge', location: 'Kitchen fridge', installedISO: addDaysISO(today, -150) ?? today, lifespanDays: 180, cost: 45, sizeNote: 'Model on door sticker', storeType: 'online', replacements: 1, lastReplacedAt: now - 150 * 86400000 }),
    mk(3, { name: 'Demo: smoke alarm battery', type: 'alarm', location: 'Upstairs hallway', installedISO: addDaysISO(today, -340) ?? today, lifespanDays: 365, cost: 9, sizeNote: '9V', storeType: 'grocery', replacements: 0, lastReplacedAt: null }),
  ];
}

export interface AuthUser { uid: string; name: string | null; email: string | null; photo: string | null; provider: string | null; }
export interface AppState {
  history: HistoryEntry[]; items: HomeItem[]; demoActive: boolean;
  user: AuthUser | null; authReady: boolean; guest: boolean;
  signIn: () => Promise<void>; signInWithEmail: (e: string, p: string) => Promise<void>;
  signUpWithEmail: (n: string, e: string, p: string) => Promise<void>;
  updateDisplayName: (n: string) => Promise<void>; setAvatarData: (d: string) => Promise<void>;
  sendPasswordReset: () => Promise<void>; resetPasswordForEmail: (e: string) => Promise<void>;
  signOut: () => Promise<void>; continueAsGuest: () => void;
  addItem: (input: ItemInput) => HomeItem; updateItem: (id: string, patch: Partial<ItemInput>) => void;
  deleteItem: (id: string) => void; clearDemo: () => void; loadDemo: () => void;
  markReplaced: (id: string) => void;
  recordHistory: (title: string, kind: HistoryEntry['kind'], detail?: string | null) => void;
  clearHistory: () => void;
}
const AppContext = createContext<AppState | null>(null);
function loadJson<T>(raw: string | null): T | null { if (!raw) return null; try { return JSON.parse(raw) as T; } catch { return null; } }
function uid(prefix: string): string { return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
async function upsertProfile(u: User): Promise<void> {
  if (!firebaseConfigured) return;
  try { const ref = doc(db, 'users', u.uid); const snap = await getDoc(ref); const base = { displayName: u.displayName ?? '', email: u.email ?? '', photoURL: u.photoURL ?? '', lastLoginAt: serverTimestamp() }; if (!snap.exists()) await setDoc(ref, { ...base, createdAt: serverTimestamp() }); else await setDoc(ref, base, { merge: true }); } catch { /* best effort */ }
}
export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  // Items persist on device (and under users/{uid} once Firebase
  // is configured). Form and coach selections are per visit and start fresh.
  const [items, setItems] = useState<HomeItem[]>(() => demoItems());
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [guest, setGuest] = useState(false);
  const loadedRef = useRef(false);
  useEffect(() => { void (async () => {
    const [hRaw, pRaw] = await Promise.all([
      AsyncStorage.getItem(HISTORY_KEY), AsyncStorage.getItem(ITEMS_KEY),
    ]);
    setHistory(loadJson<HistoryEntry[]>(hRaw) ?? []);
    const saved = loadJson<HomeItem[]>(pRaw);
    if (saved) setItems(saved);
    loadedRef.current = true;
  })(); }, []);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history)).catch(() => undefined); }, [history]);
  useEffect(() => { if (!loadedRef.current) return; AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items)).catch(() => undefined); }, [items]);
  useEffect(() => {
    let alive = true; void auth.authStateReady().then(() => { if (alive) setAuthReady(true); });
    const unsub = onAuthStateChanged(auth, (u) => {
      if (!u) { setUser(null); return; }
      setUser({ uid: u.uid, name: u.displayName, email: u.email, photo: u.photoURL, provider: u.providerData[0]?.providerId ?? null }); void upsertProfile(u);
      if (!firebaseConfigured) return;
      void (async () => { try { const snap = await getDoc(doc(db, 'users', u.uid)); if (snap.exists()) { const d = snap.data(); setUser((prev) => (prev && prev.uid === u.uid ? { ...prev, name: (d.displayName as string) || prev.name, photo: (d.photoData as string) || prev.photo } : prev)); } } catch { /* keep */ } })();
    });
    return () => { alive = false; unsub(); };
  }, []);
  const signIn = useCallback(async () => { await signInWithGoogle(); }, []);
  const signInWithEmail = useCallback(async (e: string, p: string) => { await signInWithEmailAndPassword(auth, e.trim(), p); }, []);
  const signUpWithEmail = useCallback(async (n: string, e: string, p: string) => { const cred = await createUserWithEmailAndPassword(auth, e.trim(), p); const clean = n.trim(); if (clean) { await updateProfile(cred.user, { displayName: clean }); setUser({ uid: cred.user.uid, name: clean, email: cred.user.email, photo: null, provider: 'password' }); } }, []);
  const updateDisplayName = useCallback(async (n: string) => { const cu = auth.currentUser; if (!cu) return; const clean = n.trim(); await updateProfile(cu, { displayName: clean }); if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { displayName: clean }, { merge: true }); setUser((prev) => (prev ? { ...prev, name: clean } : prev)); }, []);
  const setAvatarData = useCallback(async (d: string) => { const cu = auth.currentUser; if (!cu) return; if (firebaseConfigured) await setDoc(doc(db, 'users', cu.uid), { photoData: d }, { merge: true }); setUser((prev) => (prev ? { ...prev, photo: d } : prev)); }, []);
  const sendPasswordReset = useCallback(async () => { const cu = auth.currentUser; if (!cu?.email) return; await sendPasswordResetEmail(auth, cu.email); }, []);
  const resetPasswordForEmail = useCallback(async (e: string) => { await sendPasswordResetEmail(auth, e.trim()); }, []);
  const signOut = useCallback(async () => { await firebaseSignOut(auth); setGuest(false); }, []);
  const continueAsGuest = useCallback(() => { setGuest(true); }, []);
  const recordHistory = useCallback((title: string, kind: HistoryEntry['kind'], detail: string | null = null) => {
    setHistory((prev) => [{ id: uid('h'), at: Date.now(), title, kind, detail }, ...prev].slice(0, HISTORY_LIMIT));
  }, []);
  const addItem = useCallback((input: ItemInput): HomeItem => {
    const item: HomeItem = { ...input, id: uid('i'), savedAt: Date.now(), replacements: 0, lastReplacedAt: null };
    setItems((prev) => [item, ...prev].slice(0, ITEMS_LIMIT));
    return item;
  }, []);
  const updateItem = useCallback((id: string, patch: Partial<ItemInput>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);
  const deleteItem = useCallback((id: string) => { setItems((prev) => prev.filter((i) => i.id !== id)); }, []);
  /** Mark replaced: installed date resets to today, replacement count and history grow. */
  const markReplaced = useCallback((id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id
      ? { ...i, installedISO: todayISO(), replacements: i.replacements + 1, lastReplacedAt: Date.now() }
      : i)));
  }, []);
  const clearDemo = useCallback(() => { setItems((prev) => prev.filter((i) => !i.demo)); }, []);
  const loadDemo = useCallback(() => {
    setItems((prev) => [...demoItems(), ...prev.filter((i) => !i.demo)]);
  }, []);
  const clearHistory = useCallback(() => setHistory([]), []);
  const demoActive = items.some((i) => i.demo);
  const value: AppState = useMemo(() => ({ history, items, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addItem, updateItem, deleteItem, clearDemo, loadDemo, markReplaced, recordHistory, clearHistory }), [history, items, demoActive, user, authReady, guest, signIn, signInWithEmail, signUpWithEmail, updateDisplayName, setAvatarData, sendPasswordReset, resetPasswordForEmail, signOut, continueAsGuest, addItem, updateItem, deleteItem, clearDemo, loadDemo, markReplaced, recordHistory, clearHistory]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
export function useApp(): AppState { const ctx = useContext(AppContext); if (!ctx) throw new Error('useApp must be used inside AppProvider'); return ctx; }
