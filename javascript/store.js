const storeName = document.getElementById("store-name");
const storeLocation = document.getElementById("store-location");
const foodList = document.getElementById("food-list");

const params = new URLSearchParams(window.location.search);

const storeId = params.get("id");

async function loadStore() {

    if (!storeId) {
        storeName.textContent = "Store not found.";
        return;
    }

    const { data: store, error } = await db
        .from("stores")
        .select("*")
        .eq("id", storeId)
        .single();

    if (error || !store) {
        storeName.textContent = "Store not found.";
        return;
    }

    storeName.textContent = store.store_name;

    storeLocation.textContent = store.location;

    const { data: foods, error: foodError } = await db
        .from("foods")
        .select("*")
        .eq("store_id", storeId)
        .eq("status", "published")
        .order("created_at", { ascending: false });

    if (foodError) {
        foodList.textContent = "Unable to load foods.";
        return;
    }

    if (!foods || foods.length === 0) {
        foodList.innerHTML =
            "<p class='text-light'>No foods are currently displayed.</p>";

        return;
    }

    foodList.innerHTML = "";

    foods.forEach(food => {

        const column = document.createElement("div");

        column.className = "col-12 col-md-6 col-lg-4";

        const card = document.createElement("div");

        card.className = "stores-border card h-100 shadow-sm";

        if (food.image_url) {

            const image = document.createElement("img");

            image.src = food.image_url;

            image.alt = food.food_name;

            image.className = "card-img-top";

            image.style.height = "200px";

            image.style.objectFit = "cover";

            card.appendChild(image);
        }

        const body = document.createElement("div");

        body.className = "card-body";

        const name = document.createElement("h5");

        name.className = "text-light card-title";

        name.textContent = food.food_name;

        const price = document.createElement("p");

        price.className = "stores-header-text fw-bold";

        price.textContent =
            "₱" + Number(food.price).toFixed(2);

        body.append(name, price);

        card.appendChild(body);

        column.appendChild(card);

        foodList.appendChild(column);

    });
}

loadStore();