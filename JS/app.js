const themeToggleBtn = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

// Insert FA icons manually using SVG HTML
const moonIcon = `<i class="fas fa-moon"></i>`;
const sunIcon = `<i class="fas fa-sun"></i>`;

themeIcon.innerHTML = moonIcon; // Default icon

themeToggleBtn.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark-mode");

  themeIcon.innerHTML = isDark ? sunIcon : moonIcon;
  themeToggleBtn.classList.toggle("btn-outline-light", isDark);
  themeToggleBtn.classList.toggle("btn-outline-dark", !isDark);
});

// =========================
// Section (1): Initialize Bookmarks and Local Storage
// =========================

const tableBody = document.getElementById("bookmarkTableBody");

// Key used in localStorage to store bookmark data
const STORAGE_KEY = "bookmarks";

// Array to hold all bookmark objects
let bookmarks = [];

// Load bookmarks from localStorage (if they exist)
if (localStorage.getItem(STORAGE_KEY)) {
  bookmarks = JSON.parse(localStorage.getItem(STORAGE_KEY));
} else {
  bookmarks = [];
}

// Function to save current bookmarks back to localStorage
function saveBookmarks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

// =========================
// Shared Renderer: Display List of Bookmarks
// =========================

function renderBookmarkList(list) {
  tableBody.innerHTML = "";

  if (list.length === 0) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td colspan="6" class="text-center  py-4">
        <i class="fas fa-info-circle me-2"></i>
        No bookmarks found. Add some to get started!
      </td>
    `;
    tableBody.appendChild(row);
    return; // Exit early
  }

  for (var i = 0; i < list.length; i++) {
    const bookmark = list[i];
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${i + 1}</td>
      <td>
        <img src="https://www.google.com/s2/favicons?sz=32&domain_url=${
          bookmark.url
        }"
             alt="favicon" style="width:16px; height:16px; margin-right:8px;">
        ${bookmark.name}
      </td>
      <td>${bookmark.addedOn}</td>
      <td>${bookmark.updatedOn}</td>
      <td><span class="badge bg-info">${bookmark.category}</span></td>
      <td>
        <a href="${
          bookmark.url
        }" target="_blank" class="btn btn-sm btn-success me-1">
          <i class="fas fa-eye"></i> Visit
        </a>
        <button class="btn btn-sm btn-warning me-1 update-btn" data-index="${i}">
          <i class="fas fa-edit"></i> Update
        </button>
        <button class="btn btn-sm btn-danger delete-btn" data-index="${i}">
          <i class="fas fa-trash"></i> Delete
        </button>
      </td>
    `;

    tableBody.appendChild(row);
  }

  setupDeleteButtons();
  setupUpdateButtons();
}

/*The Generic render Function */
function renderBookmarks() {
  renderBookmarkList(bookmarks);
}

// =========================
// Section (3): Add / Update Bookmark
// =========================

// Select form and inputs
const form = document.getElementById("bookmarkForm");
const nameInput = document.getElementById("siteName");
const urlInput = document.getElementById("siteURL");
const categoryInput = document.getElementById("siteCategory");

// Function to validate URLs using a regular expression
function isValidURL(url) {
  const pattern = /^(https?:\/\/)?([\w\-]+\.)+[a-z]{2,6}(\/\S*)?$/i;

  /*
    Regex Explanation:
    - Optional http(s)
    - One or more domain parts
    - Ends with TLD (.com, .org, etc.)
    - Optional path
  */

  return pattern.test(url);
}

// Track the index of the bookmark currently being edited (-1 = add mode)
var editingIndex = -1;

// Handle form submission for both add and update
form.addEventListener("submit", function (e) {
  e.preventDefault();

  // Get input values
  const name = nameInput.value.trim();
  const url = urlInput.value.trim();
  const category = categoryInput.value;

  // 1️. Validate Site Name (must be at least 3 characters)
  if (name.length < 3) {
    Swal.fire({
      icon: "warning",
      title: "Name too short",
      text: "Site name must be at least 3 characters.",
    });
    return;
  }

  // 2️. Validate URL format
  if (!isValidURL(url)) {
    Swal.fire({
      icon: "error",
      title: "Invalid URL",
      html: "The URL must start with <b>http://</b> or <b>https://</b> and include a valid domain like <code>example.com</code>.",
    });
    return;
  }

  // 3️. Get current time in AM/PM format
  const now = new Date().toLocaleString("en-US", {
    hour12: true,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // 4️. Check if we're updating or adding
  if (editingIndex === -1) {
    // ========== ADD MODE ==========

    // Check for duplicates by URL
    const exists = bookmarks.some(function (b) {
      return b.url === url;
    });

    if (exists) {
      Swal.fire({
        icon: "info",
        title: "Duplicate URL",
        text: "This website is already bookmarked.",
      });
      return;
    }

    // Create a new bookmark object
    const newBookmark = {
      name,
      url,
      category,
      addedOn: now,
      updatedOn: now,
    };

    bookmarks.push(newBookmark); // Add to array
  } else {
    // ========== UPDATE MODE ==========

    // Update the existing bookmark
    bookmarks[editingIndex].name = name;
    bookmarks[editingIndex].url = url;
    bookmarks[editingIndex].category = category;
    bookmarks[editingIndex].updatedOn = now;

    editingIndex = -1; // Reset to add mode
    form.querySelector("button[type='submit']").textContent = "Submit"; // Reset button label
  }

  // 5️. Save and re-render
  saveBookmarks();
  renderBookmarks();
  form.reset();

  // Show success feedback
  Swal.fire({
    icon: "success",
    title: "Bookmark Saved!",
    text: "Your bookmark has been saved successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
});

function setupUpdateButtons() {
  // Select all update buttons currently in the table
  const updateButtons = document.querySelectorAll(".update-btn");

  // Loop over each and attach a click listener
  for (let i = 0; i < updateButtons.length; i++) {
    updateButtons[i].addEventListener("click", function () {
      const index = this.getAttribute("data-index");

      // Get the selected bookmark
      const bookmark = bookmarks[index];

      // Fill the form fields with the bookmark data
      document.getElementById("siteName").value = bookmark.name;
      document.getElementById("siteURL").value = bookmark.url;
      document.getElementById("siteCategory").value = bookmark.category;

      // Store this index for future update
      editingIndex = index;

      // Change the button text to indicate update mode
      document
        .getElementById("bookmarkForm")
        .querySelector("button[type='submit']").textContent = "Update";
    });
  }
}

// =========================
// Section (4): Search Bookmarks
// =========================

// Add event listener to detect typing in the search field
searchInput.addEventListener("input", function () {
  // Get the search keyword, trimmed and lowercased for consistent comparison
  var keyword = searchInput.value.trim().toLowerCase();

  // If no keyword entered, show all bookmarks
  if (keyword === "") {
    renderBookmarks(); // Render full list
    return;
  }

  // Create an array to hold matching bookmarks
  var filteredList = [];

  // Loop through all bookmarks and check if they match the keyword
  for (var i = 0; i < bookmarks.length; i++) {
    var name = bookmarks[i].name.toLowerCase();
    var category = bookmarks[i].category.toLowerCase();

    if (name.includes(keyword) || category.includes(keyword)) {
      filteredList.push(bookmarks[i]);
    }
  }

  // Render only filtered bookmarks
  renderBookmarkList(filteredList);
});

// =========================
// Section (5A): Delete Single Bookmark
// =========================

function setupDeleteButtons() {
  // Select all delete buttons currently in the table
  const deleteButtons = document.querySelectorAll(".delete-btn");

  // Loop over each and attach a click listener
  for (let i = 0; i < deleteButtons.length; i++) {
    deleteButtons[i].addEventListener("click", function () {
      const index = this.getAttribute("data-index");

      Swal.fire({
        title: "Are you sure?",
        text: "This bookmark will be permanently deleted.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!",
      }).then(function (result) {
        if (result.isConfirmed) {
          // Remove bookmark from array
          bookmarks.splice(index, 1);

          // Update localStorage and table
          saveBookmarks();
          renderBookmarks();

          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "The bookmark has been removed.",
            timer: 1200,
            showConfirmButton: false,
          });
        }
      });
    });
  }
}

// =========================
// 🧹 Section (5B): Clear All Bookmarks
// =========================

// Select the "Clear All" button
const clearAllBtn = document.getElementById("clearAllBtn");

// On button click
clearAllBtn.addEventListener("click", function () {
  // Confirm with the user
  Swal.fire({
    title: "Are you sure?",
    text: "This will delete all saved bookmarks permanently.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete all!",
  }).then(function (result) {
    if (result.isConfirmed) {
      // Clear array and storage
      bookmarks = [];
      saveBookmarks();
      renderBookmarks();

      Swal.fire({
        icon: "success",
        title: "All Bookmarks Cleared!",
        text: "Your bookmark list is now empty.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
});

// =========================
// Initial Rendering of Bookmarks
// =========================
renderBookmarks();

// =========================
// Invalid Bookmarks Bookmarks
// =========================

const toggleLink = document.getElementById("toggleUrlExamples");
const examplesList = document.getElementById("urlExamples");

toggleLink.addEventListener("click", function (e) {
  e.preventDefault(); // Prevent anchor from jumping to top

  const isVisible = examplesList.style.display === "block";
  examplesList.style.display = isVisible ? "none" : "block";
  toggleLink.textContent = isVisible
    ? "⚠️ Show examples of invalid URLs"
    : "🔽 Hide examples of invalid URLs";
});
