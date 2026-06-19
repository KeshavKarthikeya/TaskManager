# Task Manager

## About

Task Manager is a responsive and interactive web application designed to help users efficiently organize and manage their daily tasks. Built entirely with HTML5, CSS3, and Vanilla JavaScript, the application provides a clean and intuitive interface for creating, tracking, and managing tasks without requiring any backend server or external dependencies.

All task data is stored locally using the browser's localStorage, ensuring persistence across sessions while maintaining fast performance and simplicity.

---

## Core Features

| Feature             | Description                                       |
| ------------------- | ------------------------------------------------- |
| Task Management     | Create, edit, delete, and mark tasks as completed |
| Search & Filter     | Search tasks instantly and filter by status       |
| Priority Levels     | Assign Low, Medium, or High priority              |
| Due Dates           | Set deadlines and track overdue tasks             |
| Analytics Dashboard | Monitor productivity and completion statistics    |
| Dark / Light Mode   | Switch themes with saved user preferences         |
| Drag & Drop         | Reorder tasks easily through drag-and-drop        |
| Backup & Restore    | Export and import tasks using JSON files          |
| Data Persistence    | Automatic storage using localStorage              |

---

## Features Implemented

✅ Add, edit, delete, and complete tasks

✅ Filter tasks by All, Active, and Completed

✅ Real-time task search

✅ Task prioritization with color indicators

✅ Due date management and overdue detection

✅ Progress tracking and completion analytics

✅ Drag-and-drop task reordering

✅ Dark and Light theme support

✅ Backup and Restore functionality

✅ Responsive design for Desktop, Tablet, and Mobile devices

✅ Data persistence using localStorage

---

## Technologies Used

* HTML5
* CSS3
* JavaScript (ES6)
* localStorage API
* CSS Grid & Flexbox

---

## Folder Structure

```text
TaskManager/
├── index.html
├── docs.html
│
├── css/
│   ├── style.css
│   └── theme.css
│
├── js/
│   ├── storage.js
│   ├── utils.js
│   ├── ui.js
│   └── app.js
│
├── images/
│   └── logo.jpeg
│
└── README.md
```

---

## Setup — Run Locally

### Prerequisites

A modern web browser:

* Google Chrome
* Mozilla Firefox
* Microsoft Edge
* Safari

### Option 1 — Open Directly

```bash
open index.html
```

or simply double-click `index.html`

### Option 2 — Python Server

```bash
python3 -m http.server 5500
```

Open:

```text
http://localhost:5500
```

### Option 3 — VS Code Live Server

Right-click `index.html`

Select:

```text
Open with Live Server
```

---

## Task Object Structure

```javascript
{
  id: 1718600000000,
  text: "Complete Internship Task",
  completed: false,
  createdAt: "2026-06-18T10:00:00",
  priority: "high",
  dueDate: "2026-06-20"
}
```

---

## Analytics Dashboard

The application provides:

* Total Tasks Count
* Completed Tasks
* Active Tasks
* Completion Percentage
* Tasks Due Today
* Overdue Tasks
* Priority Distribution

---

## Learning Outcomes

This project demonstrates practical implementation of:

* DOM Manipulation
* Event Handling
* JavaScript Array Methods
* Local Storage Management
* Drag-and-Drop APIs
* Responsive Web Design
* Modular JavaScript Architecture
* UI/UX Design Principles

---

## Author

**Andamdas Keshav Karthikeya**

B.Tech Computer Science & Engineering (Cyber Security)

Geethanjali College of Engineering and Technology, Hyderabad

📧 [andamdaskeshavkarthikeya@gmail.com](mailto:andamdaskeshavkarthikeya@gmail.com)

🌐 GitHub: KeshavKarthikeya

