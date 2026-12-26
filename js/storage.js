/* ============================================================
   AQVERO TECHNOLOGIES — storage.js
   Central localStorage-backed data store with seed data.
   Loaded before every dashboard script.
   ============================================================ */

const STORE_KEY = "aqvero_portal_db_v1";
const SESSION_KEY = "aqvero_portal_session_v1";

const SEED = {
  interns: [
    { id: "i-001", name: "Amna Tariq", email: "amna.tariq@aqvero.com", department: "Web Development", batch: "B-2025-01", status: "Active", joined: "2025-10-01", score: 92, mentor: "Hamza Siddiqui", position: "Web Development Intern", duration: "3 Months" },
    { id: "i-002", name: "Rahul Verma", email: "rahul.verma@aqvero.com", department: "AI & Machine Learning", batch: "B-2025-01", status: "Pending", joined: "2025-11-10", score: 85, mentor: "Hamza Siddiqui", position: "AI/ML Intern", duration: "6 Months" },
    { id: "i-003", name: "Priya Nair", email: "priya.nair@aqvero.com", department: "UI/UX Design", batch: "B-2025-02", status: "Approved", joined: "2025-11-18", score: 88, mentor: "Hamza Siddiqui", position: "UI/UX Design Intern", duration: "6 Months" },
    { id: "i-004", name: "Karan Mehta", email: "karan.mehta@aqvero.com", department: "App Development", batch: "B-2025-02", status: "Active", joined: "2025-12-01", score: 79, mentor: "Meera Iyer", position: "App Development Intern", duration: "3 Months" },
    { id: "i-005", name: "Sofia D'Souza", email: "sofia.dsouza@aqvero.com", department: "Web Development", batch: "B-2025-02", status: "Pending", joined: "2025-12-05", score: 81, mentor: "Meera Iyer", position: "Web Development Intern", duration: "6 Months" },
    { id: "i-006", name: "Arjun Patel", email: "arjun.patel@aqvero.com", department: "AI & Machine Learning", batch: "B-2025-03", status: "Active", joined: "2025-12-08", score: 90, mentor: "Meera Iyer", position: "AI/ML Intern", duration: "6 Months" },
  ],
  announcements: [
    { id: "a-001", title: "Internship Orientation — Jan Cohort", body: "All new interns must attend the orientation on Jan 6, 10:00 AM in the Main Hall.", time: "2 hours ago" },
    { id: "a-002", title: "December Task Deadlines", body: "Mentors, please finalize December task evaluations before Dec 28.", time: "Yesterday" },
    { id: "a-003", title: "AI & ML Workshop", body: "A hands-on workshop on LLM evaluation runs this Friday. Seats are limited.", time: "3 days ago" },
  ],
  notifications: [
    { id: "n-001", text: "Rahul Verma submitted Task 12 for review.", time: "10 min ago", unread: true },
    { id: "n-002", text: "3 interns are pending approval in batch B-2025-02.", time: "1 hour ago", unread: true },
    { id: "n-003", text: "December attendance report is ready to export.", time: "Yesterday", unread: true },
  ],
  tasks: { completed: [38, 41, 36, 45, 52, 49], assigned: [50, 55, 48, 60, 62, 58] },

  /* ----- Things To Do (HR / shared checklist) ----- */
  checklist: [
    { id: "t-001", title: "Approve December attendance sheet", subtitle: "HR Operations", due: "Today", done: false },
    { id: "t-002", title: "Review pending intern applications", subtitle: "3 awaiting action", due: "Today", done: false },
    { id: "t-003", title: "Publish January cohort schedule", subtitle: "Batch B-2026-01", due: "Tomorrow", done: false },
    { id: "t-004", title: "Sign internship extension letters", subtitle: "2 interns eligible", due: "Tomorrow", done: true },
  ],

  /* ----- Full tasks list (assigned work) ----- */
  taskList: [
    { id: "k-001", title: "Build responsive landing page", subtitle: "React + Tailwind — push to staging", assignedTo: "Amna Tariq", batch: "B-2025-01", dueLabel: "Today", status: "Under Review", priority: "High" },
    { id: "k-002", title: "Write unit tests for auth module", subtitle: "Target 85% coverage", assignedTo: "Amna Tariq", batch: "B-2025-01", dueLabel: "Tomorrow", status: "In Progress", priority: "High" },
    { id: "k-003", title: "Fix data table pagination bug", subtitle: "JIRA INT-142", assignedTo: "Amna Tariq", batch: "B-2025-01", dueLabel: "Fri", status: "Pending", priority: "Medium" },
    { id: "k-004", title: "API integration — employee directory", subtitle: "REST + loading states", assignedTo: "Amna Tariq", batch: "B-2025-01", dueLabel: "Fri", status: "Completed", priority: "Medium" },
    { id: "k-005", title: "Model evaluation notebook", subtitle: "Compare v2 vs v3 accuracy", assignedTo: "Rahul Verma", batch: "B-2025-01", dueLabel: "Tomorrow", status: "In Progress", priority: "High" },
    { id: "k-006", title: "Design system audit", subtitle: "Color tokens + spacing", assignedTo: "Priya Nair", batch: "B-2025-02", dueLabel: "Fri", status: "Pending", priority: "Low" },
    { id: "k-007", title: "Onboarding flow prototype", subtitle: "3 screens, Figma", assignedTo: "Priya Nair", batch: "B-2025-02", dueLabel: "Today", status: "Completed", priority: "Medium" },
  ],

  /* ----- Leave requests ----- */
  leaveRequests: [
    { id: "l-001", internId: "i-001", name: "Amna Tariq", department: "Web Development", leaveType: "Casual Leave", from: "2026-01-05", to: "2026-01-07", reason: "Family event", status: "Pending" },
    { id: "l-002", internId: "i-004", name: "Karan Mehta", department: "App Development", leaveType: "Sick Leave", from: "2026-01-12", to: "2026-01-12", reason: "Medical appointment", status: "Pending" },
    { id: "l-003", internId: "i-003", name: "Priya Nair", department: "UI/UX Design", leaveType: "Casual Leave", from: "2025-12-30", to: "2026-01-02", reason: "Year-end travel", status: "Approved" },
    { id: "l-004", internId: "i-006", name: "Arjun Patel", department: "AI & Machine Learning", leaveType: "Earned Leave", from: "2026-01-19", to: "2026-01-20", reason: "Personal", status: "Approved" },
  ],

  /* ----- Who's Away today ----- */
  awayToday: [
    { id: "i-003", name: "Priya Nair", department: "UI/UX Design", range: "Dec 23 – Dec 26" },
    { id: "i-005", name: "Sofia D'Souza", department: "Web Development", range: "Dec 24 – Dec 26" },
  ],

  /* ----- Company-wide attendance snapshot ----- */
  attendance: { present: 86, leave: 9, absent: 5 },

  /* ----- Intern personal profile & attendance (demo: Amna Tariq) ----- */
  internProfile: {
    internId: "i-001",
    name: "Amna Tariq",
    position: "Web Development Intern",
    department: "Web Development",
    mentor: "Hamza Siddiqui",
    joiningDate: "2025-10-01",
    duration: "3 Months",
    status: "Active",
    attendancePct: 92,
    presentDays: 22,
    leaveDays: 2,
    absentDays: 0,
    leaveBalance: 12,
    leaveUsed: 3,
  },

  /* ----- Daily check-in / check-out logs ----- */
  attendanceLogs: [
    { date: "2026-12-22", in: "09:02", out: "18:05", hours: 9.0, status: "Present" },
    { date: "2026-12-21", in: "08:58", out: "17:45", hours: 8.8, status: "Present" },
    { date: "2026-12-20", in: "09:10", out: "18:00", hours: 8.8, status: "Present" },
    { date: "2026-12-19", in: "—", out: "—", hours: 0, status: "On Leave" },
  ],

  /* ----- Mentor-specific data ----- */
  mentorInterns: {
    "Hamza Siddiqui": [
      { id: "i-001", name: "Amna Tariq", department: "Web Development", batch: "B-2025-01", status: "Active", score: 92, attendancePct: 92 },
      { id: "i-002", name: "Rahul Verma", department: "AI & Machine Learning", batch: "B-2025-01", status: "Pending", score: 85, attendancePct: 88 },
      { id: "i-003", name: "Priya Nair", department: "UI/UX Design", batch: "B-2025-02", status: "Approved", score: 88, attendancePct: 90 },
    ],
    "Meera Iyer": [
      { id: "i-004", name: "Karan Mehta", department: "App Development", batch: "B-2025-02", status: "Active", score: 79, attendancePct: 84 },
      { id: "i-005", name: "Sofia D'Souza", department: "Web Development", batch: "B-2025-02", status: "Pending", score: 81, attendancePct: 87 },
      { id: "i-006", name: "Arjun Patel", department: "AI & Machine Learning", batch: "B-2025-03", status: "Active", score: 90, attendancePct: 93 },
    ],
  },

  skillScores: [
    { skill: "React", value: 88 },
    { skill: "JavaScript", value: 84 },
    { skill: "CSS", value: 90 },
    { skill: "Git", value: 78 },
    { skill: "Testing", value: 70 },
  ],

  /* ----- Staff users (User & Role Management) ----- */
  users: [
    { id: "u-001", name: "Arjun Rao", email: "arjun.rao@aqvero.com", phone: "+91 98200 11001", role: "Admin", department: "Executive", status: "Active" },
    { id: "u-002", name: "Meera Iyer", email: "meera.iyer@aqvero.com", phone: "+91 98200 11002", role: "HR", department: "Human Resources", status: "Active" },
    { id: "u-003", name: "Hamza Siddiqui", email: "hamza.siddiqui@aqvero.com", phone: "+91 98200 11003", role: "Mentor", department: "Engineering", specialization: "Full-Stack Development", status: "Active" },
    { id: "u-004", name: "Vikram Singh", email: "vikram.singh@aqvero.com", phone: "+91 98200 11004", role: "Mentor", department: "Data Science", specialization: "AI & Machine Learning", status: "Active" },
  ],

  /* ----- Task submissions for mentor review ----- */
  submissions: [
    { id: "s-001", internId: "i-002", intern: "Rahul Verma", task: "Task 12 — Model evaluation notebook", submitted: "10 min ago", status: "Pending", notes: "" },
    { id: "s-002", internId: "i-003", intern: "Priya Nair", task: "Milestone 2 — UI mockups", submitted: "2 hours ago", status: "Pending", notes: "" },
    { id: "s-003", internId: "i-001", intern: "Amna Tariq", task: "Landing page — staging push", submitted: "Yesterday", status: "Pending", notes: "" },
  ],

  timeLogs: [],

  /* ----- Internship batches ----- */
  batches: [
    { id: "b-001", batchName: "B-2025-01", department: "Web Development", assignedMentor: "Hamza Siddiqui", startDate: "2025-10-01", endDate: "2025-12-31", internCount: 2, status: "Active" },
    { id: "b-002", batchName: "B-2025-02", department: "AI & Machine Learning", assignedMentor: "Meera Iyer", startDate: "2025-11-15", endDate: "2026-02-14", internCount: 2, status: "Active" },
    { id: "b-003", batchName: "B-2025-03", department: "UI/UX Design", assignedMentor: "Hamza Siddiqui", startDate: "2025-12-01", endDate: "2026-05-31", internCount: 1, status: "Upcoming" },
    { id: "b-004", batchName: "B-2026-01", department: "App Development", assignedMentor: "Meera Iyer", startDate: "2026-01-06", endDate: "2026-06-30", internCount: 1, status: "Completed" },
  ],

  /* ----- Projects Management ----- */
  projects: [
    {
      id: "p-001",
      title: "Aqvero Intern Portal",
      clientOrCategory: "Internal Product",
      batch: "B-2025-01",
      leadMentor: "Hamza Siddiqui",
      teamMembers: ["Amna Tariq", "Rahul Verma"],
      progressPct: 72,
      deadline: "2026-01-30",
      status: "In Progress",
    },
    {
      id: "p-002",
      title: "AI Support Knowledge Base",
      clientOrCategory: "AI & Machine Learning",
      batch: "B-2025-02",
      leadMentor: "Meera Iyer",
      teamMembers: ["Karan Mehta", "Sofia D'Souza"],
      progressPct: 38,
      deadline: "2026-02-20",
      status: "Planning",
    },
    {
      id: "p-003",
      title: "Design System Refresh",
      clientOrCategory: "UI/UX Design",
      batch: "B-2025-02",
      leadMentor: "Hamza Siddiqui",
      teamMembers: ["Priya Nair"],
      progressPct: 100,
      deadline: "2025-12-20",
      status: "Completed",
    },
  ],

  /* ----- Intern Performance Evaluations ----- */
  evaluations: [
    {
      id: "ev-001",
      internId: "i-001",
      internName: "Amna Tariq",
      ratings: { technicalSkills: 9, communication: 8, punctualityAttendance: 9, taskQuality: 9, teamwork: 8 },
      overallScore: 86,
      remarks: "Strong delivery quality and dependable collaboration.",
      evaluatedBy: "Hamza Siddiqui",
      month: "December 2026",
    },
    {
      id: "ev-002",
      internId: "i-002",
      internName: "Rahul Verma",
      ratings: { technicalSkills: 8, communication: 7, punctualityAttendance: 8, taskQuality: 8, teamwork: 7 },
      overallScore: 76,
      remarks: "Good technical progress; continue improving communication during reviews.",
      evaluatedBy: "Hamza Siddiqui",
      month: "December 2026",
    },
    {
      id: "ev-003",
      internId: "i-003",
      internName: "Priya Nair",
      ratings: { technicalSkills: 9, communication: 9, punctualityAttendance: 8, taskQuality: 9, teamwork: 9 },
      overallScore: 88,
      remarks: "Excellent design thinking and team ownership.",
      evaluatedBy: "Hamza Siddiqui",
      month: "December 2026",
    },
  ],

  /* ----- Sign-up requests awaiting Admin approval ----- */
  pendingRegistrations: [],

  /* ----- Self-registered accounts approved by Admin ----- */
  registeredUsers: [],
};

function normalizeTaskRecord(task) {
  const legacyStatus = task.status === "Under Review" ? "Submitted" : task.status === "Completed" ? "Approved" : task.status;
  return {
    id: task.id || nextId("k", []),
    title: task.title || "Untitled task",
    description: task.description || task.subtitle || "Task details will be shared by your mentor.",
    assignedTo: task.assignedTo || "",
    assignedBy: task.assignedBy || "HR Operations",
    batch: task.batch || "",
    project: task.project || "",
    dueDate: task.dueDate || "",
    dueLabel: task.dueLabel || "",
    priority: task.priority || "Medium",
    status: legacyStatus || "Pending",
    submissionLinkOrNotes: task.submissionLinkOrNotes || task.notes || "",
    mentorFeedback: task.mentorFeedback || "",
    ...task,
    status: legacyStatus || "Pending",
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      /* Auto-migrate: fill any collection missing from older saved data */
      for (const key of Object.keys(SEED)) {
        if (!(key in parsed)) parsed[key] = JSON.parse(JSON.stringify(SEED[key]));
      }
      parsed.taskList = (parsed.taskList || []).map(normalizeTaskRecord);
      return parsed;
    }
  } catch (e) {
    /* corrupted storage — reseed below */
  }
  const seeded = JSON.parse(JSON.stringify(SEED));
  seeded.taskList = seeded.taskList.map(normalizeTaskRecord);
  localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
  return seeded;
}

const db = loadDB();

function persist() {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
}

function nextId(prefix, list) {
  return prefix + "-" + Math.random().toString(36).slice(2, 8);
}

/* Safe accessor: never returns undefined for object/array getters */
function safe(value, fallback) {
  return value === undefined || value === null ? fallback : value;
}

window.AQStore = {
  getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch (e) {
      return null;
    }
  },
  setSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },
  clearSession() {
    localStorage.removeItem(SESSION_KEY);
  },

  getInterns() {
    return safe(db.interns, []);
  },
  addIntern(intern) {
    const id = "i-" + String(db.interns.length + 1).padStart(3, "0");
    db.interns.push({ id, status: "Pending", score: 75, ...intern });
    persist();
    return db.interns[db.interns.length - 1];
  },
  setInternStatus(id, status) {
    const intern = db.interns.find((i) => i.id === id);
    if (intern) {
      intern.status = status;
      persist();
    }
    return intern;
  },

  getAnnouncements() {
    return safe(db.announcements, []);
  },
  addAnnouncement(announcement) {
    db.announcements.unshift({
      id: "a-" + Math.random().toString(36).slice(2, 8),
      time: "Just now",
      ...announcement,
    });
    persist();
  },

  getNotifications() {
    return safe(db.notifications, []);
  },
  markAllNotificationsRead() {
    db.notifications.forEach((n) => (n.unread = false));
    persist();
  },

  getTasksSummary() {
    return safe(db.tasks, { completed: [], assigned: [] });
  },

  /* ----- Full task list ----- */
  getTaskList() {
    return safe(db.taskList, []);
  },
  addTask(task) {
    const item = normalizeTaskRecord({
      id: nextId("k", db.taskList || []),
      status: "Pending",
      priority: "Medium",
      ...task,
    });
    db.taskList.unshift(item);
    persist();
    return item;
  },
  updateTaskStatus(id, status) {
    const task = (db.taskList || []).find((item) => item.id === id);
    if (task) {
      task.status = status;
      persist();
    }
    return task;
  },
  submitTaskWork(id, submissionLinkOrNotes) {
    const task = (db.taskList || []).find((item) => item.id === id);
    if (task) {
      task.submissionLinkOrNotes = submissionLinkOrNotes;
      task.status = "Submitted";
      persist();
    }
    return task;
  },
  reviewTaskSubmission(id, status, mentorFeedback) {
    const task = (db.taskList || []).find((item) => item.id === id);
    if (task) {
      task.status = status;
      task.mentorFeedback = mentorFeedback || "";
      persist();
    }
    return task;
  },

  /* ----- Checklist (Things To Do) ----- */
  getChecklist() {
    return safe(db.checklist, []);
  },
  addChecklistItem(item) {
    db.checklist.unshift({ id: nextId("t", db.checklist), done: false, ...item });
    persist();
  },
  toggleChecklistItem(id) {
    const item = db.checklist.find((t) => t.id === id);
    if (item) {
      item.done = !item.done;
      persist();
    }
    return item;
  },
  /* stage: 0 = To Do, 1 = In Progress, 2 = Submitted */
  setChecklistStage(id, stage) {
    const item = db.checklist.find((t) => t.id === id);
    if (item) {
      item.stage = stage;
      item.done = stage === 2;
      persist();
    }
    return item;
  },

  /* ----- Leave requests ----- */
  getLeaveRequests() {
    return safe(db.leaveRequests, []);
  },
  addLeaveRequest(req) {
    const item = {
      id: nextId("l", db.leaveRequests || []),
      internId: "",
      name: "",
      department: "",
      leaveType: "Casual Leave",
      from: "",
      to: "",
      reason: "",
      status: "Pending",
      remarks: "",
      ...req,
    };
    db.leaveRequests.unshift(item);
    persist();
    return item;
  },
  setLeaveStatus(id, status, remarks) {
    const req = db.leaveRequests.find((l) => l.id === id);
    if (req) {
      req.status = status;
      if (remarks !== undefined) req.remarks = remarks;
      persist();
    }
    return req;
  },
  getLeaveQuota() {
    return { total: 15 };
  },

  /* ----- Batches ----- */
  getBatches() {
    return safe(db.batches, []);
  },
  addBatch(batch) {
    const item = {
      id: nextId("b", db.batches || []),
      internCount: 0,
      status: "Upcoming",
      ...batch,
    };
    db.batches.push(item);
    persist();
    return item;
  },
  updateBatch(id, patch) {
    const batch = (db.batches || []).find((b) => b.id === id);
    if (batch) {
      Object.assign(batch, patch);
      persist();
    }
    return batch;
  },
  deleteBatch(id) {
    const idx = (db.batches || []).findIndex((b) => b.id === id);
    if (idx >= 0) {
      const [removed] = db.batches.splice(idx, 1);
      persist();
      return removed;
    }
    return null;
  },

  /* Mark expired batches Completed / today's ranges Active (kept simple for demo) */
  syncBatchStatuses() {
    const today = new Date().toISOString().slice(0, 10);
    (db.batches || []).forEach((b) => {
      if (b.status === "Completed") return;
      if (b.endDate && b.endDate < today) b.status = "Completed";
      else if (b.startDate && b.startDate <= today) b.status = "Active";
    });
    persist();
  },

  getAwayToday() {
    return safe(db.awayToday, []);
  },

  getAttendanceSummary() {
    return safe(db.attendance, { present: 0, leave: 0, absent: 0 });
  },
  setAttendanceSummary(present, leave, absent) {
    db.attendance = { present, leave, absent };
    persist();
  },

  /* ----- Intern profile + attendance logs ----- */
  getInternProfile() {
    return safe(db.internProfile, null) || db.interns[0] || null;
  },
  getAttendanceLogs() {
    return safe(db.attendanceLogs, []);
  },
  addAttendanceLog(entry) {
    db.attendanceLogs.unshift(entry);
    persist();
  },

  /* ----- Mentor data ----- */
  getMentorInterns(mentorName) {
    const map = safe(db.mentorInterns, {});
    return safe(map[mentorName], Object.values(map)[0] || []);
  },
  getSkillScores() {
    return safe(db.skillScores, []);
  },
  getSubmissions(mentorName) {
    return safe(db.submissions, []);
  },
  setSubmissionStatus(id, status, notes) {
    const sub = (db.submissions || []).find((s) => s.id === id);
    if (sub) {
      sub.status = status;
      if (notes !== undefined) sub.notes = notes;
      persist();
    }
    return sub;
  },

  /* ----- Intern clock in / out ----- */
  getTimeLogs() {
    return safe(db.timeLogs, []);
  },
  clockIn(iso) {
    const entry = { id: nextId("tl", db.timeLogs), in: iso, out: null };
    db.timeLogs.push(entry);
    persist();
    return entry;
  },
  clockOut(iso) {
    const open = (db.timeLogs || []).find((t) => t.out === null);
    if (open) {
      open.out = iso;
      persist();
      return open;
    }
    return null;
  },
  openTimeLog() {
    return (db.timeLogs || []).find((t) => t.out === null) || null;
  },

  /* ----- Staff users (User & Role Management) ----- */
  getUsers() {
    return safe(db.users, []);
  },
  addUser(user) {
    const item = {
      id: "u-" + String((db.users || []).length + 1).padStart(3, "0"),
      status: "Active",
      ...user,
    };
    db.users.push(item);
    persist();
    return item;
  },
  updateUser(id, patch) {
    const user = (db.users || []).find((u) => u.id === id);
    if (user) {
      Object.assign(user, patch);
      persist();
    }
    return user;
  },
  toggleUserStatus(id) {
    const user = (db.users || []).find((u) => u.id === id);
    if (user) {
      user.status = user.status === "Active" ? "Inactive" : "Active";
      persist();
    }
    return user;
  },

  /* ----- Intern enrichment ----- */
  updateIntern(id, patch) {
    const intern = (db.interns || []).find((i) => i.id === id);
    if (intern) {
      Object.assign(intern, patch);
      persist();
    }
    return intern;
  },
  deleteIntern(id) {
    const idx = (db.interns || []).findIndex((i) => i.id === id);
    if (idx >= 0) {
      const [removed] = db.interns.splice(idx, 1);
      persist();
      return removed;
    }
    return null;
  },

  /* ----- Projects ----- */
  getProjects() {
    return safe(db.projects, []);
  },
  addProject(project) {
    const item = {
      id: nextId("p", db.projects || []),
      clientOrCategory: "Internal Product",
      teamMembers: [],
      progressPct: 0,
      status: "Planning",
      ...project,
    };
    db.projects.push(item);
    persist();
    return item;
  },
  updateProject(id, patch) {
    const project = (db.projects || []).find((item) => item.id === id);
    if (project) {
      Object.assign(project, patch);
      if (project.progressPct >= 100) project.status = "Completed";
      persist();
    }
    return project;
  },

  /* ----- Performance evaluations ----- */
  getEvaluations() {
    return safe(db.evaluations, []);
  },
  saveEvaluation(evaluation) {
    const ratings = evaluation.ratings || {};
    const values = [ratings.technicalSkills, ratings.communication, ratings.punctualityAttendance, ratings.taskQuality, ratings.teamwork].map(Number);
    const overallScore = Math.round((values.reduce((sum, value) => sum + value, 0) / 50) * 100);
    const item = {
      id: evaluation.id || nextId("ev", db.evaluations || []),
      ...evaluation,
      overallScore,
      month: evaluation.month || new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    };
    const index = (db.evaluations || []).findIndex((entry) => entry.id === item.id);
    if (index >= 0) db.evaluations[index] = item;
    else db.evaluations.unshift(item);

    const intern = (db.interns || []).find((entry) => entry.id === item.internId || entry.name === item.internName);
    if (intern) {
      intern.avgScore = overallScore;
      intern.score = overallScore;
    }
    persist();
    return item;
  },

  /* ----- Sign-up requests (Admin approval workflow) ----- */
  getPendingRegistrations() {
    return safe(db.pendingRegistrations, []);
  },
  addPendingRegistration(request) {
    const item = { id: "pr-" + Math.random().toString(36).slice(2, 8), requestedAt: new Date().toISOString(), ...request };
    db.pendingRegistrations.push(item);
    persist();
    return item;
  },
  findRegistration(username, email) {
    const u = (username || "").trim().toLowerCase();
    const e = (email || "").trim().toLowerCase();
    return (db.pendingRegistrations || []).find(
      (r) => r.username.toLowerCase() === u || (e && r.email.toLowerCase() === e)
    );
  },
  removePendingRegistration(id) {
    db.pendingRegistrations = (db.pendingRegistrations || []).filter((r) => r.id !== id);
    persist();
  },

  /* ----- Approved registered accounts ----- */
  getRegisteredUsers() {
    return safe(db.registeredUsers, []);
  },
  addRegisteredUser(account) {
    db.registeredUsers.push(account);
    persist();
    return account;
  },
  findRegisteredUser(username) {
    const u = (username || "").trim().toLowerCase();
    return (db.registeredUsers || []).find((r) => r.username.toLowerCase() === u) || null;
  },
  findRegisteredByEmail(email) {
    const e = (email || "").trim().toLowerCase();
    return (db.registeredUsers || []).find((r) => (r.email || "").toLowerCase() === e) || null;
  },
  updateRegisteredPassword(username, newPassword) {
    const user = this.findRegisteredUser(username);
    if (user) {
      user.password = newPassword;
      persist();
    }
    return user;
  },

  /* ----- Notifications ----- */
  addNotification(notification) {
    db.notifications.unshift({ id: "n-" + Math.random().toString(36).slice(2, 8), time: "Just now", unread: true, ...notification });
    persist();
  },

  updateAttendanceLog(entry) {
    const log = (db.attendanceLogs || []).find((l) => l.date === entry.date);
    if (log) {
      Object.assign(log, entry);
      persist();
    }
    return log;
  },

  resetDemoData() {
    localStorage.removeItem(STORE_KEY);
  },
};
