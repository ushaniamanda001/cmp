/* EduPath Mobile — sample data shared by all screens. */

const COURSES = [
  { id: "math-found", kind: "math", emblem: "calculator", tag: "Math", title: "Mathematics Foundations",
    short: "Algebra · Geometry · Statistics",
    instructor: "Dr. Priya Anand",
    rating: 4.8, students: "2,140",
    time: "4h 20m", lessons: "12 lessons",
    progress: 65,
    description: "A structured introduction to the mathematics topics most often tested across professional assessments. You'll work through algebra, geometry and data interpretation with worked examples drawn from real past papers.",
    syllabus: [
      { id: "s1", title: "Semester 1 · Foundations", lessons: [
        { id: "l1-1", title: "Number sense & operations", time: "18 min", status: "done" },
        { id: "l1-2", title: "Fractions, decimals, percents", time: "22 min", status: "done" },
        { id: "l1-3", title: "Algebra: linear equations", time: "26 min", status: "active", lessonNum: 8 },
        { id: "l1-4", title: "Algebra: inequalities", time: "20 min", status: "todo" }
      ]},
      { id: "s2", title: "Semester 2 · Applications", lessons: [
        { id: "l2-1", title: "Geometry foundations", time: "24 min", status: "todo" },
        { id: "l2-2", title: "Measurement", time: "18 min", status: "todo" },
        { id: "l2-3", title: "Data & statistics", time: "28 min", status: "todo" }
      ]}
    ]
  },
  { id: "sci-ess", kind: "sci", emblem: "flask-conical", tag: "Science", title: "Science Essentials",
    short: "Physics · Chemistry · Biology",
    instructor: "Mr. Daniel Okonkwo",
    rating: 4.7, students: "1,820",
    time: "5h 10m", lessons: "15 lessons",
    progress: 28,
    description: "The core science topics in one tight survey. Cover the building blocks of physics, chemistry and biology with clear explanations and labelled diagrams."
  },
  { id: "lit", kind: "lit", emblem: "book-open", tag: "Language Arts", title: "Reading & Writing Intensive",
    short: "Comprehension · Composition · Grammar",
    instructor: "Ms. Hana Iqbal",
    rating: 4.9, students: "3,008",
    time: "3h 50m", lessons: "10 lessons",
    progress: 0,
    description: "Sharpen reading comprehension and writing fluency. Practice with passages and prompts that mirror real assessment formats."
  },
  { id: "soc", kind: "soc", emblem: "landmark", tag: "Social Studies", title: "Social Studies Survey",
    short: "Civics · History · Geography",
    instructor: "Dr. Marcus Adeyemi",
    rating: 4.6, students: "1,406",
    time: "4h 00m", lessons: "11 lessons",
    progress: 0,
    description: "An overview of civic, historical and geographic concepts you're expected to know."
  },
  { id: "code", kind: "code", emblem: "code-2", tag: "Tech", title: "Intro to Programming",
    short: "Logic · Variables · Functions",
    instructor: "Mr. Jin-woo Park",
    rating: 4.8, students: "2,540",
    time: "6h 15m", lessons: "18 lessons",
    progress: 12,
    description: "Programming concepts taught in plain language — no prior coding experience required."
  },
  { id: "biz", kind: "biz", emblem: "briefcase", tag: "Business", title: "Business Communication",
    short: "Email · Reports · Meetings",
    instructor: "Ms. Aisha Mwangi",
    rating: 4.7, students: "980",
    time: "2h 50m", lessons: "8 lessons",
    progress: 0,
    description: "The everyday written and spoken communication skills professionals are expected to have."
  }
];

const NOTIFS = [
  { id: "n1", ico: "check-circle", tone: "success", title: "Enrolment approved · Mathematics Foundations", body: "You can now access lessons and materials.", when: "12 min ago", read: false },
  { id: "n2", ico: "award", tone: "success", title: "5-day streak earned", body: "Keep the streak alive — finish one lesson today.", when: "2 h ago", read: false },
  { id: "n3", ico: "play-circle", tone: "info", title: "New lesson available · Science Essentials", body: "Lesson 5 — States of Matter is now ready.", when: "Yesterday", read: false },
  { id: "n4", ico: "check-circle", tone: "success", title: "Enrolment approved · Science Essentials", body: "Course unlocked. Lesson 1 is ready.", when: "2 days ago", read: true },
  { id: "n5", ico: "clock", tone: "warning", title: "Enrolment pending · Reading & Writing", body: "Your request is awaiting admin approval.", when: "3 days ago", read: true },
  { id: "n6", ico: "message-square", tone: "info", title: "Reply from Dr. Priya Anand", body: "On 'Question about Lesson 7 worksheet'.", when: "1 week ago", read: true }
];

const CERTIFICATES = [
  { id: "c1", title: "Foundations of Statistics", issued: "Mar 2026", hours: "12h" },
  { id: "c2", title: "Business Writing Basics",   issued: "Jan 2026", hours: "8h"  },
  { id: "c3", title: "Spreadsheet Essentials",    issued: "Nov 2025", hours: "10h" }
];

const USER = {
  name: "Anjali Silva",
  email: "anjali.silva@futurecx.com",
  joined: "Joined March 2025",
  city: "Colombo, Sri Lanka",
  stats: { enrolled: 4, completed: 6, hours: 38, streak: 5 }
};

Object.assign(window, { COURSES, NOTIFS, CERTIFICATES, USER });
