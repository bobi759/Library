import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import EmptyPage from "./pages/EmptyPage.tsx";
import ProfilePage from "./pages/ProfilePage.tsx";
import ErrorPage from "./pages/ErrorPage.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import Header from "./components/header/header/Header.tsx";
import UserProvider from "./context/UserProvider.tsx";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Failed to find root element");
}

createRoot(rootElement).render(
  <StrictMode>
    <UserProvider>
      <BrowserRouter>
        <ErrorBoundary>
          <Routes>
            <Route element={<Header />}>
              <Route path="/" element={<EmptyPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<ErrorPage />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </UserProvider>
  </StrictMode>,
);
