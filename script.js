const patientName = document.getElementById("patientName");
const doctorName = document.getElementById("doctorName");
const dateInput = document.getElementById("date");
const timeInput = document.getElementById("time");
const statusInput = document.getElementById("status");
const appointmentList = document.getElementById("appointmentList");
const searchInput = document.getElementById("searchInput");

const totalCount = document.getElementById("totalCount");
const todayCount = document.getElementById("todayCount");

let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
let currentFilter = "all";

renderAppointments();

function addAppointment() {
  if (
    patientName.value.trim() === "" ||
    dateInput.value === "" ||
    timeInput.value === ""
  ) {
    alert("Please fill all fields");
    return;
  }


  const isClash = appointments.some(app =>
    app.date === dateInput.value &&
    app.time === timeInput.value &&
    app.status !== "Cancelled"
  );

  if (isClash) {
    alert("Time slot already booked for this date. Please choose another time.");
    return;
  }

  appointments.push({
    patient: patientName.value.trim(),
    doctor: doctorName.value,
    date: dateInput.value,
    time: timeInput.value,
    status: statusInput.value
  });

  clearForm();
  renderAppointments();
}

function deleteAppointment(index) {
  appointments.splice(index, 1);
  renderAppointments();
}

function editAppointment(index) {
  const app = appointments[index];

  patientName.value = app.patient;
  dateInput.value = app.date;
  timeInput.value = app.time;
  statusInput.value = app.status;

  deleteAppointment(index);
}

function setFilter(filter) {
  currentFilter = filter;
  renderAppointments();
}

function renderAppointments() {
  appointmentList.innerHTML = "";

  let filtered = [...appointments];

  if (currentFilter !== "all") {
    filtered = filtered.filter(app => app.status === currentFilter);
  }

  const searchText = searchInput.value.toLowerCase();
  filtered = filtered.filter(app =>
    app.patient.toLowerCase().includes(searchText)
  );

  filtered.forEach((app, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${app.patient}</td>
      <td>${app.doctor}</td>
      <td>${app.date}</td>
      <td>${app.time}</td>
      <td>${app.status}</td>
      <td>
        <button class="action-btn edit" onclick="editAppointment(${index})">Edit</button>
        <button class="action-btn delete" onclick="deleteAppointment(${index})">Delete</button>
      </td>
    `;

    appointmentList.appendChild(row);
  });


  const today = new Date().toISOString().split("T")[0];

  totalCount.textContent = `Total Appointments: ${appointments.length}`;
  todayCount.textContent =
    `Today's Appointments: ${appointments.filter(a => a.date === today).length}`;

  localStorage.setItem("appointments", JSON.stringify(appointments));
}

function clearForm() {
  patientName.value = "";
  dateInput.value = "";
  timeInput.value = "";
  statusInput.value = "Scheduled";
}
function generateReport() {
  const selectedDate = document.getElementById("reportDate").value;
  if (!selectedDate) return alert("Select date");

  const daily = appointments.filter(a => a.date === selectedDate);

  let reportWindow = window.open("", "_blank");
  reportWindow.document.write(`
    <h2>Daily Appointment Report</h2>
    <h3>Date: ${selectedDate}</h3>
    <table border="1" cellspacing="0" cellpadding="8">
      <tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Status</th></tr>
      ${daily.map(d => `
        <tr>
          <td>${d.patient}</td>
          <td>${d.doctor}</td>
          <td>${d.time}</td>
          <td>${d.status}</td>
        </tr>`).join("")}
    </table>
    <br><button onclick="window.print()">Print / Save PDF</button>
  `);
}

function openCalendar() {
  const box = document.getElementById("calendarView");
  box.style.display = "block";
  box.innerHTML = "";

  const grouped = {};
  appointments.forEach(a => {
    if (!grouped[a.date]) grouped[a.date] = [];
    grouped[a.date].push(a);
  });

  for (let date in grouped) {
    box.innerHTML += `
      <div class="calendar-day">
        <strong>${date}</strong><br>
        ${grouped[date].map(d =>
          `${d.time} – ${d.patient} (${d.status})`
        ).join("<br>")}
      </div>
    `;
  }
}
