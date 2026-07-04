import RecommendationCard from "./RecommendationCard";

function RecommendationList({ treatment }) {
  // The AI returns treatment as one block of text. Split it into separate
  // sentences/steps so each becomes its own recommendation card.
  const recommendations = treatment
    ? treatment.split(/(?<=\.)\s+/).filter((s) => s.trim().length > 0)
    : [];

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