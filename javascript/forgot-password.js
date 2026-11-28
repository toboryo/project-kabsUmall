const forgotForm = document.getElementById("forgot-form");
const message = document.getElementById("message");

forgotForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const button = forgotForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Sending...";

    try {
        const redirectURL = new URL(
            "reset-password.html",
            window.location.href
        ).href;

        const { error } = await db.auth.resetPasswordForEmail(
            email,
            {
                redirectTo: redirectURL
            }
        );

        if (error) throw error;

        message.innerHTML = `
            <div class="alert alert-success">
                Reset request submitted.
                Please check your Gmail inbox and Spam folder.
            </div>
        `;

    } catch (error) {
        console.error("Reset email error:", error);

        message.innerHTML = `
            <div class="alert alert-danger">
                ${error.message}
            </div>
        `;

    } finally {
        button.disabled = false;
        button.textContent = "Send Reset Link";
    }
});