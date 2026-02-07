import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import {
  RegsiterPage,
  LenderPage,
  CollectionPage,
  PasswordLoginPage,
  Home,
  LoanList,
  LoanDetails,
  Payer_loan_view,
  CollectorLoans,
  Installments,
  useAuth,
  AuthProvider,
  LogoutPage,
  ProtectedRoute,
  PayerInstallments,
  ProfilePage,
  LenderCollectorJoin,
  RoleRedirect,
  CollectorInstallments
} from "./file_path";

import { createBrowserRouter, RouterProvider,Navigate } from "react-router-dom";

const router = createBrowserRouter(
  [
    { path: "/", element: <RoleRedirect /> },
    { path: "/register", element: <RegsiterPage /> },
    { path: "/login", element: <PasswordLoginPage /> },
    {path:"*",element:<RoleRedirect/>},
    {
      path: "/create_loan/:lender_phone",
      element: (
        <ProtectedRoute allowedRoles={["lender"]}>
          <LenderPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/lender/:phone_number",
      element: (
        <ProtectedRoute allowedRoles={["lender"]}>
          <LoanList />
        </ProtectedRoute>
      ),
    },
    {
      path: "/loans/:payer_id/:loan_id",
      element: (
        <ProtectedRoute allowedRoles={["lender"]}>
          <PayerInstallments />
        </ProtectedRoute>
      ),
    },
    {
      path: "/payer/:payer_id/:loan_id",
      element: (
        <ProtectedRoute allowedRoles={["payer",'lender']}>
          <PayerInstallments />
        </ProtectedRoute>
      ),
    },
    {
      path: "/collection",
      element: (
        <ProtectedRoute allowedRoles={["collector"]}>
          <CollectionPage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/payer/:phone_number",
      element: (
        <ProtectedRoute allowedRoles={["payer"]}>
          <Payer_loan_view />
        </ProtectedRoute>
      ),
    },
    {
      path: "/collector/:phone_number",
      element: (
        <ProtectedRoute allowedRoles={["collector"]}>
          <CollectorLoans />
        </ProtectedRoute>
      ),
    },
    {
      path: "/profile/:phone_number",
      element: (
        <ProtectedRoute allowedRoles={["collector" ,"lender" , "payer"]}>
          <ProfilePage />
        </ProtectedRoute>
      ),
    },
    {
      path: "/installment",
      element: <Installments />, // optional: protect if needed
    },
    {
      path: "/collector/:lenderPhone/:collectorPhone/:payerPhone/:loanId",
      element: (
        <ProtectedRoute allowedRoles={["collector"]}>
          <Installments />
        </ProtectedRoute>
      ), // optional: protect if needed
    },
    {
      path: "/profile/:phone_number",
      element: (
        <ProtectedRoute allowedRoles={["lender||collector||payer"]}>
          <ProfilePage />
        </ProtectedRoute>
      ), // optional: protect if needed
    },
    {
      path: "/collector_join/:lender_phone",
      element: (
        <ProtectedRoute allowedRoles={["lender"]}>
          <LenderCollectorJoin />
        </ProtectedRoute>
      ), // optional: protect if needed
    },
    {
      path: "/collector_join/:lender_phone/:collector_phone",
      element: (
        <ProtectedRoute allowedRoles={["lender"]}>
          <CollectorInstallments />
        </ProtectedRoute>
      ), // optional: protect if needed
    },
    {
      path: "/logout",
      element: <LogoutPage />,
    },
  ],
  {
    basename: "/loan_web", // 👈 important for subdirectory hosting
  }
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router}></RouterProvider>
    </AuthProvider>
  </StrictMode>
);
