var tasks     = [];
var history   = [];
var editIndex = null;

var taskListEl      = document.getElementById('taskList');
var historyListEl   = document.getElementById('historyList');
var emptyMsg        = document.getElementById('emptyMsg');
var historyEmptyMsg = document.getElementById('historyEmptyMsg');
var taskInput       = document.getElementById('taskInput');
var dueDateInput    = document.getElementById('dueDateInput');
var modalTitle      = document.getElementById('modalTitle');
var modalOverlay    = document.getElementById('modalOverlay');
var taskCountEl     = document.getElementById('taskCount');

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(function(p) { p.classList.remove('active'); });
  document.getElementById(pageId).classList.add('active');
  if (pageId === 'historyPage') renderHistory();
}

function openAddModal() {
  editIndex = null;
  modalTitle.textContent = 'New task';
  taskInput.value = '';
  dueDateInput.value = '';
  modalOverlay.classList.add('open');
  setTimeout(function() { taskInput.focus(); }, 50);
}

function openEditModal(index) {
  editIndex = index;
  modalTitle.textContent = 'Edit task';
  taskInput.value = tasks[index].name;
  dueDateInput.value = tasks[index].due;
  modalOverlay.classList.add('open');
  setTimeout(function() { taskInput.focus(); }, 50);
}

function closeModal() {
  modalOverlay.classList.remove('open');
}

modalOverlay.addEventListener('click', function(e) {
  if (e.target === modalOverlay) closeModal();
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeModal();
});

function saveTask() {
  var name = taskInput.value.trim();
  var due  = dueDateInput.value;
  if (name === '') { taskInput.focus(); return; }
  if (editIndex === null) {
    tasks.push({ name: name, due: due, done: false });
  } else {
    tasks[editIndex].name = name;
    tasks[editIndex].due  = due;
  }
  closeModal();
  renderTasks();
}

taskInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') saveTask();
});

function completeTask(index) {
  tasks[index].done = true;
  history.unshift({ name: tasks[index].name, due: tasks[index].due, action: 'completed' });
  renderTasks();
}

function deleteTask(index) {
  history.unshift({ name: tasks[index].name, due: tasks[index].due, action: 'deleted' });
  tasks.splice(index, 1);
  renderTasks();
}

function formatDate(d) {
  if (!d) return 'no date';
  var parts = d.split('-');
  var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return months[parseInt(parts[1])-1] + ' ' + parseInt(parts[2]);
}

function renderTasks() {
  taskListEl.innerHTML = '';
  var total = tasks.length;
  taskCountEl.textContent = total === 0 ? 'no tasks' : total + (total === 1 ? ' task' : ' tasks');

  if (total === 0) {
    emptyMsg.classList.add('visible');
    return;
  }
  emptyMsg.classList.remove('visible');

  tasks.forEach(function(task, index) {
    var item = document.createElement('div');
    item.className = 'task-item';

    // Checkbox
    var check = document.createElement('div');
    check.className = 'task-check' + (task.done ? ' checked' : '');
    if (!task.done) {
      check.addEventListener('click', function() { completeTask(index); });
    }

    // Body
    var body = document.createElement('div');
    body.className = 'task-body';

    var nameEl = document.createElement('div');
    nameEl.className = 'task-name' + (task.done ? ' done' : '');
    nameEl.textContent = task.name;

    var meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.innerHTML = formatDate(task.due) + '&ensp;·&ensp;';

    var pill = document.createElement('span');
    pill.className = 'pill ' + (task.done ? 'pill-done' : 'pill-active');
    pill.textContent = task.done ? 'done' : 'active';
    meta.appendChild(pill);

    body.appendChild(nameEl);
    body.appendChild(meta);

    // Actions
    var actions = document.createElement('div');
    actions.className = 'task-actions';

    if (!task.done) {
      var editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.textContent = 'edit';
      editBtn.addEventListener('click', function() { openEditModal(index); });
      actions.appendChild(editBtn);
    }

    var delBtn = document.createElement('button');
    delBtn.className = 'icon-btn danger';
    delBtn.textContent = 'del';
    delBtn.addEventListener('click', function() { deleteTask(index); });
    actions.appendChild(delBtn);

    item.appendChild(check);
    item.appendChild(body);
    item.appendChild(actions);
    taskListEl.appendChild(item);
  });
}

function renderHistory() {
  historyListEl.innerHTML = '';
  if (history.length === 0) {
    historyEmptyMsg.classList.add('visible');
    return;
  }
  historyEmptyMsg.classList.remove('visible');

  history.forEach(function(entry) {
    var item = document.createElement('div');
    item.className = 'history-item';

    var body = document.createElement('div');
    body.className = 'task-body';

    var nameEl = document.createElement('div');
    nameEl.className = 'task-name done';
    nameEl.textContent = entry.name;

    var meta = document.createElement('div');
    meta.className = 'task-meta';
    meta.textContent = formatDate(entry.due);

    body.appendChild(nameEl);
    body.appendChild(meta);

    var pill = document.createElement('span');
    pill.className = 'pill ' + (entry.action === 'deleted' ? 'pill-del' : 'pill-done');
    pill.textContent = entry.action;

    item.appendChild(body);
    item.appendChild(pill);
    historyListEl.appendChild(item);
  });
}

renderTasks();
