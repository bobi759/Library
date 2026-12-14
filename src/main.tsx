import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router";
import "./index.css";
import HomePage from "./pages/HomePage/HomePage.tsx";
import ProfilePage from "./pages/ProfilePage/ProfilePage.tsx";
import BlogPage from "./pages/BlogPage/BlogPage.tsx";
import BlogPostPage from "./pages/BlogPostPage/BlogPostPage.tsx";
import ErrorPage from "./pages/ErrorPage/ErrorPage.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import UserProvider from "./context/UserProvider.tsx";
import Header from "./components/header/header/header.tsx";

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
              <Route path="/" element={<HomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogPostPage />} />
              <Route path="*" element={<ErrorPage />} />
            </Route>
          </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </UserProvider>
  </StrictMode>,
);
