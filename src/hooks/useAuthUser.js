import { useEffect, useState } from "react";
import { getStoredAuthUsername } from "../api/visitApi";

/**
 * Joriy tizimga kirgan foydalanuvchi nomini kuzatuvchi hook.
 *
 * `visit-auth-changed` (ushbu ilova ichidagi login/logout) va `storage`
 * (boshqa tab) hodisalariga obuna bo'lib, holatni avtomatik yangilaydi.
 * Avval HomePage va Navbar'da takrorlangan mantiq shu yerda birlashtirilgan.
 *
 * @returns {string} foydalanuvchi nomi yoki bo'sh satr (mehmon)
 */
export function useAuthUser() {
  const [authUser, setAuthUser] = useState(() => getStoredAuthUsername());

  useEffect(() => {
    const syncAuthUser = () => {
      setAuthUser(getStoredAuthUsername());
    };

    syncAuthUser();
    window.addEventListener("storage", syncAuthUser);
    window.addEventListener("visit-auth-changed", syncAuthUser);

    return () => {
      window.removeEventListener("storage", syncAuthUser);
      window.removeEventListener("visit-auth-changed", syncAuthUser);
    };
  }, []);

  return authUser;
}
