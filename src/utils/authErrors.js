/**
 * Maps Firebase Auth error codes/messages to user-friendly UI messages.
 * Prevents showing raw database or service codes to end-users.
 *
 * @param {Error|Object|string} error The raw authentication error
 * @returns {string} User-friendly readable error string
 */
export const getFriendlyAuthErrorMessage = (error) => {
  if (!error) return "An unexpected authentication error occurred.";

  const code = error.code || (typeof error === "string" ? error : "");

  switch (code) {
    case "auth/email-already-in-use":
      return "This email address is already registered. Please login instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/wrong-password":
      return "The password you entered is incorrect. Please try again.";
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
      return "Invalid email or password. Please verify your credentials.";
    case "auth/user-not-found":
      return "No account exists with this email address. Please sign up.";
    case "auth/weak-password":
      return "Password is too weak. Please use a password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many failed attempts. Access to this account has been temporarily disabled. Please try again later.";
    default:
      const message = error.message || "";
      if (message.includes("email-already-in-use")) {
        return "This email address is already registered. Please login instead.";
      }
      if (message.includes("invalid-email")) {
        return "Please enter a valid email address.";
      }
      if (message.includes("wrong-password")) {
        return "The password you entered is incorrect. Please try again.";
      }
      if (message.includes("invalid-credential") || message.includes("invalid-login-credentials")) {
        return "Invalid email or password. Please verify your credentials.";
      }
      if (message.includes("user-not-found")) {
        return "No account exists with this email address. Please sign up.";
      }
      if (message.includes("weak-password")) {
        return "Password is too weak. Please use a password with at least 6 characters.";
      }
      if (message.includes("too-many-requests")) {
        return "Too many failed attempts. Access to this account has been temporarily disabled. Please try again later.";
      }

      return "An error occurred during authentication. Please check your details and try again.";
  }
};
