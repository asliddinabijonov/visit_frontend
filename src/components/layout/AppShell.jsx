import Navbar from "./Navbar";
import BackButton from "../common/BackButton";

function AppShell({ children, navMode = "home", hideAuthActions = false }) {
  return (
    <div className={`app-shell app-shell-${navMode}`}>
      <div className="stars stars-a" />
      <div className="stars stars-b" />
      <div className="glow glow-left" />
      <div className="glow glow-right" />
      <div className="corner corner-tl" />
      <div className="corner corner-tr" />
      <div className="corner corner-bl" />
      <div className="corner corner-br" />
      <Navbar mode={navMode} hideAuthActions={hideAuthActions} />
      <main className="page-content">
        {navMode !== "home" && <BackButton />}
        {children}
      </main>
    </div>
  );
}

export default AppShell;
