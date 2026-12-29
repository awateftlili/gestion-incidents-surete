import {
  findActiveSafetyOfficersBySite,
  findActiveUserById
} from '../models/user.model.js';

export const getSafetyOfficersBySite = async (req, res, next) => {
  try {
    const { siteId } = req.query;

    if (!siteId) {
      return res.status(400).json({
        success: false,
        message: 'siteId query parameter is required'
      });
    }

    const safetyOfficers = await findActiveSafetyOfficersBySite(siteId);

    return res.status(200).json({
      success: true,
      data: safetyOfficers
    });
  } catch (error) {
    next(error);
  }
};

export const getActiveUserById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId parameter is required'
      });
    }

    const user = await findActiveUserById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Active user not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};