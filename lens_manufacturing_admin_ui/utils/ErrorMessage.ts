const getErrorMessage = (error: string | undefined): string => {
    if (!error) return "Login credentials are invalid";
    
    // Map NextAuth error types to user-friendly messages
    const errorMessages: Record<string, string> = {
        "CredentialsSignin": "Invalid email or password. Please check your credentials and try again.",
        "EmailSignin": "Error sending email. Please try again later.",
        "OAuthSignin": "Error signing in with OAuth provider.",
        "OAuthCallback": "Error in OAuth callback.",
        "OAuthCreateAccount": "Could not create OAuth account.",
        "EmailCreateAccount": "Could not create email account.",
        "Callback": "Error in callback handler.",
        "OAuthAccountNotLinked": "Email already associated with another account.",
        "SessionRequired": "Please sign in to access this page.",
    };

    // Check if it's a known NextAuth error type
    if (errorMessages[error]) {
        return errorMessages[error];
    }

    // If it's already a user-friendly message, return it as is
    if (error.length > 20 || error.includes(" ")) {
        return error;
    }

    // Default fallback
    return "Invalid email or password. Please check your credentials and try again.";
};

export { getErrorMessage };