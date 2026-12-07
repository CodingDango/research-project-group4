import { Outlet } from "react-router";
import AppHeader from "./AppHeader";

const AppLayout = () => {
  return (
    <div className="bg-background text-foreground max-h-screen ">
      <AppHeader />
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
