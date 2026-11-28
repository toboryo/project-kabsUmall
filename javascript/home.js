const ownerLink = document.getElementById("owner-link");

const logoutButton = document.getElementById("home-logout");


// DISPLAY THE CORRECT BUTTONS

function updateHomePage(session) {

    if (session) {

        ownerLink.textContent = "My Dashboard";

        ownerLink.href = "dashboard.html";

        logoutButton.hidden = false;

    } else {

        ownerLink.textContent = "Log In as Store Owner";

        ownerLink.href = "login.html";

        logoutButton.hidden = true;

    }

}


// CHECK IF USER IS LOGGED IN

async function checkLoginStatus() {

    const { data, error } = await db.auth.getSession();

    if (error) {

        console.error(error);

        return;
    }

    updateHomePage(data.session);

}


// LISTEN FOR LOGIN AND LOGOUT CHANGES

db.auth.onAuthStateChange((event, session) => {

    updateHomePage(session);

});


// REFRESH WHEN RETURNING TO HOMEPAGE

window.addEventListener("pageshow", checkLoginStatus);


// INITIAL CHECK

checkLoginStatus();


// LOG OUT

logoutButton.addEventListener("click", async () => {

    const { error } = await db.auth.signOut();

    if (error) {

        alert(error.message);

        return;
    }

    window.location.href = "home.html";

});