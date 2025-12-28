const API = "http://localhost:5000/tasks";

// Fetch and render tasks
async function fetchTasks() {
  const res = await fetch(API);
  const data = await res.json();
  renderTasks(data);
  fetchNextTask();
}

// Render tasks
function renderTasks(tasks) {
  const container = document.getElementById("taskList");
  container.innerHTML = "";

  tasks.forEach((task, index) => {
    const card = document.createElement("div");
    card.classList.add("task-card");

    if(task.priority === 3) card.classList.add("high");
    else if(task.priority === 2) card.classList.add("medium");
    else card.classList.add("low");

    // Countdown
    const today = new Date();
    const deadlineDate = new Date(task.deadline);
    const daysLeft = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));

    card.innerHTML = `
      <h3>${index + 1}. ${task.title}</h3>
      <p>Priority: ${task.priority}</p>
      <p>Deadline: ${task.deadline} (${daysLeft} days left)</p>
      <p>Completed: ${task.completed ? "✅" : "❌"}</p>
      <div class="buttons">
        ${!task.completed ? `<button onclick="markCompleted(${task.id})">Done</button>` : ""}
        <button onclick="deleteTask(${task.id})">Delete</button>
      </div>
    `;

    container.appendChild(card);
  });

  enableDragAndDrop();
}

// Add task
async function addTask() {
  const title = document.getElementById("title").value;
  const priority = parseInt(document.getElementById("priority").value);
  const deadline = document.getElementById("deadline").value;

  if (!title || !deadline) return alert("Please fill all fields");

  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, priority, deadline })
  });

  document.getElementById("title").value = "";
  document.getElementById("deadline").value = "";
  fetchTasks();
}

// Mark completed
async function markCompleted(id) {
  await fetch(`${API}/${id}`, { method: "PUT" });
  fetchTasks();
}

// Delete task
async function deleteTask(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  fetchTasks();
}

// Next task
async function fetchNextTask() {
  const res = await fetch(`${API}/next`);
  const data = await res.json();
  document.getElementById("nextTask").textContent = data.nextTask
    ? `${data.nextTask.title} (Priority: ${data.nextTask.priority})`
    : data.message;
}

// Drag & drop
function enableDragAndDrop() {
  const cards = document.querySelectorAll('.task-card');
  let dragSrcEl = null;

  cards.forEach(card => {
    card.setAttribute('draggable', true);

    card.addEventListener('dragstart', (e) => {
      dragSrcEl = card;
      e.dataTransfer.effectAllowed = 'move';
      card.style.opacity = '0.5';
    });

    card.addEventListener('dragend', () => {
      card.style.opacity = '1';
    });

    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });

    card.addEventListener('drop', (e) => {
      e.stopPropagation();
      if (dragSrcEl !== card) {
        const parent = card.parentNode;
        parent.insertBefore(dragSrcEl, card);
      }
    });
  });
}

// Event listener
document.getElementById("addBtn").addEventListener("click", addTask);
fetchTasks();



