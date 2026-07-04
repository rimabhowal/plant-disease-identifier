import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ImageViewer from "../components/ImageViewer";
import DiseaseBadge from "../components/DiseaseBadge";
import PestBadge from "../components/PestBadge";
import RecommendationList from "../components/RecommendationList";

function PlantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlant = async () => {
      if (!currentUser) return;
      try {
        const response = await fetch(
          `http://localhost:8000/api/plants/${id}?user_email=${currentUser.email}`
        );
        if (!response.ok) throw new Error("Plant not found.");
        const result = await response.json();
        setPlant(result.data);
      } catch (err) {
        setError(err.message || "Could not load plant details.");
      } finally {
        setLoading(false);
      }
    };
    fetchPlant();
  }, [id, currentUser]);

  if (loading) {
    return <p className="text-center py-20 text-gray-500">Loading plant details... 🌱</p>;
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={() => navigate("/dashboard")} className="text-green-700 font-semibold hover:underline">
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 px-4 py-8">
      <div className="max-w-4xl mx-auto">

        {/* Back button */}
        <button
          onClick={() => navigate("/dashboard")}
          className="mb-6 text-green-700 font-semibold hover:underline"
        >
          ← Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-md p-6 md:p-8">
          {/* Image */}
          <ImageViewer imagePath={plant.image_path} altText={plant.plant_name} />

          {/* Plant name */}
          <h1 className="text-3xl font-bold text-green-800 mt-6 mb-4">
            {plant.plant_name}
          </h1>

          {/* Disease + status */}
          <div className="mb-6">
            <DiseaseBadge disease={plant.disease} healthStatus={plant.health_status} />
          </div>

          {/* Pests */}
          <div className="mb-6">
            <PestBadge pests={plant.pests} />
          </div>

          {/* Treatment recommendations */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-green-800 mb-3">Treatment Recommendations</h2>
            <RecommendationList treatment={plant.treatment} />
          </div>

          {/* Action buttons (delete/export come in later issues) */}
          <div className="flex gap-3 pt-4 border-t">
            <button className="bg-red-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-red-700">
              Delete
            </button>
            <button className="bg-green-700 text-white px-5 py-2 rounded-lg font-semibold hover:bg-green-800">
              Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PlantDetail;