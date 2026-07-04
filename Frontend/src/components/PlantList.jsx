import { Link } from "react-router-dom";
function PlantList({ plants = [] }) {
  if (plants.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-5xl mb-4">🪴</p>
        <p className="text-lg">No plants analyzed yet.</p>
        <p className="text-sm">Upload a photo to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {plants.map((plant) => (
        <Link
          to={`/plants/${plant.id}`}
          key={plant.id}
          className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition block"
        >
          <img
            src={`http://localhost:8000/${plant.image_path}`}
            alt={plant.plant_name}
            className="w-full h-40 object-cover"
          />
          <div className="p-4">
            <h3 className="font-bold text-green-800 text-lg">{plant.plant_name}</h3>
            <p className="text-sm text-red-600 font-semibold">{plant.disease}</p>
            <p className="text-sm text-gray-600 mt-1">Status: {plant.health_status}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default PlantList;