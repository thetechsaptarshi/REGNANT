function deserializeProduct(row) {
  return row ? { ...row, specs: JSON.parse(row.specs) } : null;
}

module.exports = { deserializeProduct };
