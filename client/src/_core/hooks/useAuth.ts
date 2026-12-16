import { useCallback } from "react";

const fakeUser = {
  id: "local-1",
  name: "Munashe",
  email: "munashe@local.dev",
  openId: "local-1",
  loginMethod: "local",
  role: "user",
} as any;

export function useAuth(_options?: any) {
  const logout = useCallback(async () => {
    return;
  }, []);

  return {
    user: fakeUser,
    loading: false,
    error: null,
    isAuthenticated: true,
    logout,
    refetch: async () => fakeUser,
  };
}

export default useAuth;