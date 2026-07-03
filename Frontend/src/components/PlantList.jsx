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
      {/* Plant cards will go here later */}
    </div>
  );
}

export default PlantList;