const express = require("express");
const fs = require("fs");
const cors = require("cors");
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Helper functions
function readTasks() {
  const data = fs.readFileSync("tasks.json", "utf-8");
  return JSON.parse(data);
}

function writeTasks(tasks) {
  fs.writeFileSync("tasks.json", JSON.stringify(tasks, null, 2));
}

// GET all tasks
app.get("/tasks", (req, res) => {
  const tasks = readTasks();
  res.json(tasks);
});

// POST new task
app.post("/tasks", (req, res) => {
  const tasks = readTasks();
  const newTask = {
    id: tasks.length > 0 ? tasks[tasks.length - 1].id + 1 : 1,
    title: req.body.title,
    priority: req.body.priority,
    deadline: req.body.deadline,
    completed: false
  };
  tasks.push(newTask);
  writeTasks(tasks);
  res.json({ message: "Task added", task: newTask });
});

// PUT – mark completed
app.put("/tasks/:id", (req, res) => {
  const tasks = readTasks();
  const taskId = parseInt(req.params.id);
  const task = tasks.find(t => t.id === taskId);
  if (!task) return res.status(404).json({ message: "Task not found" });
  task.completed = true;
  writeTasks(tasks);
  res.json({ message: "Task completed", task });
});

// DELETE task
app.delete("/tasks/:id", (req, res) => {
  let tasks = readTasks();
  const taskId = parseInt(req.params.id);
  tasks = tasks.filter(t => t.id !== taskId);
  writeTasks(tasks);
  res.json({ message: "Task deleted" });
});

// GET next recommended task
app.get("/tasks/next", (req, res) => {
  const tasks = readTasks().filter(t => !t.completed);
  if (tasks.length === 0) return res.json({ message: "No pending tasks" });

  // Sort by priority (high to low) then deadline
  tasks.sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return new Date(a.deadline) - new Date(b.deadline);
  });

  res.json({ nextTask: tasks[0] });
});

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

