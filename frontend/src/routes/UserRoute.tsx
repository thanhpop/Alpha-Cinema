import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

const UserRoute: React.FC = () => {
  const { user } = useAuth();

  if (user?.role === "ADMIN") {
    return <Navigate replace to="/admin" />;
  }

  return <Outlet />;
};

export default UserRoute;
