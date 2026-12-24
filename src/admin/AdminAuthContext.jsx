import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { AdminAuthContext } from "./adminAuthStore";
import {
  adminGetMeAPI,
  adminLoginAPI,
  adminLogoutAPI,
} from "./admin.api";

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await adminGetMeAPI();
      const nextUser = res?.data?.user || null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email, password) => {
    const res = await adminLoginAPI(email, password);
    setUser(res?.data?.user || null);
    return res?.data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminLogoutAPI();
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        setUser,
        isAuthenticated: Boolean(user),
        loading,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

AdminAuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
