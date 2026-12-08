import { Outlet } from "react-router";
import AppHeader from "./AppHeader";

const AppLayout = () => {
  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-background text-foreground ">
      <div className="flex-none">
        <AppHeader />
      </div>

      <main className="flex-1 min-h-0 w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
