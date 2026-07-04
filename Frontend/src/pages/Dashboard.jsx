import { signOut } from "firebase/auth";
import { auth } from "../config/firebase";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";
import UploadButton from "../components/UploadButton";
import PlantList from "../components/PlantList";
import ImageUploadModal from "../components/ImageUploadModal";
import { useState, useEffect } from "react";

function Dashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // When a plant is successfully analyzed, add it to the top of the list
  const handleUploadSuccess = (newPlant) => {
    setPlants((prev) => [newPlant, ...prev]);
  };
// Fetch the user's saved plants when the dashboard loads
  useEffect(() => {
    const fetchPlants = async () => {
      if (!currentUser) return;
      try {
        const response = await fetch(
          `http://localhost:8000/api/plants?user_email=${currentUser.email}`
        );
        if (!response.ok) throw new Error("Failed to load plants.");
        const result = await response.json();
        setPlants(result.data);
      } catch (err) {
        setError(err.message || "Could not load your plants.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlants();
  }, [currentUser]);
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
          <UploadButton onClick={() => setShowModal(true)} />
        </div>

       {loading ? (
          <p className="text-center text-gray-500 py-16">Loading your plants... 🌱</p>
        ) : error ? (
          <p className="text-center text-red-600 py-16">{error}</p>
        ) : (
          <PlantList plants={plants} />
        )}
      </main>
      {showModal && (
        <ImageUploadModal
          onClose={() => setShowModal(false)}
          onSuccess={handleUploadSuccess}
        />
      )}

      <Footer />
    </div>
  );
}

export default Dashboard;