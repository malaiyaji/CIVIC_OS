import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  query,
  orderBy
} from 'firebase/firestore';
import { CaseReport, FieldWorker, ActivityLog, Correction } from '../types';
import { INITIAL_REPORTS, INITIAL_WORKERS, INITIAL_LOGS } from '../data';

// Configuration from firebase-applet-config.json
const firebaseConfig = {
  projectId: "gen-lang-client-0635361394",
  appId: "1:251394274399:web:30aa4c70075a418a22d7ea",
  apiKey: "AIzaSyD4-98Bul8c86VAMcPKLDGzapDll7t94o0",
  authDomain: "gen-lang-client-0635361394.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-civicos-333b3513-0999-452f-8c68-fbcc10e76597",
  storageBucket: "gen-lang-client-0635361394.firebasestorage.app",
  messagingSenderId: "251394274399"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// 1. REPORTS API
export async function getReports(): Promise<CaseReport[]> {
  const reportsCol = collection(db, 'reports');
  const snapshot = await getDocs(reportsCol);
  
  if (snapshot.empty) {
    // Seed reports if empty
    console.log("No reports found in Firestore. Seeding defaults...");
    const seedPromises = INITIAL_REPORTS.map(report => 
      setDoc(doc(db, 'reports', report.id), report)
    );
    await Promise.all(seedPromises);
    return INITIAL_REPORTS;
  }

  const reports: CaseReport[] = [];
  snapshot.forEach(docSnap => {
    reports.push(docSnap.data() as CaseReport);
  });
  
  // Sort reports by createdAt descending or parse ISO time
  return reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function addReport(report: CaseReport): Promise<void> {
  await setDoc(doc(db, 'reports', report.id), report);
}

export async function updateReport(reportId: string, updates: Partial<CaseReport>): Promise<void> {
  const reportRef = doc(db, 'reports', reportId);
  await updateDoc(reportRef, updates);
}

// 2. WORKERS API
export async function getWorkers(): Promise<FieldWorker[]> {
  const workersCol = collection(db, 'workers');
  const snapshot = await getDocs(workersCol);

  if (snapshot.empty) {
    // Seed workers if empty
    console.log("No workers found in Firestore. Seeding defaults...");
    const seedPromises = INITIAL_WORKERS.map(worker => 
      setDoc(doc(db, 'workers', worker.id), worker)
    );
    await Promise.all(seedPromises);
    return INITIAL_WORKERS;
  }

  const workers: FieldWorker[] = [];
  snapshot.forEach(docSnap => {
    workers.push(docSnap.data() as FieldWorker);
  });
  return workers;
}

// 3. LOGS API
export async function getLogs(): Promise<ActivityLog[]> {
  const logsCol = collection(db, 'logs');
  const snapshot = await getDocs(logsCol);

  if (snapshot.empty) {
    // Seed logs if empty
    console.log("No logs found in Firestore. Seeding defaults...");
    const seedPromises = INITIAL_LOGS.map(log => 
      setDoc(doc(db, 'logs', log.id), log)
    );
    await Promise.all(seedPromises);
    return INITIAL_LOGS;
  }

  const logs: ActivityLog[] = [];
  snapshot.forEach(docSnap => {
    logs.push(docSnap.data() as ActivityLog);
  });

  // Sort logs by ID or another reliable metric to match initial or chronological order
  return logs.sort((a, b) => a.id.localeCompare(b.id));
}

export async function addLog(log: ActivityLog): Promise<void> {
  await setDoc(doc(db, 'logs', log.id), log);
}

// 4. CORRECTIONS API (FOR AI LEARNING)
export async function addCorrection(correction: Correction): Promise<void> {
  await setDoc(doc(db, 'corrections', correction.id), correction);
}

export async function getCorrections(): Promise<Correction[]> {
  try {
    const correctionsCol = collection(db, 'corrections');
    const q = query(correctionsCol, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    const corrections: Correction[] = [];
    snapshot.forEach(docSnap => {
      corrections.push(docSnap.data() as Correction);
    });
    return corrections;
  } catch (err) {
    console.warn("Failed to get corrections:", err);
    // Return empty array if ordering fails or index is missing initially
    try {
      const correctionsCol = collection(db, 'corrections');
      const snapshot = await getDocs(correctionsCol);
      const corrections: Correction[] = [];
      snapshot.forEach(docSnap => {
        corrections.push(docSnap.data() as Correction);
      });
      return corrections;
    } catch (innerErr) {
      return [];
    }
  }
}

export async function deleteCorrection(id: string): Promise<void> {
  const correctionRef = doc(db, 'corrections', id);
  await deleteDoc(correctionRef);
}

// 5. DATABASE RESET
export async function resetDatabaseToDefaults(): Promise<{ reports: CaseReport[]; logs: ActivityLog[]; workers: FieldWorker[] }> {
  console.log("Starting administrative database reset...");

  // 1. Delete all reports
  const reportsSnapshot = await getDocs(collection(db, 'reports'));
  const deleteReports = reportsSnapshot.docs.map(d => deleteDoc(d.ref));
  await Promise.all(deleteReports);

  // 2. Delete all logs
  const logsSnapshot = await getDocs(collection(db, 'logs'));
  const deleteLogs = logsSnapshot.docs.map(d => deleteDoc(d.ref));
  await Promise.all(deleteLogs);

  // 3. Delete all workers
  const workersSnapshot = await getDocs(collection(db, 'workers'));
  const deleteWorkers = workersSnapshot.docs.map(d => deleteDoc(d.ref));
  await Promise.all(deleteWorkers);

  // 4. Delete all AI learning corrections
  const correctionsSnapshot = await getDocs(collection(db, 'corrections'));
  const deleteCorrections = correctionsSnapshot.docs.map(d => deleteDoc(d.ref));
  await Promise.all(deleteCorrections);

  // 5. Seed INITIAL_REPORTS
  const seedReports = INITIAL_REPORTS.map(report => 
    setDoc(doc(db, 'reports', report.id), report)
  );
  await Promise.all(seedReports);

  // 6. Seed INITIAL_WORKERS
  const seedWorkers = INITIAL_WORKERS.map(worker => 
    setDoc(doc(db, 'workers', worker.id), worker)
  );
  await Promise.all(seedWorkers);

  // 7. Seed INITIAL_LOGS
  const seedLogs = INITIAL_LOGS.map(log => 
    setDoc(doc(db, 'logs', log.id), log)
  );
  await Promise.all(seedLogs);

  console.log("Database successfully reset and re-seeded with defaults.");
  return {
    reports: INITIAL_REPORTS,
    logs: INITIAL_LOGS,
    workers: INITIAL_WORKERS
  };
}
