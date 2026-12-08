/**
 * Pre-database validation for parcel booking requests.
 * Checks destinationCity, weightKg, and serviceType before DB queries.
 */
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Destination city must not be empty.',
    });
  }

  const parsedWeight = Number(weightKg);
  if (weightKg === undefined || weightKg === null || weightKg === '' || Number.isNaN(parsedWeight) || typeof weightKg === 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Weight in kg must be a valid number.',
    });
  }

  const allowedServices = ['standard', 'express'];
  if (!serviceType || !allowedServices.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: 'Service type must be either standard or express.',
    });
  }

  req.body.weightKg = parsedWeight;
  req.body.destinationCity = destinationCity.trim();
  next();
}

module.exports = validateParcel;
