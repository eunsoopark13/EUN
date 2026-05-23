const form = document.querySelector("#studyForm");
const subjectInput = document.querySelector("#subjectInput");
const taskInput = document.querySelector("#taskInput");
const timeInput = document.querySelector("#timeInput");
const taskList = document.querySelector("#taskList");
const emptyMessage = document.querySelector("#emptyMessage");
const totalCount = document.querySelector("#totalCount");
const doneCount = document.querySelector("#doneCount");
const leftCount = document.querySelector("#leftCount");
const progressText = document.querySelector("#progressText");
const todayDate = document.querySelector("#todayDate");
const clearDoneButton = document.querySelector("#clearDoneButton");

const STORAGE_KEY = "simple-study-planner";

let plans = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function savePlans() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

function formatToday() {
  const formatter = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  });

  todayDate.textContent = formatter.format(new Date());
}

function updateSummary() {
  const total = plans.length;
  const done = plans.filter((plan) => plan.done).length;
  const left = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  totalCount.textContent = total;
  doneCount.textContent = done;
  leftCount.textContent = left;
  progressText.textContent = `${percent}%`;
}

function renderPlans() {
  taskList.innerHTML = "";

  plans
    .sort((a, b) => a.time.localeCompare(b.time))
    .forEach((plan) => {
      const item = document.createElement("li");
      item.className = `task-item${plan.done ? " done" : ""}`;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = plan.done;
      checkbox.setAttribute("aria-label", `${plan.task} 완료 체크`);
      checkbox.addEventListener("change", () => togglePlan(plan.id));

      const text = document.createElement("div");
      text.className = "task-text";

      const title = document.createElement("strong");
      title.textContent = plan.task;

      const meta = document.createElement("span");
      meta.textContent = `${plan.time} · ${plan.subject}`;

      const deleteButton = document.createElement("button");
      deleteButton.className = "delete-button";
      deleteButton.type = "button";
      deleteButton.textContent = "×";
      deleteButton.setAttribute("aria-label", `${plan.task} 삭제`);
      deleteButton.addEventListener("click", () => deletePlan(plan.id));

      text.append(title, meta);
      item.append(checkbox, text, deleteButton);
      taskList.appendChild(item);
    });

  emptyMessage.classList.toggle("hidden", plans.length > 0);
  updateSummary();
}

function addPlan(event) {
  event.preventDefault();

  const newPlan = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    subject: subjectInput.value.trim(),
    task: taskInput.value.trim(),
    time: timeInput.value,
    done: false
  };

  plans.push(newPlan);
  savePlans();
  renderPlans();
  form.reset();
  subjectInput.focus();
}

function togglePlan(id) {
  plans = plans.map((plan) => {
    if (plan.id !== id) {
      return plan;
    }

    return { ...plan, done: !plan.done };
  });

  savePlans();
  renderPlans();
}

function deletePlan(id) {
  plans = plans.filter((plan) => plan.id !== id);
  savePlans();
  renderPlans();
}

function clearDonePlans() {
  plans = plans.filter((plan) => !plan.done);
  savePlans();
  renderPlans();
}

form.addEventListener("submit", addPlan);
clearDoneButton.addEventListener("click", clearDonePlans);

formatToday();
renderPlans();
