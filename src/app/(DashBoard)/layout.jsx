import NavBar from "@/components/NavBar";
import SideBar from "@/components/SideBar";
import Footer from "@/components/Footer";

/**
 * DashboardLayout è ora un Server Component puro.
 * I provider sono gestiti nel RootLayout attraverso RootProvider.
 */
/* <div className="flex min-h-screen w-full">  */
function DashboardLayout({ children }) {
  return (
    <div className="w-screen">
      <SideBar />
      {/* <div className="flex-1 flex flex-col overflow-hidden"> */}
      <NavBar />
      <main className="max-w-[1400px] mx-auto">
        <div className="w-full overflow-hidden">{children}</div>
      </main>
      <Footer />
      {/* </div> */}
    </div>
  );
}

export default DashboardLayout;
