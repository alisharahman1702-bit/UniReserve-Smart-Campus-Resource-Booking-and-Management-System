import { Outlet, useLocation } from "react-router";
import Header from "../Header";
import Footer from "../Footer";

const RootLayout = () => {
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-gray-50">
      <Header />

      <main
        className={
          isAuthPage
            ? `
                flex w-full flex-1
                items-center justify-center
                bg-cover bg-center bg-no-repeat
                px-4 py-16
                sm:px-6 sm:py-20
              `
            : `
                mx-auto w-full max-w-6xl flex-1
                px-4 py-8 sm:px-6
              `
        }
        style={
          isAuthPage
            ? {
                backgroundImage:
                  "url('/images/auth-background.png')",
              }
            : undefined
        }
      >
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default RootLayout;