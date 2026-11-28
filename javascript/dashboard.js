const storeHeading =
    document.getElementById("dashboard-store-name");

const locationHeading =
    document.getElementById("dashboard-location");

const foodForm =
    document.getElementById("food-form");

const foodManagement =
    document.getElementById("food-management");

const dashboardMessage =
    document.getElementById("dashboard-message");

const logoutButton =
    document.getElementById("logout-button");

let currentUser = null;

let currentStore = null;


function showDashboardMessage(text, type = "success") {

    dashboardMessage.innerHTML = "";

    const alert = document.createElement("div");

    alert.className = `alert alert-${type}`;

    alert.textContent = text;

    dashboardMessage.appendChild(alert);

}


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];

    });

}


// CHECK LOGIN AND LOAD STORE

async function initializeDashboard() {

    const { data, error } = await db.auth.getUser();

    if (error || !data.user) {

        window.location.href = "login.html";

        return;
    }

    currentUser = data.user;

    const { data: store, error: storeError } = await db
        .from("stores")
        .select("*")
        .eq("owner_id", currentUser.id)
        .single();

    if (storeError || !store) {

        storeHeading.textContent = "Store not found.";

        return;
    }

    currentStore = store;

    storeHeading.textContent = store.store_name;

    locationHeading.textContent = store.location;

    await loadFoods();

}


// ADD FOOD

foodForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentStore || !currentUser) {
        return;
    }

    const foodName =
        document.getElementById("food-name").value.trim();

    const foodPrice =
        Number(document.getElementById("food-price").value);

    const imageFile =
        document.getElementById("food-image").files[0];

    if (!foodName || !Number.isFinite(foodPrice) || foodPrice < 0) {

        showDashboardMessage(
            "Enter a valid food name and price.",
            "danger"
        );

        return;
    }

    let imageURL = null;


    // UPLOAD IMAGE IF ONE WAS SELECTED

    if (imageFile) {

        if (!imageFile.type.startsWith("image/")) {

            showDashboardMessage(
                "Please select an image file.",
                "danger"
            );

            return;
        }

        const extension =
            imageFile.name.split(".").pop().toLowerCase();

        const allowedExtensions = [
            "jpg",
            "jpeg",
            "png",
            "webp"
        ];

        if (!allowedExtensions.includes(extension)) {

            showDashboardMessage(
                "Use a JPG, PNG, or WebP image.",
                "danger"
            );

            return;
        }

        const filePath =
            `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await db.storage
            .from("food-images")
            .upload(filePath, imageFile);

        if (uploadError) {

            showDashboardMessage(
                uploadError.message,
                "danger"
            );

            return;
        }

        const { data: publicData } = db.storage
            .from("food-images")
            .getPublicUrl(filePath);

        imageURL = publicData.publicUrl;

    }


    // SAVE FOOD RECORD

    const { error } = await db
        .from("foods")
        .insert({

            store_id: currentStore.id,

            food_name: foodName,

            price: foodPrice,

            image_url: imageURL,

            status: "draft"

        });

    if (error) {

        showDashboardMessage(error.message, "danger");

        return;
    }

    foodForm.reset();

    showDashboardMessage(
        "Food added successfully! It is currently a draft."
    );

    await loadFoods();

});


// LOAD OWNER'S FOODS

async function loadFoods() {

    if (!currentStore) {
        return;
    }

    const { data: foods, error } = await db
        .from("foods")
        .select("*")
        .eq("store_id", currentStore.id)
        .order("created_at", { ascending: false });

    if (error) {

        foodManagement.textContent =
            "Unable to load your foods.";

        console.error(error);

        return;
    }

    if (!foods || foods.length === 0) {

        foodManagement.innerHTML =
            "<p class='text-muted'>You have not added any foods yet.</p>";

        return;
    }

    foodManagement.innerHTML = "";

    foods.forEach(food => {

        const column = document.createElement("div");

        column.className = "col-12 col-md-6 col-lg-4";

        const card = document.createElement("div");

        card.className = "db-border card h-100 shadow-sm";

        const body = document.createElement("div");

        body.className = "card-body";

        const name = document.createElement("h5");

        name.className = "card-title db-text";

        name.textContent = food.food_name;

        const price = document.createElement("p");

        price.className = "fw-bold db-text";

        price.textContent =
            "₱" + Number(food.price).toFixed(2);

        const status = document.createElement("span");

        status.className = "badge text-bg-secondary";

        status.textContent = food.status.toUpperCase();

        const controls = document.createElement("div");

        controls.className = "d-flex flex-wrap gap-2 mt-3";


        if (food.status === "draft") {

            controls.appendChild(
                createActionButton("Publish", "publish", food.id)
            );

            controls.appendChild(
                createActionButton("Archive", "archive", food.id)
            );

        }


        if (food.status === "published") {

            controls.appendChild(
                createActionButton("Archive", "archive", food.id)
            );

        }


        if (food.status === "archived") {

            controls.appendChild(
                createActionButton("Restore", "restore", food.id)
            );

        }


        controls.appendChild(
            createActionButton("Delete", "delete", food.id)
        );


        body.append(name, price, status, controls);

        card.appendChild(body);

        column.appendChild(card);

        foodManagement.appendChild(column);

    });

}


// CREATE ACTION BUTTONS

function createActionButton(label, action, foodId) {

    const button = document.createElement("button");

    button.type = "button";

    button.className = action === "delete"
        ? "btn btn-danger btn-sm"
        : "db-button btn btn-outline-dark btn-sm";

    button.textContent = label;

    button.dataset.action = action;

    button.dataset.id = foodId;

    return button;

}


// HANDLE PUBLISH, ARCHIVE, RESTORE, DELETE

foodManagement.addEventListener("click", async (event) => {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const action = button.dataset.action;

    const foodId = button.dataset.id;


    if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to permanently delete this food?"
        );

        if (!confirmed) {
            return;
        }

        const { error } = await db
            .from("foods")
            .delete()
            .eq("id", foodId)
            .eq("store_id", currentStore.id);

        if (error) {

            showDashboardMessage(error.message, "danger");

            return;
        }

        showDashboardMessage("Food permanently deleted.");

    } else {

        let newStatus;

        if (action === "publish") {
            newStatus = "published";
        }

        if (action === "archive") {
            newStatus = "archived";
        }

        if (action === "restore") {
            newStatus = "draft";
        }

        const { error } = await db
            .from("foods")
            .update({ status: newStatus })
            .eq("id", foodId)
            .eq("store_id", currentStore.id);

        if (error) {

            showDashboardMessage(error.message, "danger");

            return;
        }

        showDashboardMessage(
            `Food status changed to ${newStatus}.`
        );

    }

    await loadFoods();

});


// LOG OUT

logoutButton.addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {

        showDashboardMessage(error.message, "danger");

        return;
    }

    window.location.href = "home.html";

});


initializeDashboard();