function validateBody(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const [key, rules] of Object.entries(schema)) {
      const value = req.body[key];
      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${key} is required`);
        continue;
      }
      if (value === undefined || value === null) continue;
      if (rules.type === 'string' && typeof value !== 'string') errors.push(`${key} must be a string`);
      if (rules.type === 'number') {
        const n = typeof value === 'string' ? parseInt(value, 10) : value;
        if (typeof n !== 'number' || isNaN(n)) errors.push(`${key} must be a number`);
      }
      if (rules.type === 'email' && typeof value === 'string' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        errors.push(`${key} must be a valid email`);
      }
      if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
        errors.push(`${key} must be at least ${rules.minLength} characters`);
      }
    }
    if (errors.length) return res.status(400).json({ error: errors.join('; ') });
    next();
  };
}

module.exports = { validateBody };
