const storeList = document.getElementById("store-list");

const locationName = document.body.dataset.location;

async function loadStores() {

    const { data: stores, error } = await db
        .from("stores")
        .select("id, store_name, location")
        .eq("location", locationName)
        .order("store_name");

    if (error) {
        storeList.innerHTML =
            "<p class='text-danger'>Unable to load stores.</p>";

        console.error(error);
        return;
    }

    if (!stores || stores.length === 0) {
        storeList.innerHTML =
            "<p class='text-muted'>No stores registered here yet.</p>";

        return;
    }

    storeList.innerHTML = "";

    stores.forEach(store => {

        const column = document.createElement("div");

        column.className = "col-12 col-md-6 col-lg-4";

        const card = document.createElement("div");

        card.className = "stores-border card h-100 shadow-sm";

        const body = document.createElement("div");

        body.className = "card-body";

        const heading = document.createElement("h5");

        heading.className = "card-title text-light";

        heading.textContent = store.store_name;

        const location = document.createElement("p");

        location.className = "text-light";

        location.textContent = store.location;

        const link = document.createElement("a");

        link.className = "stores-button btn btn-dark";

        link.textContent = "View Foods";

        link.href = `store.html?id=${encodeURIComponent(store.id)}`;

        body.append(heading, location, link);

        card.appendChild(body);

        column.appendChild(card);

        storeList.appendChild(column);

    });
}

loadStores();