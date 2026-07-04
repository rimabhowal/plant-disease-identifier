function PestBadge({ pests }) {
  const noPests = !pests || pests.toLowerCase().includes("none");

  return (
    <div>
      <p className="text-sm text-gray-500">Pests</p>
      <p className={`text-lg font-semibold ${noPests ? "text-green-700" : "text-red-700"}`}>
        {noPests ? "🌿 No pests detected" : `🐛 ${pests}`}
      </p>
    </div>
  );
}

export default PestBadge;