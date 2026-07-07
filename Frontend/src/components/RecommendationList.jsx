import RecommendationCard from "./RecommendationCard";

function RecommendationList({ treatment }) {
  if (!treatment) {
    return <p className="text-gray-500">No recommendations available.</p>;
  }

  // Clean up the treatment text and split into meaningful recommendations
  const recommendations = treatment
    // Remove markdown bold markers (**text**)
    .replace(/\*\*/g, "")
    // Split on newlines OR numbered list markers (1. 2. etc.) OR sentence ends
    .split(/\n+|(?:^|\s)\d+\.\s+|(?<=\.)\s+(?=[A-Z])/)
    // Clean each piece and drop empties or lone numbers/punctuation
    .map((s) => s.trim())
    .filter((s) => s.length > 3 && !/^\d+\.?$/.test(s));

  if (recommendations.length === 0) {
    return <p className="text-gray-500">No recommendations available.</p>;
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec, index) => (
        <RecommendationCard key={index} text={rec} index={index} />
      ))}
    </div>
  );
}

export default RecommendationList;