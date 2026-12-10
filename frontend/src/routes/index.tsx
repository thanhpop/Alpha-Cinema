import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Spin } from "antd";

import NotFoundPage from "@/pages/error/error_404.tsx";
import MainLayout from "@/layouts/UserLayout";
import ProtectedRoute from "@/routes/ProtectedRoute";
import GuestRoute from "@/routes/GuestRoute";
import UserRoute from "@/routes/UserRoute";

const HomePage = lazy(() => import("@/pages/home/Home/Home"));
const Auth = lazy(() => import("@/pages/auth/Auth.tsx"));
const ForgotPassword = lazy(() => import("@/pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/auth/ResetPassword"));
const MovieDetailPage = lazy(() => import("@/pages/home/MovieDetail/MovieDetail"));
const BookingPage = lazy(() => import("@/pages/home/Booking/Booking"));
const ProfilePage = lazy(() => import("@/pages/home/ProfilePage/ProfilePage"));
const ArticlePage = lazy(() => import("@/pages/home/ArticlePage/ArticlePage"));
const ArticleDetailPage = lazy(() => import("@/pages/home/ArticleDetailPage/ArticleDetailPage"));
const PaymentResult = lazy(() => import("@/pages/home/PaymentResult/PaymentResult"));

const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard/Dashboard"));
const MoviePage = lazy(() => import("@/pages/admin/Movie/Movie"));
const TheaterPage = lazy(() => import("@/pages/admin/Theater/Theater"));
const RoomPage = lazy(() => import("@/pages/admin/Room/Room"));
const Showtime = lazy(() => import("@/pages/admin/Showtime/Showtime"));
const ReservationPage = lazy(() => import("@/pages/admin/Reservation/Reservation"));
const UserManagementPage = lazy(() => import("@/pages/admin/User/User"));
const BannerPage = lazy(() => import("@/pages/admin/Banner/Banner"));
const NewsManagementPage = lazy(() => import("@/pages/admin/Article/Article"));

const PageLoading = () => (
  <div className="flex justify-center items-center min-h-screen">
    <Spin size="large" />
  </div>
);

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route element={<UserRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<Auth />} />
              <Route path="/register" element={<Auth />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Route>

            <Route path="/movie/:id" element={<MovieDetailPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/booking/:showtimeId" element={<BookingPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
            <Route path="/articles" element={<ArticlePage />} />
            <Route path="/articles/:id" element={<ArticleDetailPage />} />
          </Route>
          <Route path="/paymentResult" element={<PaymentResult />} />
        </Route>

        <Route element={<ProtectedRoute role="ADMIN" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="movie" element={<MoviePage />} />
            <Route path="theater" element={<TheaterPage />} />
            <Route path="rooms" element={<RoomPage />} />
            <Route path="showtime" element={<Showtime />} />
            <Route path="reservations" element={<ReservationPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="banner" element={<BannerPage />} />
            <Route path="news" element={<NewsManagementPage />} />
            <Route path="dashboard" element={<AdminDashboard />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
