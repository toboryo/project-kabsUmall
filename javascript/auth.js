console.log("auth.js is connected!");
const loginForm = document.getElementById("login-form");

const registerForm = document.getElementById("register-form");

const message = document.getElementById("message");

const showLogin = document.getElementById("show-login");

const showRegister = document.getElementById("show-register");


function showMessage(text, type = "info") {

    message.innerHTML = "";

    const alert = document.createElement("div");

    alert.className = `alert alert-${type}`;

    alert.textContent = text;

    message.appendChild(alert);
}


showLogin.addEventListener("click", () => {

    loginForm.hidden = false;

    registerForm.hidden = true;

    message.innerHTML = "";

});


showRegister.addEventListener("click", () => {

    loginForm.hidden = true;

    registerForm.hidden = false;

    message.innerHTML = "";

});


// LOGIN

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email =
        document.getElementById("login-email").value.trim();

    const password =
        document.getElementById("login-password").value;

    const { error } = await db.auth.signInWithPassword({
        email,
        password
    });

    if (error) {

        showMessage(error.message, "danger");

        return;
    }

    window.location.href = "dashboard.html";

});


// REGISTER

registerForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const storeName =
        document.getElementById("store-name").value.trim();

    const location =
        document.getElementById("store-location").value;

    const email =
        document.getElementById("register-email").value.trim();

    const password =
        document.getElementById("register-password").value;

    if (!storeName || !location || !email || !password) {

        showMessage("Please complete all required fields.", "danger");

        return;
    }

    if (!["Saluysoy", "UMall"].includes(location)) {

        showMessage("Please select a valid location.", "danger");

        return;
    }

const { data, error } = await db.auth.signUp({

    email,

    password,

    options: {

        data: {
            store_name: storeName,
            location: location
        },

        emailRedirectTo: new URL(
            "login.html",
            window.location.href
        ).href

    }

});

    if (error) {

        showMessage(error.message, "danger");

        return;
    }

    if (data.session) {

        showMessage("Account created successfully!", "success");

        window.location.href = "dashboard.html";

    } else {

        showMessage(
            "Account created! Check your email to verify your account before logging in.",
            "success"
        );

    }

});