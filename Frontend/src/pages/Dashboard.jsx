import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";
import UploadButton from "../components/UploadButton";
import PlantList from "../components/PlantList";

function Dashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-green-50">
      {/* Top bar */}
      <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">🌿 PlantCare AI</h1>
        <button
          onClick={handleLogout}
          className="bg-white text-green-700 px-4 py-2 rounded-lg font-semibold hover:bg-green-100"
        >
          Logout
        </button>
      </nav>

      {/* Main content */}
      <main className="flex-grow px-6 py-10 max-w-5xl mx-auto w-full">
        <h2 className="text-3xl font-bold text-green-800 mb-2">
          Welcome back! 🌱
        </h2>
        <p className="text-gray-600 mb-8">
          Logged in as {currentUser?.email}
        </p>

        <div className="mb-8">
          <UploadButton />
        </div>

        <PlantList />
      </main>

      <Footer />
    </div>
  );
}

export default Dashboard;