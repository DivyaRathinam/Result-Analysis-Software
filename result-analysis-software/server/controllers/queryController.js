import ProcessedData from '../models/ProcessedData.js';

export const queryData = async (req, res) => {
  try {
    const processed = await ProcessedData.findOne({ fileId: req.params.fileId, userId: req.user._id });
    if (!processed) return res.status(404).json({ message: 'Data not found' });

    const { filters, sortBy, sortOrder, page = 1, limit = 50, columns } = req.body;
    let rows = [...processed.rows];

    if (filters && Array.isArray(filters)) {
      filters.forEach(({ column, operator, value }) => {
        rows = rows.filter(row => {
          const cellVal = row[column];
          const numVal = Number(cellVal);
          const numFilter = Number(value);
          switch (operator) {
            case 'equals': return String(cellVal).toLowerCase() === String(value).toLowerCase();
            case 'contains': return String(cellVal).toLowerCase().includes(String(value).toLowerCase());
            case 'gt': return !isNaN(numVal) && numVal > numFilter;
            case 'lt': return !isNaN(numVal) && numVal < numFilter;
            case 'gte': return !isNaN(numVal) && numVal >= numFilter;
            case 'lte': return !isNaN(numVal) && numVal <= numFilter;
            case 'not_empty': return cellVal !== undefined && cellVal !== null && cellVal !== '';
            case 'empty': return cellVal === undefined || cellVal === null || cellVal === '';
            default: return true;
          }
        });
      });
    }

    if (sortBy) {
      rows.sort((a, b) => {
        const aNum = Number(a[sortBy]), bNum = Number(b[sortBy]);
        if (!isNaN(aNum) && !isNaN(bNum)) return sortOrder === 'desc' ? bNum - aNum : aNum - bNum;
        return sortOrder === 'desc' ? String(b[sortBy]).localeCompare(String(a[sortBy])) : String(a[sortBy]).localeCompare(String(b[sortBy]));
      });
    }

    if (columns && columns.length > 0) {
      rows = rows.map(row => {
        const filtered = {};
        columns.forEach(col => { filtered[col] = row[col]; });
        return filtered;
      });
    }

    const total = rows.length;
    const start = (page - 1) * limit;
    res.json({ rows: rows.slice(start, start + limit), total, page, totalPages: Math.ceil(total / limit), headers: columns || processed.headers });
  } catch (err) {
    res.status(500).json({ message: 'Query failed: ' + err.message });
  }
};
