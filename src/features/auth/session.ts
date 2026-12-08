import { store } from "../../app/store";
import { logout } from "./authSlice";

// Clear the persisted token and the Redux authentication state together so
// every logout/expiry path leaves the app in the same state.
export const clearAuthSession = () => {
  localStorage.removeItem("saraha_token");
  store.dispatch(logout());
};
