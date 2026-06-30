/**
 * Navbar.jsx — legacy shim.
 * All pages that imported <Navbar /> now get the sidebar automatically.
 * The sidebar is position:fixed so it doesn't need to be placed anywhere
 * specific in the JSX tree; rendering it once is enough.
 */
export { default } from "./Sidebar";
