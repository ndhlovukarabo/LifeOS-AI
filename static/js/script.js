// Hamburger code
let Hamburger = document.getElementById("Hamburger-icon");
let navlinks = document.getElementById("navlinks");

if (Hamburger && navlinks) {
    Hamburger.addEventListener("click", () => {
        navlinks.classList.toggle("active");
    });
}


// ADDED: sidebar menu on phones (the new layout needs this)
let MenuToggle = document.getElementById("menu-toggle");
let Scrim = document.getElementById("scrim");

if (MenuToggle && Scrim) {
    MenuToggle.addEventListener("click", () => {
        document.body.classList.toggle("nav-open");
    });
    Scrim.addEventListener("click", () => {
        document.body.classList.remove("nav-open");
    });
}


// Add task: open / close the form
let ToggleFormBtn = document.getElementById("toggleformBtn");
let FormContainer = document.getElementById("Form_container");

if (ToggleFormBtn && FormContainer) {
    ToggleFormBtn.addEventListener("click", () => {
        // CHANGED: the form now uses the "hidden" attribute instead of style.display
        FormContainer.hidden = !FormContainer.hidden;
    });
}


// Add task: send the form to Flask
// CHANGED: this block was inside the "if" above; it now stands on its own
let TaskForm = document.getElementById("taskform");

if (TaskForm) {
    TaskForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(TaskForm));

        const response = await fetch("/add_task", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            console.error("failed to save");
        } else {
            // ADDED: reload so the new task shows up in the list
            window.location.reload();
        }
    });
}


// ADDED: update task (tick / untick a checkbox)
// This was not in the file you pasted, so I wrote it to match your /update_task route
let TaskCheckboxes = document.querySelectorAll(".task-status input[type='checkbox']");

TaskCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", async () => {
        const response = await fetch("/update_task", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                task_id: checkbox.dataset.taskId,
                is_completed: checkbox.checked,
            }),
        });

        if (!response.ok) {
            checkbox.checked = !checkbox.checked;   // put it back
            console.error("failed to update");
        }
    });
});


let DeleteBtn = document.querySelectorAll(".delete-btn");

DeleteBtn.forEach((button) => {

    button.addEventListener("click", (event) => {

        // 1. Retrieve the task ID
        const taskId = button.dataset.taskId;

        // 2. Ask for confirmation
        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        // 3. Stop if the user clicks Cancel
        if (!confirmDelete) return;

        // 4. Send the deletion request to Flask
        fetch("/delete_task", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                task_id: taskId
            })
        })

        // 5. Process Flask's response
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not delete task");
            }
            return response.json();
        })

        .then(data => {

            if (data.success) {

                // 6. Remove the task from the page
                button.closest(".task-item").remove();

                console.log("Task deleted successfully!");

            } else {
                alert("Task could not be deleted.");
            }

        })

        .catch(error => {
            console.error("Deletion error:", error);
            alert("Something went wrong while deleting the task.");
        });

    });

});

