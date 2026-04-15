export const cosineSimilarity = (a, b) => {
  if (!a.length || !b.length || a.length !== b.length) return 0;

  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom ? dot / denom : 0;
};

export const topK = (queryVector, docs, k = 6) => {
  return docs
    .map((doc) => ({
      ...doc,
      score: cosineSimilarity(queryVector, doc.embedding || []),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
};