import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";
import Patients from "./pages/Patients";
import RegisterPatient from "./pages/RegisterPatient";
import PatientProfile from "./pages/PatientProfile";
import TreatmentProcess from "./pages/TreatmentProcess";
import UserManagement from "./pages/UserManagement";
import Login from "./pages/Login";
import Orders from "./pages/Orders";
import Factory from "./pages/Factory";

export const router = createBrowserRouter([
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/patients",
    Component: Patients,
  },
  {
    path: "/patients/register",
    Component: RegisterPatient,
  },
  {
    path: "/patients/:id",
    Component: PatientProfile,
  },
  {
    path: "/patients/:id/treatment/:visitId",
    Component: TreatmentProcess,
  },
  {
    path: "/user-management",
    Component: UserManagement,
  },
  {
    path: "/orders",
    Component: Orders,
  },
  {
    path: "/factory",
    Component: Factory,
  },
]);

