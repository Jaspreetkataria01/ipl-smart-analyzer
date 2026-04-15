const buildQueryFeatures = (query, queryString) => {
  const mongoQuery = { ...queryString };

  const removeFields = ["page", "sort", "limit", "fields", "q"];
  removeFields.forEach((field) => delete mongoQuery[field]);

  if (queryString.q) {
    mongoQuery.$or = [
      { name: { $regex: queryString.q, $options: "i" } },
      { team: { $regex: queryString.q, $options: "i" } },
      { role: { $regex: queryString.q, $options: "i" } },
    ];
  }

  let result = query.find(mongoQuery);

  if (queryString.sort) {
    const sortBy = queryString.sort.split(",").join(" ");
    result = result.sort(sortBy);
  } else {
    result = result.sort("-createdAt");
  }

  const page = Number(queryString.page) || 1;
  const limit = Number(queryString.limit) || 10;
  const skip = (page - 1) * limit;

  result = result.skip(skip).limit(limit);

  return result;
};

export default buildQueryFeatures;