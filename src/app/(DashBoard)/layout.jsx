import NavBar from "@/components/NavBar";
import { SidebarProvider } from "@/components/ui/sidebar";
import SideBar from "@/components/SideBar";
import { SessionProvider } from "next-auth/react";

function layout({ children }) {
  return (
    <SessionProvider>
      <SidebarProvider>
        <div className="w-full min-w-0 overflow-x-clip">
          <SideBar />
          <NavBar />
          <div className="mx-auto w-full max-w-[1400px] px-4 pb-20 md:px-8">{children}</div>
        </div>
      </SidebarProvider>
    </SessionProvider>
  );
}

export default layout;
