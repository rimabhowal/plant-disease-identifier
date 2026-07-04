function RecommendationCard({ text, index }) {
  return (
    <div className="flex gap-3 bg-green-50 p-4 rounded-lg">
      <span className="flex-shrink-0 w-7 h-7 bg-green-700 text-white rounded-full flex items-center justify-center text-sm font-bold">
        {index + 1}
      </span>
      <p className="text-gray-700">{text}</p>
    </div>
  );
}

export default RecommendationCard;