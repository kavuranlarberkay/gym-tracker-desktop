// Data storage
let workoutData = JSON.parse(localStorage.getItem('workoutData')) || {};
let currentMovement = null;
let currentWeek = 1;

// Exercise name mapping
const exerciseNames = {
    'bench-press': 'Bench Press',
    'squat': 'Squat',
    'deadlift': 'Deadlift',
    'overhead-press': 'Overhead Press',
    'barbell-row': 'Barbell Row',
    'bicep-curl': 'Bicep Curl',
    'tricep-extension': 'Tricep Extension',
    'lat-pulldown': 'Lat Pulldown',
    'leg-press': 'Leg Press'
};

// DOM elements
const addMovementBtn = document.getElementById('addMovementBtn');
const weightInputSection = document.getElementById('weightInputSection');
const weightInput = document.getElementById('weightInput');
const repsInput = document.getElementById('repsInput');
const addEntryBtn = document.getElementById('addEntryBtn');
const movementSelection = document.getElementById('movementSelection');
const weekSlider = document.getElementById('weekSlider');
const prevWeekBtn = document.getElementById('prevWeekBtn');
const nextWeekBtn = document.getElementById('nextWeekBtn');
const weekDisplay = document.getElementById('weekDisplay');
const dataContainer = document.getElementById('dataContainer');

// Toggle movement selection
addMovementBtn.addEventListener('click', () => {
    movementSelection.style.display =
        movementSelection.style.display === 'none' ? 'grid' : 'none';
});

// Handle movement selection
document.querySelectorAll('.movement-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const movementId = btn.dataset.movement;

        // Update UI
        document.querySelectorAll('.movement-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');

        // Set current movement (keep current week)
        currentMovement = movementId;

        // Initialize data for this movement if needed
        if (!workoutData[movementId]) {
            workoutData[movementId] = {};
        }

        // Show weight input section and week slider
        weightInputSection.classList.remove('hidden');
        weekSlider.classList.remove('hidden');

        // Hide movement selection
        movementSelection.style.display = 'none';

        // Update display
        updateDisplay();
    });
});

// Add entry
addEntryBtn.addEventListener('click', () => {
    if (!currentMovement) {
        alert('Please select a movement first');
        return;
    }

    const weight = parseFloat(weightInput.value);
    const reps = parseInt(repsInput.value) || 1;

    if (!weight) {
        alert('Please enter a weight');
        return;
    }

    // Initialize week data if needed
    if (!workoutData[currentMovement][currentWeek]) {
        workoutData[currentMovement][currentWeek] = [];
    }

    // Add entry
    const entry = {
        weight: weight,
        reps: reps,
        date: new Date().toISOString(),
        timestamp: Date.now()
    };

    workoutData[currentMovement][currentWeek].push(entry);

    // Save to localStorage
    localStorage.setItem('workoutData', JSON.stringify(workoutData));

    // Clear inputs
    weightInput.value = '';
    repsInput.value = '1';

    // Update display
    updateDisplay();
});

// Week navigation
prevWeekBtn.addEventListener('click', () => {
    if (currentWeek > 1) {
        currentWeek--;
        updateDisplay();
    }
});

nextWeekBtn.addEventListener('click', () => {
    currentWeek++;
    updateDisplay();
});

// Update display
function updateDisplay() {
    // Update week display
    weekDisplay.textContent = `Week ${currentWeek}`;
    prevWeekBtn.disabled = currentWeek <= 1;
    weekSlider.classList.remove('hidden');

    // Collect all entries from all movements for current week
    let allEntries = [];

    Object.keys(workoutData).forEach(movementId => {
        const weekData = workoutData[movementId][currentWeek] || [];
        weekData.forEach((entry, index) => {
            allEntries.push({
                ...entry,
                movementId: movementId,
                movementName: exerciseNames[movementId],
                originalIndex: index
            });
        });
    });

    // Update data container
    if (allEntries.length === 0) {
        dataContainer.innerHTML = `
            <div class="empty-state">
                <p>No entries for Week ${currentWeek}</p>
            </div>
        `;
    } else {
        // Sort by most recent first
        allEntries.sort((a, b) => b.timestamp - a.timestamp);

        let html = '';
        allEntries.forEach(entry => {
            const date = new Date(entry.date);
            const dateStr = date.toLocaleDateString() + ' ' +
                date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            html += `
                <div class="entry-card">
                    <div class="entry-info">
                        <div class="entry-movement">${entry.movementName}</div>
                        <div class="entry-weight">${entry.weight} kg × ${entry.reps} reps</div>
                        <div class="entry-date">${dateStr}</div>
                    </div>
                    <button class="delete-entry-btn" onclick="deleteEntry('${entry.movementId}', ${entry.originalIndex})">×</button>
                </div>
            `;
        });

        dataContainer.innerHTML = html;
    }
}

// Delete entry
function deleteEntry(movementId, index) {
    if (confirm('Delete this entry?')) {
        workoutData[movementId][currentWeek].splice(index, 1);

        // Clean up empty weeks
        if (workoutData[movementId][currentWeek].length === 0) {
            delete workoutData[movementId][currentWeek];
        }

        // Clean up empty movements
        if (Object.keys(workoutData[movementId]).length === 0) {
            delete workoutData[movementId];
        }

        localStorage.setItem('workoutData', JSON.stringify(workoutData));
        updateDisplay();
    }
}

// Initial display
updateDisplay();
