import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContextValue.js";
import {
  signupUser,
  loginUser,
  getCurrentUser,
  updateCurrentUser,
  uploadProfileImage,
  saveAuthSession,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  googleAuth,
  logoutUser,
} from "@/services/authService";

import { clearRecentEvents } from "@/features/events/utils/recentEvents";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getStoredToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrapUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const currUserProfile = await getCurrentUser(token);
        setUser(currUserProfile);
        saveAuthSession(token, currUserProfile);
      } catch {
        clearAuthSession();
        setUser(null);
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    bootstrapUser();
  }, [token]);

  const handleLogin = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password });
    const authToken = data.token;
    const loggedUser = data.userData;

    clearRecentEvents(loggedUser._id ?? loggedUser.id);
    saveAuthSession(authToken, loggedUser);
    setToken(authToken);
    setUser(loggedUser);

    return loggedUser;
  }, []);

  const handleSignup = useCallback(async ({ name, email, password }) => {
    const data = await signupUser({ name, email, password });
    const authToken = data.token;
    const newUser = data.userData;

    clearRecentEvents(newUser._id ?? newUser.id);
    saveAuthSession(authToken, newUser);
    setToken(authToken);
    setUser(newUser);

    return newUser;
  }, []);

  const handleGoogleAuth = useCallback(async ({ mode, credential }) => {
    const data = await googleAuth({ mode, credential });
    const authToken = data.token;
    const loggedUser = data.userData;

    clearRecentEvents(loggedUser._id ?? loggedUser.id);
    saveAuthSession(authToken, loggedUser);
    setToken(authToken);
    setUser(loggedUser);

    return loggedUser;
  }, []);

  const handleUpdateProfile = useCallback(
    async (profileData) => {
      if (!token) {
        throw new Error("No auth token available");
      }

      const updatedUser = await updateCurrentUser(token, profileData);

      setUser(updatedUser);
      saveAuthSession(token, updatedUser);

      return updatedUser;
    },
    [token],
  );

  const handleUploadProfileImage = useCallback(
    async (file) => {
      if (!token) {
        throw new Error("No auth token available");
      }

      const updatedUser = await uploadProfileImage(token, file);

      setUser(updatedUser);
      saveAuthSession(token, updatedUser);

      return updatedUser;
    },
    [token],
  );

  const handleLogout = useCallback(async () => {
    try {
      if (token) {
        await logoutUser(token);
      }
    } finally {
      clearRecentEvents(user?._id ?? user?.id);
      clearAuthSession();
      setUser(null);
      setToken(null);
    }
  }, [token, user]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      handleLogin,
      handleSignup,
      handleLogout,
      handleGoogleAuth,
      handleUpdateProfile,
      handleUploadProfileImage,
      isAuthenticated: Boolean(user && token),
    }),
    [
      user,
      token,
      loading,
      handleSignup,
      handleLogin,
      handleLogout,
      handleGoogleAuth,
      handleUpdateProfile,
      handleUploadProfileImage,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
