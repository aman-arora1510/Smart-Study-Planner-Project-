// Array to hold tasks
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // Initialize filter state

// Function to change the filter and refresh the list
function filterTasks(filter) {
    currentFilter = filter;
    displayTasks();
}

document.getElementById('taskForm').onsubmit = function(e) {
  e.preventDefault();
  let name = document.getElementById('taskName').value;
  let deadline = document.getElementById('taskDeadline').value;
  tasks.push({ name, deadline, completed: false });
  localStorage.setItem('tasks', JSON.stringify(tasks));
  displayTasks();
  document.getElementById('taskForm').reset();
};

function displayTasks() {
        let item = document.createElement('div');
    let listDiv = document.getElementById('tasksList');
    listDiv.innerHTML = ''; // Clear the list before re-rendering
    
     // 1. Create a sortable copy of the tasks array
    const sortedTasks = [...tasks].sort((a, b) => {
        // Rule 1: Completed tasks always go to the bottom (return 1)
        if (a.completed && !b.completed) return 1;
        if (!a.completed && b.completed) return -1;
        
        // Rule 2: Sort active tasks by deadline (earliest first)
        const dateA = new Date(a.deadline);
        const dateB = new Date(b.deadline);
        return dateA - dateB; 
    });
    // 2. Iterate over the sorted list
    sortedTasks.forEach((task, idx) => {
        // Find the original index of the task to allow completion/deletion
        // This is crucial since we are using a sorted copy!
        const originalIndex = tasks.findIndex(t => t.name === task.name && t.deadline === task.deadline);

        // New Filter Check:
        if (currentFilter === 'active' && task.completed) {
            return; // Skip completed tasks if active filter is set
        }
        if (currentFilter === 'completed' && !task.completed) {
            return; // Skip active tasks if completed filter is set
        }

        // URGENCY CHECK
        let item = document.createElement('div');
        item.classList.add('task-item'); // Use the CSS class you defined

        if (!task.completed) {
            const today = new Date();
            // Convert deadline string (YYYY-MM-DD) to a Date object
            const deadlineDate = new Date(task.deadline); 
            // Calculate difference in milliseconds
            const diffTime = deadlineDate.getTime() - today.getTime();
            // Convert milliseconds to days (1000ms * 60s * 60m * 24h)
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

            if (diffDays <= 0) {
                // Deadline is Today or Past
                item.style.backgroundColor = '#ffdddd'; // Light Red background
                item.style.borderLeft = '5px solid #d32f2f'; // Strong Red border
            } else if (diffDays <= 3) {
                // Deadline is in 3 days or less
                item.style.borderLeft = '5px solid #ff9800'; // Orange border
            }
        }

        // Apply completed style if needed
        if (task.completed) {
            item.style.textDecoration = 'line-through';
            item.style.opacity = '0.6';
        }

        // Display task name and deadline
        let taskText = document.createElement('span');
        taskText.textContent = `${task.name} - Deadline: ${task.deadline}`;
        item.appendChild(taskText);

        // 1. COMPLETE BUTTON LOGIC
        let completeButton = document.createElement('button');
        completeButton.textContent = task.completed ? 'Undo' : 'Complete';

        completeButton.onclick = function() {
            // Toggle the 'completed' status
            tasks[originalIndex].completed = !tasks[originalIndex].completed; 

            // Save the updated list and re-render the display
            localStorage.setItem('tasks', JSON.stringify(tasks));
            displayTasks(); 
        };
        item.appendChild(completeButton);

        // 2. DELETE BUTTON LOGIC
        let deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';

        deleteButton.onclick = function() {
            // Remove 1 task starting at the current index (originalIndex)
            tasks.splice(originalIndex, 1); 

            // Save the updated list and re-render the display
            localStorage.setItem('tasks', JSON.stringify(tasks));
            displayTasks(); 
        };
        item.appendChild(deleteButton);

        // 3. EDIT BUTTON LOGIC
        let editButton = document.createElement('button');
        editButton.textContent = 'Edit';

        editButton.onclick = function() {
            enableEditMode(item, task, originalIndex);
        };
        item.appendChild(editButton);

        // Append the item to the list
        listDiv.appendChild(item);
    });
}

// Enable edit mode function
function enableEditMode(itemElement, task, originalIndex) {
    // 1. Clear the current content
    itemElement.innerHTML = '';

    // 2. Create input fields pre-filled
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.value = task.name;

    const deadlineInput = document.createElement('input');
    deadlineInput.type = 'date';
    deadlineInput.value = task.deadline; 

    // 3. Create Save button
    const saveButton = document.createElement('button');
    saveButton.textContent = 'Save';

    saveButton.onclick = function() {
        // Update the original tasks array
        tasks[originalIndex].name = nameInput.value;         
        tasks[originalIndex].deadline = deadlineInput.value;

        // Save and refresh
        localStorage.setItem('tasks', JSON.stringify(tasks));
        displayTasks(); 
    };

    // 4. Create Cancel button
    const cancelButton = document.createElement('button');
    cancelButton.textContent = 'Cancel';
    cancelButton.onclick = function() {
        displayTasks(); // Re-render the list to discard changes
    };

    // 5. Append new elements to the task item container
    itemElement.appendChild(nameInput);
    itemElement.appendChild(deadlineInput);
    itemElement.appendChild(saveButton);
    itemElement.appendChild(cancelButton);
}

displayTasks();

