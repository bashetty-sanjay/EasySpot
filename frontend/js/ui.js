import {
  registerUser,
  loginUser,
  logoutUser,
  isLoggedIn,
  requireAuth,
  getUserRole
} from "./auth.js";

import {
  createSlot,
  getSlots,
  getAvailableSlots,
  bookSlot,
  getUserBookings,
  getAllBookings,
  cancelBooking
} from "./booking.js";

export function showMessage(el, text, type = "success") {
  el.textContent = text;
  el.className = "message " + type;
}

/* INDEX PAGE */
export function initIndexPage() {
  const dashboardLink = document.getElementById("dashboardLink");
  dashboardLink.style.display = isLoggedIn() ? "inline-block" : "none";
}

/* REGISTER PAGE */
export function initRegisterPage() {
  const form = document.getElementById("registerForm");
  const msg = document.getElementById("registerMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    const data = await registerUser(name, email, password);

    if (data.message === "Registered successfully") {
      showMessage(msg, "Registered! Redirecting to login...", "success");
      setTimeout(() => (window.location.href = "login.html"), 1500);
    } else {
      showMessage(msg, data.message || data.error, "error");
    }
  });
}

/* LOGIN PAGE */
export function initLoginPage() {
  const form = document.getElementById("loginForm");
  const msg = document.getElementById("loginMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    const data = await loginUser(email, password);

    if (data.token) {
      showMessage(msg, "Login successful! Redirecting...", "success");
      setTimeout(() => (window.location.href = "dashboard.html"), 1000);
    } else {
      showMessage(msg, data.message || data.error, "error");
    }
  });
}

/* DASHBOARD PAGE */
export function initDashboardPage() {
  requireAuth();

  const role = getUserRole();
  const logoutBtn = document.getElementById("logoutBtn");
  logoutBtn.addEventListener("click", () => {
    logoutUser();
    window.location.href = "index.html";
  });

  const roleSpan = document.getElementById("roleSpan");
  if (roleSpan) {
    roleSpan.textContent = role.toUpperCase();
    roleSpan.className = "badge " + (role === "admin" ? "admin" : "user");
  }

  const slotSection = document.getElementById("slotSection");
  if (role !== "admin") {
    slotSection.style.display = "none";
  }

  const slotForm = document.getElementById("slotForm");
  const slotMsg = document.getElementById("slotMsg");
  const bookingForm = document.getElementById("bookingForm");
  const bookingMsg = document.getElementById("bookingMsg");
  const slotsTableBody = document.querySelector("#slotsTable tbody");
  const bookingsTableBody = document.querySelector("#bookingsTable tbody");

  const checkStart = document.getElementById("checkStart");
  const checkEnd = document.getElementById("checkEnd");
  const checkBtn = document.getElementById("checkBtn");
  const availableSlotsDiv = document.getElementById("availableSlots");

  if (slotForm) {
    slotForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const slotNumber = slotForm.slotNumber.value.trim();
      const data = await createSlot(slotNumber);

      if (data.message === "Slot created") {
        showMessage(slotMsg, "Slot created", "success");
        slotForm.reset();
        loadSlots();
      } else {
        showMessage(slotMsg, data.message || data.error, "error");
      }
    });
  }

  bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const vehicleNumber = bookingForm.vehicleNumber.value.trim();
    const slotNumber = bookingForm.slotNumber.value.trim();
    const startTime = bookingForm.startTime.value;
    const endTime = bookingForm.endTime.value;

    const data = await bookSlot({ vehicleNumber, slotNumber, startTime, endTime });

    if (data.message === "Booking successful") {
      showMessage(bookingMsg, data.bill || "Booking successful", "success");
      bookingForm.reset();
      loadBookings();
    } else {
      showMessage(bookingMsg, data.message || data.error, "error");
    }
  });

  checkBtn.addEventListener("click", async () => {
    const startTime = checkStart.value;
    const endTime = checkEnd.value;
    const res = await getAvailableSlots(startTime, endTime);

    if (res.message) {
      availableSlotsDiv.innerHTML = `<p class="message error">${res.message}</p>`;
      return;
    }

    if (!res.length) {
      availableSlotsDiv.innerHTML = "<p>No slots available in this time range.</p>";
      return;
    }

    let html = "<p>Available Slots:</p><ul>";
    res.forEach((s) => {
      html += `<li>Slot ${s.slotNumber}</li>`;
    });
    html += "</ul>";
    availableSlotsDiv.innerHTML = html;
  });

  async function loadSlots() {
    const slots = await getSlots();
    slotsTableBody.innerHTML = "";
    slots.forEach((slot) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${slot.slotNumber}</td>`;
      slotsTableBody.appendChild(tr);
    });
  }

  async function loadBookings() {
    const bookings = role === "admin" ? await getAllBookings() : await getUserBookings();
    bookingsTableBody.innerHTML = "";

    bookings.forEach((b) => {
      const start = new Date(b.startTime).toLocaleString();
      const end = new Date(b.endTime).toLocaleString();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${b.userName}</td>
        <td>${b.vehicleNumber}</td>
        <td>${b.slotId ? b.slotId.slotNumber : "-"}</td>
        <td>${start}</td>
        <td>${end}</td>
        <td>₹${b.price}</td>
        <td>
          <button data-id="${b._id}" class="cancelBtn">Cancel</button>
        </td>
          <td>
            <button data-id="${b._id}" class="viewBtn">View</button>
          </td>
      `;
      bookingsTableBody.appendChild(tr);
    });

    document.querySelectorAll(".cancelBtn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        const res = await cancelBooking(id);
        alert(res.message || res.error);
        loadBookings();
      });
    });

    // View details modal behavior
    document.querySelectorAll(".viewBtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const booking = bookings.find((x) => x._id === id);
        const detailsBody = document.getElementById("detailsBody");
        if (!booking) {
          detailsBody.innerHTML = "<p class='message error'>Details not found</p>";
        } else {
          const startFull = new Date(booking.startTime).toLocaleString();
          const endFull = new Date(booking.endTime).toLocaleString();
          detailsBody.innerHTML = `
            <div class="detail-row"><strong>User:</strong> ${booking.userName || '-'} </div>
            <div class="detail-row"><strong>Vehicle:</strong> ${booking.vehicleNumber || '-'} </div>
            <div class="detail-row"><strong>Slot:</strong> ${booking.slotId ? booking.slotId.slotNumber : '-'} </div>
            <div class="detail-row"><strong>Start:</strong> ${startFull} </div>
            <div class="detail-row"><strong>End:</strong> ${endFull} </div>
            <div class="detail-row"><strong>Price:</strong> ₹${booking.price || 0} </div>
          `;
        }
        document.getElementById("detailsModal").classList.add("show");
      });
    });

    // Modal close handlers
    const closeBtn = document.getElementById("closeModalBtn");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        document.getElementById("detailsModal").classList.remove("show");
      });
    }

    const modalEl = document.getElementById("detailsModal");
    if (modalEl) {
      modalEl.addEventListener("click", (e) => {
        if (e.target === modalEl) modalEl.classList.remove("show");
      });
    }
  }

  loadSlots();
  loadBookings();
}
