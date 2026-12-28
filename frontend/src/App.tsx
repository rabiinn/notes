import { Navigate, Route, Routes } from "react-router";
import RegisterPage from "./features/auth/pages/RegisterPage";
import VerifyEmailPage from "./features/auth/pages/VerifyEmailPage";
import ResendVerificationPage from "./features/auth/pages/ResendVerificationPage";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<h1>Login</h1>} />

      <Route path="/register" element={<RegisterPage />} />

      <Route path="/verify-email" element={<VerifyEmailPage />} />
      <Route path="/resend-verification" element={<ResendVerificationPage />} />
      <Route path="/notes" element={<h1>Notes</h1>} />

      <Route path="*" element={<h1>404 — Page not found</h1>} />
    </Routes>
  );
}

export default App;
