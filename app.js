let notes = []
let todos = []
let editingNoteId = null
let editingTodoId = null
let currentTab = 'notes'

// Notes Functions
function loadNotes() {
  console.log('=== LOAD NOTES DEBUG ===')
  const savedNotes = localStorage.getItem('quickNotes')
  console.log('Raw localStorage data:', savedNotes)
  notes = savedNotes ? JSON.parse(savedNotes) : []
  console.log('Parsed notes array:', notes)
  console.log('Notes array length:', notes.length)
  console.log('=== END LOAD NOTES DEBUG ===')
  return notes
}

async function saveNote(event) {
  event.preventDefault()

  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();
  const imageFile = document.getElementById('noteImage').files[0];

  console.log('=== SAVE NOTE DEBUG ===')
  console.log('Saving note - Current notes array:', notes)
  console.log('Notes array length before:', notes.length)
  console.log('Note title:', title, 'Content:', content)
  console.log('Editing note ID:', editingNoteId)

  if(editingNoteId) {
    // Update existing Note
    console.log('Updating existing note with ID:', editingNoteId)
    const noteIndex = notes.findIndex(note => note.id === editingNoteId)
    console.log('Found note at index:', noteIndex)
    
    // Handle image update
    let imageData = notes[noteIndex].image; // Keep existing image if no new one
    if (imageFile) {
      imageData = await convertImageToBase64(imageFile);
    }
    
    notes[noteIndex] = {
      ...notes[noteIndex],
      title: title,
      content: content,
      image: imageData
    }
    console.log('Updated note at index:', noteIndex, 'New note data:', notes[noteIndex])
  } else {
    // Add New Note
    console.log('Adding new note')
    let imageData = null;
    if (imageFile) {
      imageData = await convertImageToBase64(imageFile);
    }
    
    const newNote = {
      id: generateId(),
      title: title,
      content: content,
      image: imageData
    }
    
    console.log('New note object:', newNote)
    notes.unshift(newNote)
    console.log('Added note to array. New length:', notes.length)
  }

  console.log('Notes array after adding/updating:', notes)
  console.log('Notes array length after:', notes.length)
  console.log('=== END SAVE NOTE DEBUG ===')

  closeNoteDialog()
  saveNotes()
  renderNotes()
}

function generateId() {
  return Date.now().toString()
}

function saveNotes() {
  console.log('Saving notes:', notes)
  console.log('Saving to localStorage. Current notes array:', notes)
  try {
    localStorage.setItem('quickNotes', JSON.stringify(notes))
    console.log('Notes saved to localStorage. New notes array:', JSON.parse(localStorage.getItem('quickNotes')))
  } catch (error) {
    console.error('Failed to save notes to localStorage:', error)
    if (error.name === 'QuotaExceededError') {
      alert('Storage limit reached! Please remove some notes or use smaller images.')
      // Optionally, you could clear old notes to make space
      // localStorage.clear()
      // alert('Storage cleared. Please try adding your note again.')
    }
  }
}

function deleteNote(noteId) {
  notes = notes.filter(note => note.id != noteId)
  saveNotes()
  renderNotes()
}

function renderNotes() {
  const notesContainer = document.getElementById('notesContainer');

  if(notes.length === 0) {
    notesContainer.innerHTML = `
      <div class="empty-state">
        <h2>No notes yet</h2>
        <p>Create your first note to get started!</p>
        <button class="add-note-btn" onclick="openNoteDialog()">+ Add Your First Note</button>
      </div>
    `
    return
  }

  notesContainer.innerHTML = notes.map(note => `
    <div class="note-card">
      <h3 class="note-title">${note.title}</h3>
      ${note.image ? `<img src="${note.image}" alt="Note image" class="note-image">` : ''}
      <p class="note-content">${note.content}</p>
      <div class="note-actions">
        <button class="edit-btn" onclick="openNoteDialog('${note.id}')" title="Edit Note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </button>
        <button class="delete-btn" onclick="deleteNote('${note.id}')" title="Delete Note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.3 5.71c-.39-.39-1.02-.39-1.41 0L12 10.59 7.11 5.7c-.39-.39-1.02-.39-1.41 0-.39.39-.39 1.02 0 1.41L10.59 12 5.7 16.89c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0L12 13.41l4.89 4.88c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z"/>
          </svg>
        </button>
      </div>
    </div>
    `).join('')
}

function openNoteDialog(noteId = null) {
  const dialog = document.getElementById('noteDialog');
  const titleInput = document.getElementById('noteTitle');
  const contentInput = document.getElementById('noteContent');
  const imageInput = document.getElementById('noteImage');
  const preview = document.getElementById('imagePreview');
  const removeBtn = document.getElementById('removeImageBtn');

  if(noteId) {
    // Edit Mode
    const noteToEdit = notes.find(note => note.id === noteId)
    editingNoteId = noteId
    document.getElementById('dialogTitle').textContent = 'Edit Note'
    titleInput.value = noteToEdit.title
    contentInput.value = noteToEdit.content
    
    // Handle image preview
    if (noteToEdit.image) {
      preview.innerHTML = `<img src="${noteToEdit.image}" alt="Preview">`;
      preview.classList.add('has-image');
      removeBtn.style.display = 'block';
    } else {
      preview.innerHTML = `
        <div class="image-placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
          </svg>
          <span>Click to add image</span>
        </div>
      `;
      preview.classList.remove('has-image');
      removeBtn.style.display = 'none';
    }
  }
  else {
    // Add Mode
    editingNoteId = null
    document.getElementById('dialogTitle').textContent = 'Add New Note'
    titleInput.value = ''
    contentInput.value = ''
    imageInput.value = ''
    preview.innerHTML = `
      <div class="image-placeholder">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
        </svg>
        <span>Click to add image</span>
      </div>
    `;
    preview.classList.remove('has-image');
    removeBtn.style.display = 'none';
  }

  dialog.showModal()
  titleInput.focus()
}

function closeNoteDialog() {
  document.getElementById('noteDialog').close()
}

// To-Do Functions
function loadTodos() {
  const savedTodos = localStorage.getItem('quickTodos')
  return savedTodos ? JSON.parse(savedTodos) : []
}

function saveTodo(event) {
  event.preventDefault()

  const title = document.getElementById('todoTitle').value.trim();
  const description = document.getElementById('todoDescription').value.trim();
  const priority = document.getElementById('todoPriority').value;

  if(editingTodoId) {
    // Update existing To-Do
    const todoIndex = todos.findIndex(todo => todo.id === editingTodoId)
    todos[todoIndex] = {
      ...todos[todoIndex],
      title: title,
      description: description,
      priority: priority
    }
  } else {
    // Add New To-Do
    todos.unshift({
      id: generateId(),
      title: title,
      description: description,
      priority: priority,
      completed: false,
      createdAt: new Date().toISOString()
    })
  }

  closeTodoDialog()
  saveTodos()
  renderTodos()
}

function saveTodos() {
  localStorage.setItem('quickTodos', JSON.stringify(todos))
}

function deleteTodo(todoId) {
  todos = todos.filter(todo => todo.id != todoId)
  saveTodos()
  renderTodos()
}

function toggleTodoComplete(todoId) {
  const todoIndex = todos.findIndex(todo => todo.id === todoId)
  todos[todoIndex].completed = !todos[todoIndex].completed
  saveTodos()
  renderTodos()
}

function renderTodos() {
  const todosContainer = document.getElementById('todosContainer');

  if(todos.length === 0) {
    todosContainer.innerHTML = `
      <div class="empty-state">
        <h2>No to-dos yet</h2>
        <p>Create your first to-do to get started!</p>
        <button class="add-todo-btn" onclick="openTodoDialog()">+ Add Your First To-Do</button>
      </div>
    `
    return
  }

  todosContainer.innerHTML = todos.map(todo => `
    <div class="todo-card ${todo.completed ? 'completed' : ''}">
      <div class="todo-checkbox">
        <input type="checkbox" id="todo-${todo.id}" ${todo.completed ? 'checked' : ''} onchange="toggleTodoComplete('${todo.id}')">
        <label for="todo-${todo.id}">${todo.title}</label>
      </div>
      ${todo.description ? `<p class="todo-description">${todo.description}</p>` : ''}
      <div class="todo-meta">
        <span class="todo-priority ${todo.priority}">${todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}</span>
        <span class="todo-date">${new Date(todo.createdAt).toLocaleDateString()}</span>
      </div>
      <div class="todo-actions">
        <button class="complete-btn ${todo.completed ? 'completed' : ''}" onclick="toggleTodoComplete('${todo.id}')" title="${todo.completed ? 'Mark Incomplete' : 'Mark Complete'}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
        </button>
        <button class="edit-btn" onclick="openTodoDialog('${todo.id}')" title="Edit To-Do">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </button>
        <button class="delete-btn" onclick="deleteTodo('${todo.id}')" title="Delete To-Do">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.3 5.71c-.39-.39-1.02-.39-1.41 0L12 10.59 7.11 5.7c-.39-.39-1.02-.39-1.41 0-.39.39-.39 1.02 0 1.41L10.59 12 5.7 16.89c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0L12 13.41l4.89 4.88c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z"/>
          </svg>
        </button>
      </div>
    </div>
    `).join('')
}

function openTodoDialog(todoId = null) {
  const dialog = document.getElementById('todoDialog');
  const titleInput = document.getElementById('todoTitle');
  const descriptionInput = document.getElementById('todoDescription');
  const priorityInput = document.getElementById('todoPriority');

  if(todoId) {
    // Edit Mode
    const todoToEdit = todos.find(todo => todo.id === todoId)
    editingTodoId = todoId
    document.getElementById('todoDialogTitle').textContent = 'Edit To-Do'
    titleInput.value = todoToEdit.title
    descriptionInput.value = todoToEdit.description || ''
    priorityInput.value = todoToEdit.priority
  }
  else {
    // Add Mode
    editingTodoId = null
    document.getElementById('todoDialogTitle').textContent = 'Add New To-Do'
    titleInput.value = ''
    descriptionInput.value = ''
    priorityInput.value = 'medium'
  }

  dialog.showModal()
  titleInput.focus()
}

function closeTodoDialog() {
  document.getElementById('todoDialog').close()
}

// Tab Functions
function switchTab(tabName) {
  currentTab = tabName
  
  // Update tab buttons
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active')
  })
  document.querySelector(`[data-tab="${tabName}"]`).classList.add('active')
  
  // Show/hide containers
  const notesContainer = document.getElementById('notesContainer')
  const todosContainer = document.getElementById('todosContainer')
  
  // Update body classes for background images
  document.body.classList.remove('notes-active', 'todos-active')
  
  if(tabName === 'notes') {
    notesContainer.style.display = 'grid'
    todosContainer.style.display = 'none'
    document.getElementById('addNoteBtn').style.display = 'inline-block'
    document.getElementById('addTodoBtn').style.display = 'none'
    document.body.classList.add('notes-active')
  } else {
    notesContainer.style.display = 'none'
    todosContainer.style.display = 'grid'
    document.getElementById('addNoteBtn').style.display = 'none'
    document.getElementById('addTodoBtn').style.display = 'inline-block'
    document.body.classList.add('todos-active')
  }
}

// Theme Functions
function toggleTheme() {
  const isDark = document.body.classList.toggle('dark-theme')
  localStorage.setItem('theme', isDark ? 'dark' : 'light')
  document.getElementById('themeToggleBtn').textContent = isDark ? '☀️' : '🌙'
}

function applyStoredTheme() {
  if(localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme')
    document.getElementById('themeToggleBtn').textContent = '☀️'
  }
}

// Convert image file to base64 for storage with compression
function convertImageToBase64(file) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = function() {
      // Calculate new dimensions (max 800px width/height)
      const maxSize = 800;
      let { width, height } = img;
      
      if (width > height) {
        if (width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        }
      } else {
        if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }
      }
      
      // Set canvas dimensions
      canvas.width = width;
      canvas.height = height;
      
      // Draw and compress image
      ctx.drawImage(img, 0, 0, width, height);
      
      // Convert to base64 with compression (0.7 quality)
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
      resolve(compressedDataUrl);
    };
    
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

// Preview image when file is selected
function previewImage(input) {
  const preview = document.getElementById('imagePreview');
  const removeBtn = document.getElementById('removeImageBtn');
  
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function(e) {
      preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
      preview.classList.add('has-image');
      removeBtn.style.display = 'block';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

// Remove selected image
function removeImage() {
  const preview = document.getElementById('imagePreview');
  const fileInput = document.getElementById('noteImage');
  const removeBtn = document.getElementById('removeImageBtn');
  
  fileInput.value = '';
  preview.innerHTML = `
    <div class="image-placeholder">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
        <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
      </svg>
      <span>Click to add image</span>
    </div>
  `;
  preview.classList.remove('has-image');
  removeBtn.style.display = 'none';
}

// Make image preview clickable to trigger file input
function setupImagePreviewClick() {
  const preview = document.getElementById('imagePreview');
  const fileInput = document.getElementById('noteImage');
  
  preview.addEventListener('click', () => {
    fileInput.click();
  });
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
  console.log('=== DOM CONTENT LOADED DEBUG ===')
  applyStoredTheme()
  
  // Load data
  console.log('Loading notes from localStorage...')
  notes = loadNotes()
  console.log('Global notes array after loading:', notes)
  console.log('Global notes array length:', notes.length)
  
  console.log('Loading todos from localStorage...')
  todos = loadTodos()
  console.log('Global todos array after loading:', todos)
  
  // Render initial content
  console.log('Rendering initial notes...')
  renderNotes()
  console.log('Rendering initial todos...')
  renderTodos()
  
  // Set up event listeners
  console.log('Setting up event listeners...')
  document.getElementById('noteForm').addEventListener('submit', saveNote)
  document.getElementById('todoForm').addEventListener('submit', saveTodo)
  document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme)
  
  // Set up image preview click functionality
  setupImagePreviewClick()

  // Dialog backdrop click handlers
  document.getElementById('noteDialog').addEventListener('click', function(event) {
    if(event.target === this) {
      closeNoteDialog()
    }
  })
  
  document.getElementById('todoDialog').addEventListener('click', function(event) {
    if(event.target === this) {
      closeTodoDialog()
    }
  })
  
  // Initialize with notes tab
  switchTab('notes')
  console.log('=== END DOM CONTENT LOADED DEBUG ===')
})