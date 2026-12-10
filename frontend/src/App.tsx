import { useLocation } from "react-router-dom";
import AppRoutes from "@/routes";
import ErrorBoundary from "@/components/ErrorBoundary";

const App = () => {
  const { pathname } = useLocation();

  return (
    <div>
      <ErrorBoundary resetKey={pathname}>
        <AppRoutes />
      </ErrorBoundary>
    </div>
  );
};

export default App;
