import { useState, useEffect } from "react";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { authService } from "../services/authService";
import firebaseConfig from "../config/firebase";

WebBrowser.maybeCompleteAuthSession();

const useGoogleAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  //  const redirectUri = makeRedirectUri({
  //   scheme: "badminconnect",
  //   path: "redirect",
  // });

  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: firebaseConfig.androidClientId,
    webClientId: firebaseConfig.webClientId,
    redirectUri: "https://auth.expo.io/@22521004/badminconnect",
  });

  useEffect(() => {
    if (response?.type === "success") {
      handleGoogleResponse(response);
    } else if (response?.type === "error") {
      setError("Google Sign In failed");
      setLoading(false);
    } else if (response?.type === "dismiss") {
      setLoading(false);
    }
  }, [response]);

  const handleGoogleResponse = async (response) => {
    try {
      setLoading(true);
      setError(null);

      const { id_token } = response.params;

      if (!id_token) {
        throw new Error("No ID token received from Google");
      }

      const result = await authService.firebaseLogin(id_token);

      setLoading(false);
      return result;
    } catch (err) {
      console.error("Google auth error:", err);
      setError(err.message || "Failed to sign in with Google");
      setLoading(false);
      throw err;
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      await promptAsync();
    } catch (err) {
      console.error("Prompt async error:", err);
      setError(err.message);
      setLoading(false);
    }
  };

  return {
    signInWithGoogle,
    loading,
    error,
    isReady: !!request,
  };
};

export default useGoogleAuth;
