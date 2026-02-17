function paginate(query, countQuery, params, req) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const total = countQuery.get(...params);
  const data = query.all(...params, limit, offset);

  return {
    data,
    meta: {
      current_page: page,
      per_page: limit,
      total: total ? total.count : 0,
      last_page: total ? Math.ceil(total.count / limit) : 1
    }
  };
}

function paginateArray(arr, req) {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  return {
    data: arr.slice(offset, offset + limit),
    meta: {
      current_page: page,
      per_page: limit,
      total: arr.length,
      last_page: Math.ceil(arr.length / limit)
    }
  };
}

module.exports = { paginate, paginateArray };
