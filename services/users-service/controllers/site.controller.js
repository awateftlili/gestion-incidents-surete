
import * as siteModel from '../models/site.model.js';

export const getAllSites = async (req, res, next) => {
  try {
    const sites = await siteModel.findAllActive();

    return res.status(200).json({
      success: true,
      message: 'Active sites retrieved successfully',
      data: sites
    });
  } catch (error) {
    next(error);
  }
};
