const resetForm = document.getElementById("reset-form");
const message = document.getElementById("message");


// WAIT FOR SUPABASE TO PROCESS THE RECOVERY LINK

db.auth.onAuthStateChange((event, session) => {

    if (event === "PASSWORD_RECOVERY") {
        resetForm.hidden = false;
        message.innerHTML = `
            <div class="alert alert-success">
                Recovery verified! Enter your new password.
            </div>
        `;
    }

});


// UPDATE PASSWORD

resetForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const password = document.getElementById("new-password").value;
    const confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) {
        message.innerHTML = `
            <div class="alert alert-danger">
                Passwords do not match.
            </div>
        `;
        return;
    }

    const button = resetForm.querySelector("button");
    button.disabled = true;

    try {

        const { data, error } = await db.auth.updateUser({
            password: password
        });

        if (error) throw error;

        await db.auth.signOut();

        resetForm.hidden = true;

        message.innerHTML = `
            <div class="alert alert-success">
                Password successfully changed!
            </div>

            <a href="login.html" class="rp-update-button btn btn-dark w-100">
                Return to Login
            </a>
        `;

    } catch (error) {

        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;

        button.disabled = false;
    }

});