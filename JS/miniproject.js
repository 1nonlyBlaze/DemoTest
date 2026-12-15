let task = [];

function render() {
  let html = '';
  for (let i = 0; i < task.length; i++) {
    html += `<li>${task[i]} <button id="btnDel" onclick="deleteTask(${i})">Delete</button></li>`;
  }
  document.getElementById("lists").innerHTML = html;
}
function addTasks() {
  let inputTask = document.getElementById("task").value.trim();
  if (inputTask !== "") {
    task.push(inputTask);
    document.getElementById("msg").innerHTML = 'Task Added';
    render();
  }
  else {
    document.getElementById("msg").innerHTML = 'Add a task!'
  }
}
//Delete task 
function deleteTask(i) {
  task.splice(i, 2)
  render();
}
