function DiseaseBadge({ disease, healthStatus }) {
  // Pick a color based on how serious the health status is
  const statusColors = {
    "Healthy": "bg-green-100 text-green-800",
    "Minor Issues": "bg-yellow-100 text-yellow-800",
    "Needs Attention": "bg-orange-100 text-orange-800",
    "Critical": "bg-red-100 text-red-800",
  };
  const colorClass = statusColors[healthStatus] || "bg-gray-100 text-gray-800";

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm text-gray-500">Disease Identified</p>
        <p className="text-2xl font-bold text-red-700">{disease}</p>
      </div>
      <span className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${colorClass}`}>
        {healthStatus}
      </span>
    </div>
  );
}

export default DiseaseBadge;