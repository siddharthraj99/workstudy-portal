import { createContext, useContext, useState } from "react";
import {
  USERS,
  INITIAL_JOBS,
  INITIAL_APPLICATIONS,
  INITIAL_WORK_LOGS,
} from "../data/mockData";

// Create the context
const AppContext = createContext();

// Custom hook to use the context
export function useApp() {
  return useContext(AppContext);
}

// Provider component
export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState(INITIAL_JOBS);
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [workLogs, setWorkLogs] = useState(INITIAL_WORK_LOGS);
  const [currentPage, setCurrentPage] = useState("dashboard");

  // ── Auth ──────────────────────────────────────────────────────────────────
  const login = (userId) => {
    const foundUser = USERS.find((u) => u.id === userId);
    setUser(foundUser);
    setCurrentPage("dashboard");
  };

  const logout = () => {
    setUser(null);
    setCurrentPage("dashboard");
  };

  // ── Jobs ──────────────────────────────────────────────────────────────────
  const addJob = (jobData) => {
    const newJob = {
      ...jobData,
      id: Date.now(),
      postedDate: new Date().toISOString().slice(0, 10),
    };
    setJobs((prev) => [newJob, ...prev]);
  };

  // ── Applications ──────────────────────────────────────────────────────────
  const applyForJob = (jobId) => {
    // Check if student already applied
    const alreadyApplied = applications.find(
      (a) => a.studentId === user.id && a.jobId === jobId
    );
    if (alreadyApplied) return { success: false, message: "You already applied for this job." };

    const job = jobs.find((j) => j.id === jobId);
    const newApp = {
      id: Date.now(),
      studentId: user.id,
      studentName: user.name,
      jobId,
      jobTitle: job.title,
      status: "pending",
      appliedDate: new Date().toISOString().slice(0, 10),
      feedback: "",
    };
    setApplications((prev) => [newApp, ...prev]);
    return { success: true, message: "Application submitted successfully!" };
  };

  const updateApplication = (appId, status, feedback = "") => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status, feedback } : a))
    );
  };

  // ── Work Logs ─────────────────────────────────────────────────────────────
  const logHours = (logData) => {
    const newLog = {
      id: Date.now(),
      studentId: user.id,
      studentName: user.name,
      ...logData,
      hours: Number(logData.hours),
    };
    setWorkLogs((prev) => [newLog, ...prev]);
  };

  // ── Derived helpers ───────────────────────────────────────────────────────
  const getStudentApplications = (studentId) =>
    applications.filter((a) => a.studentId === studentId);

  const getStudentWorkLogs = (studentId) =>
    workLogs.filter((w) => w.studentId === studentId);

  const getTotalHours = (studentId) =>
    workLogs
      .filter((w) => w.studentId === studentId)
      .reduce((sum, w) => sum + w.hours, 0);

  const value = {
    user,
    login,
    logout,
    jobs,
    addJob,
    applications,
    applyForJob,
    updateApplication,
    workLogs,
    logHours,
    currentPage,
    setCurrentPage,
    getStudentApplications,
    getStudentWorkLogs,
    getTotalHours,
    USERS,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
